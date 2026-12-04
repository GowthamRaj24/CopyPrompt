/**
 * Apply an approved content batch (scripts/data/content-batch-*.json).
 *
 * Usage:
 *   tsx scripts/apply-content-batch.ts <batch.json>           # dry run (default): prints the diff, writes nothing
 *   tsx scripts/apply-content-batch.ts <batch.json> --apply   # writes, in one transaction
 *
 * What it does:
 *   - hide:  sets status = 'hidden' (never deletes; reversible by setting it back to 'published')
 *   - edits: exact-string replace / regex replace / append / set on title, prompt_text, tips, expected_outcome
 *   - recomputes models.prompt_count and tags.usage_count from public published prompts
 *
 * Safety:
 *   - every exact-string `replace` must match, or the whole run aborts
 *   - a "before" snapshot of every row it touches is written next to the batch file before any write
 *   - edits are applied only to rows currently published
 */
import { config } from "dotenv";
import postgres from "postgres";
import fs from "node:fs";
import path from "node:path";

config({ path: ".env.local" });
config();

type Field = "title" | "prompt_text" | "tips" | "expected_outcome";
type Edit = {
  n: number;
  slug: string;
  replace?: Array<{ field: Field; from: string; to: string }>;
  regex?: Array<{ field: Field; re: string; to: string }>;
  append?: Partial<Record<Field, string>>;
  set?: Partial<Record<Field, string>>;
};
type Batch = {
  name: string;
  hide: Array<{ n: number; slug: string; reason: string }>;
  redirects: Array<{ from: string; to: string }>;
  edits: Edit[];
};

const FIELDS: Field[] = ["title", "prompt_text", "tips", "expected_outcome"];

async function main() {
  const file = process.argv[2];
  const apply = process.argv.includes("--apply");
  if (!file) throw new Error("usage: tsx scripts/apply-content-batch.ts <batch.json> [--apply]");
  const batch: Batch = JSON.parse(fs.readFileSync(file, "utf8"));

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL missing");
  const sql = postgres(url, { max: 1, prepare: false });

  const slugs = [...new Set([...batch.hide.map((h) => h.slug), ...batch.edits.map((e) => e.slug)])];
  const rows = await sql<Array<Record<string, string | null> & { slug: string; status: string }>>`
    select id, slug, status, title, prompt_text, tips, expected_outcome
    from prompts where slug in ${sql(slugs)}`;
  const bySlug = new Map(rows.map((r) => [r.slug, r]));

  const problems: string[] = [];
  for (const s of slugs) if (!bySlug.has(s)) problems.push(`missing slug: ${s}`);

  // ── Hides
  const toHide = batch.hide.filter((h) => bySlug.get(h.slug)?.status === "published");
  const alreadyHidden = batch.hide.length - toHide.length;

  // ── Edits
  const updates: Array<{ slug: string; changes: Partial<Record<Field, string>> }> = [];
  for (const e of batch.edits) {
    const row = bySlug.get(e.slug);
    if (!row) continue;
    if (row.status !== "published") {
      problems.push(`#${e.n} ${e.slug} is ${row.status}, not published`);
      continue;
    }
    const next: Record<Field, string> = Object.fromEntries(
      FIELDS.map((f) => [f, row[f] ?? ""]),
    ) as Record<Field, string>;
    for (const r of e.replace ?? []) {
      if (!next[r.field].includes(r.from)) problems.push(`#${e.n} ${r.field}: text not found: "${r.from.slice(0, 60)}…"`);
      else next[r.field] = next[r.field].replace(r.from, r.to);
    }
    for (const r of e.regex ?? []) {
      const re = new RegExp(r.re, "g");
      if (!re.test(next[r.field])) problems.push(`#${e.n} ${r.field}: regex had no match: /${r.re}/`);
      next[r.field] = next[r.field].replace(new RegExp(r.re, "g"), r.to);
    }
    for (const [f, v] of Object.entries(e.set ?? {})) next[f as Field] = v!;
    for (const [f, v] of Object.entries(e.append ?? {})) {
      if (!next[f as Field].includes(v!.trim())) next[f as Field] = next[f as Field].trimEnd() + v;
    }
    const changes: Partial<Record<Field, string>> = {};
    for (const f of FIELDS) if (next[f] !== (row[f] ?? "")) changes[f] = next[f];
    if (Object.keys(changes).length) updates.push({ slug: e.slug, changes });
  }

  // ── Report
  console.log(`\n=== ${batch.name} — ${apply ? "APPLY" : "DRY RUN"} ===`);
  console.log(`hide: ${toHide.length} to hide, ${alreadyHidden} already not published`);
  console.log(`edits: ${updates.length} prompts change`);
  for (const u of updates) {
    const row = bySlug.get(u.slug)!;
    console.log(`\n--- ${u.slug}`);
    for (const [f, v] of Object.entries(u.changes)) {
      console.log(`  [${f}]\n    - ${JSON.stringify(row[f])}\n    + ${JSON.stringify(v)}`);
    }
  }
  if (problems.length) {
    console.log(`\nPROBLEMS (${problems.length}):\n  ` + problems.join("\n  "));
    await sql.end();
    process.exit(1);
  }

  const counts = await sql`
    select c.slug, count(*) filter (where p.status = 'published' and p.visibility = 'public')::int as now,
      count(*) filter (where p.status = 'published' and p.visibility = 'public'
        and p.slug not in ${sql(toHide.map((h) => h.slug).concat(["__none__"]))})::int as after
    from categories c left join prompts p on p.category_id = c.id
    group by c.slug order by after desc, c.slug`;
  console.log("\nPublished prompts per category (now → after):");
  for (const c of counts) console.log(`  ${String(c.slug).padEnd(26)} ${String(c.now).padStart(3)} → ${c.after}`);

  if (!apply) {
    console.log("\nDry run only. Nothing was written. Re-run with --apply to write.");
    await sql.end();
    return;
  }

  // ── Snapshot, then write in one transaction
  const touched = new Set([...toHide.map((h) => h.slug), ...updates.map((u) => u.slug)]);
  const snapshot = await sql`select * from prompts where slug in ${sql([...touched])}`;
  const snapFile = path.join(
    path.dirname(file),
    `before-${batch.name}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`,
  );
  fs.writeFileSync(
    snapFile,
    JSON.stringify(snapshot.map(({ embedding: _e, search_doc: _s, ...r }) => r), null, 2),
  );
  console.log(`\nSnapshot written: ${snapFile}`);

  await sql.begin(async (tx) => {
    if (toHide.length) {
      await tx`update prompts set status = 'hidden', updated_at = now()
        where slug in ${tx(toHide.map((h) => h.slug))} and status = 'published'`;
    }
    for (const u of updates) {
      for (const [f, v] of Object.entries(u.changes)) {
        await tx`update prompts set ${tx(f)} = ${v}, updated_at = now() where slug = ${u.slug}`;
      }
    }
    await tx`update models m set prompt_count = (
      select count(*) from prompts p where p.model_id = m.id and p.status = 'published' and p.visibility = 'public')`;
    await tx`update tags t set usage_count = (
      select count(*) from prompt_tags pt join prompts p on p.id = pt.prompt_id
      where pt.tag_id = t.id and p.status = 'published' and p.visibility = 'public')`;
  });
  console.log("Applied.");
  await sql.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
