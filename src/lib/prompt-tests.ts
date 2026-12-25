/**
 * Results of really running a prompt, keyed by prompt slug.
 *
 * Only add an entry for a run that happened. `output` is what the model
 * returned; cut it with "[…]" if it's long, but don't reword it. A prompt
 * without an entry keeps showing its illustrative sample.
 */
export interface PromptTest {
  /** Day of the run, YYYY-MM-DD. */
  testedOn: string;
  /** Who ran it. */
  testedBy: string;
  /** Model name exactly as the app showed it. */
  model: string;
  /** What was filled in, in a sentence. Markdown. */
  input: string;
  /** What came back. Markdown. */
  output: string;
  /** What it got wrong, or what the tester would change. Markdown. */
  verdict: string;
}

const PROMPT_TESTS: Record<string, PromptTest> = {};

export function getPromptTest(slug: string): PromptTest | undefined {
  return Object.hasOwn(PROMPT_TESTS, slug) ? PROMPT_TESTS[slug] : undefined;
}
