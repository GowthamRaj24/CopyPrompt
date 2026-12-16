import { and, eq, isNotNull, ne } from "drizzle-orm";
import { prompts } from "@/server/models/prompt.model";

export const PROMPT_VISIBILITY = {
  PUBLIC: "public",
  PRIVATE: "private",
} as const;

export type PromptVisibility =
  (typeof PROMPT_VISIBILITY)[keyof typeof PROMPT_VISIBILITY];

/** Published prompts visible in search, browse, and sitemap. */
export function publicPublishedWhere() {
  return and(
    eq(prompts.status, "published"),
    eq(prompts.visibility, PROMPT_VISIBILITY.PUBLIC),
  );
}

/**
 * A prompt page is worth indexing only if it shows more than the prompt:
 * a sample of the result (text) or at least one real image (image prompts).
 * Pages that don't qualify stay reachable but are noindexed, and rejoin the
 * index automatically once a sample is added.
 */
export function isPromptIndexable(prompt: {
  expectedOutcome: string | null;
  images: ReadonlyArray<unknown>;
}): boolean {
  return Boolean(prompt.expectedOutcome?.trim()) || prompt.images.length > 0;
}

/** SQL counterpart for the sitemap (text sample only; no image prompts are live). */
export function indexablePromptWhere() {
  return and(
    publicPublishedWhere(),
    isNotNull(prompts.expectedOutcome),
    ne(prompts.expectedOutcome, ""),
  );
}
