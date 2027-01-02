import results from "./prompt-test-results.json";

/**
 * Results of really running a prompt, keyed by prompt slug.
 *
 * The runs live in prompt-test-results.json. Only add an entry for a run that
 * happened. `output` is what the model returned on the first attempt; cut it
 * with "[…]" if it's long, but don't reword it. A prompt without an entry
 * keeps showing its illustrative sample.
 *
 * All entries so far come from one batch that an AI ran and checked. When the
 * site owner has read a result and checked it against the prompt's rules,
 * the entry gets a `review` (use `npm run test:reviewed -- <slug> "<note>"`).
 * Only add a review for a check a person really did.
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
  /** Set only once a person has read and checked this result. */
  review?: PromptTestReview;
}

/** A person's own check of a test result. */
export interface PromptTestReview {
  /** Who checked it. */
  by: string;
  /** Day of the check, YYYY-MM-DD. */
  on: string;
  /** What they checked or found, in their own words. Markdown. Optional. */
  note?: string;
}

const BATCH = {
  testedOn: "2026-12-25",
  model: "Claude Sonnet 5.6",
  checkedBy: "Claude Opus 5.6",
};

const RESULTS: Record<
  string,
  Pick<PromptTest, "input" | "output" | "verdict" | "review">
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
