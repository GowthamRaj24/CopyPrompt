/**
 * Mark a prompt's test result as reviewed by a person.
 *
 *   npm run test:reviewed -- <prompt-slug> "What I checked, in my own words"
 *
 * Run this only after you have read the test result yourself and checked it
 * against the prompt's rules. It writes a `review` entry with today's date
 * into src/lib/prompt-test-results.json; commit that file to publish it.
 * The note is optional but worth writing: it is shown on the page.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const REVIEWER = "Gowtham";
const FILE = join(process.cwd(), "src/lib/prompt-test-results.json");

const [slug, ...noteParts] = process.argv.slice(2);
if (!slug) {
  console.error('Usage: npm run test:reviewed -- <prompt-slug> "note"');
  process.exit(1);
}

const results = JSON.parse(readFileSync(FILE, "utf8")) as Record<
  string,
  Record<string, unknown>
>;

if (!Object.hasOwn(results, slug)) {
  console.error(`No test result for "${slug}". Slugs with results:`);
  for (const key of Object.keys(results).sort()) console.error(`  ${key}`);
  process.exit(1);
}

const note = noteParts.join(" ").trim();
const today = new Date().toISOString().slice(0, 10);

results[slug].review = {
  by: REVIEWER,
  on: today,
  ...(note ? { note } : {}),
};

writeFileSync(FILE, `${JSON.stringify(results, null, 2)}\n`);
console.warn(`Marked "${slug}" as reviewed by ${REVIEWER} on ${today}.`);
