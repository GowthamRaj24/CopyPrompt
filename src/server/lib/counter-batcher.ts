import { sql } from "drizzle-orm";
import { after } from "next/server";
import { db } from "@/server/lib/db";
import { prompts } from "@/server/models/prompt.model";

/**
 * Counter batcher
 * ───────────────
 * Copy / view events add to an in-memory delta, and `after()` flushes it
 * as soon as the response is sent. Events that land on the same instance
 * before the flush starts share one UPDATE.
 *
 * Do not move the flush back onto a timer. Vercel suspends an idle
 * instance once its responses and `after()` work are done, so a pending
 * timer may never fire and its counts are lost. `after()` keeps the
 * instance alive until the write finishes.
 *
 * State is cached on globalThis so HMR / repeated module evals in dev
 * share the same accumulator.
 */

interface BatcherState {
  copyDeltas: Map<string, number>;
  viewDeltas: Map<string, number>;
}

const globalForBatcher = globalThis as unknown as {
  __counterBatcher?: BatcherState;
};

function getState(): BatcherState {
  if (!globalForBatcher.__counterBatcher) {
    globalForBatcher.__counterBatcher = {
      copyDeltas: new Map(),
      viewDeltas: new Map(),
    };
  }
  return globalForBatcher.__counterBatcher;
}

/**
 * Increment the in-memory copy-count delta for a prompt.
 * Returns immediately; the DB UPDATE runs after the response is sent.
 * Must be called while handling a request, because it uses `after()`.
 */
export function queueCopyIncrement(promptId: string, by = 1): void {
  const state = getState();
  state.copyDeltas.set(promptId, (state.copyDeltas.get(promptId) ?? 0) + by);
  after(flush);
}

/**
 * Increment the in-memory view-count delta for a prompt.
 * Same rules as `queueCopyIncrement`.
 */
export function queueViewIncrement(promptId: string, by = 1): void {
  const state = getState();
  state.viewDeltas.set(promptId, (state.viewDeltas.get(promptId) ?? 0) + by);
  after(flush);
}

/**
 * Flush all pending deltas to Postgres.
 *
 * Errors are logged; deltas are dropped on failure to avoid unbounded
 * memory growth on persistent DB outages.
 */
async function flush(): Promise<void> {
  const state = getState();
  if (state.copyDeltas.size === 0 && state.viewDeltas.size === 0) return;

  // Snapshot + clear atomically (Node is single-threaded, this is safe)
  const copies = state.copyDeltas;
  const views = state.viewDeltas;
  state.copyDeltas = new Map();
  state.viewDeltas = new Map();

  try {
    await db.transaction(async (tx) => {
      // Each entry is one UPDATE with += delta. Running them in parallel
      // inside a single transaction completes in roughly one round-trip
      // worth of latency thanks to pipelining.
      const updates: Array<Promise<unknown>> = [];

      for (const [id, delta] of copies) {
        if (delta <= 0) continue;
        updates.push(
          tx
            .update(prompts)
            .set({ copyCount: sql`${prompts.copyCount} + ${delta}` })
            .where(sql`${prompts.id} = ${id}`),
        );
      }
      for (const [id, delta] of views) {
        if (delta <= 0) continue;
        updates.push(
          tx
            .update(prompts)
            .set({ viewCount: sql`${prompts.viewCount} + ${delta}` })
            .where(sql`${prompts.id} = ${id}`),
        );
      }

      await Promise.all(updates);
    });
  } catch (err) {
    console.error("[counter-batcher] flush failed", err);
    // Deltas are already cleared — accept the small loss rather than
    // grow unbounded across repeated failures.
  }
}
