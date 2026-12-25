import results from "./prompt-test-results.json";

/**
 * Results of really running a prompt, keyed by prompt slug.
 *
 * The runs live in prompt-test-results.json. Only add an entry for a run that
 * happened. `output` is what the model returned on the first attempt; cut it
 * with "[…]" if it's long, but don't reword it. A prompt without an entry
 * keeps showing its illustrative sample.
 *
 * All entries so far come from one batch that an AI ran and checked. A run by
 * a person needs its own `testedBy` and `checkedBy`, and the wording in
 * TestResultCard has to change with it.
 */
export interface PromptTest {
  /** Day of the run, YYYY-MM-DD. */
  testedOn: string;
  /** Model that wrote the answer. */
  model: string;
  /** Who compared the answer with the prompt's rules and ran any code. */
  checkedBy: string;
  /** What was filled in. Markdown. */
  input: string;
  /** What came back. Markdown. */
  output: string;
  /** What held up, what didn't, and what to change. Markdown. */
  verdict: string;
}

const BATCH = {
  testedOn: "2026-12-25",
  model: "Claude Sonnet 5.6",
  checkedBy: "Claude Opus 5.6",
};

const RESULTS: Record<
  string,
  Pick<PromptTest, "input" | "output" | "verdict">
> = results;

/** The later of the row's own date and its test: a new test changes the page too. */
export function promptLastModified(slug: string, rowDate: Date): Date {
  const test = getPromptTest(slug);
  if (!test) return rowDate;
  const testedOn = new Date(test.testedOn);
  return testedOn > rowDate ? testedOn : rowDate;
}

export function getPromptTest(slug: string): PromptTest | undefined {
  return Object.hasOwn(RESULTS, slug)
    ? { ...BATCH, ...RESULTS[slug] }
    : undefined;
}
