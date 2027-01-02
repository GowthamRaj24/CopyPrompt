import type { Metadata } from "next";
import Link from "next/link";
import { SITE_BRAND } from "@/lib/site-brand";

/**
 * About page — written for people: who runs the site, why it exists, and
 * how prompts are chosen. Keep every statement here literally true; update
 * it whenever the editorial process changes.
 */

// ── Owner details ──
const OWNER_NAME = "Gowtham";
const OWNER_LOCATION = "India";
const OWNER_WHY = "I started it to collect prompts that get better results from Claude: prompts that ask for the right inputs and set clear rules for the answer. Most of them work just as well in ChatGPT, Gemini and other chat models.";

export const metadata: Metadata = {
  title: "About",
  description: `${SITE_BRAND.displayName} is a free library of copy-paste AI prompts for everyday work, run by ${OWNER_NAME} in ${OWNER_LOCATION}. Here's who builds it, how prompts are chosen, and what the labels on each page mean.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <section className="relative">

      <div className="container relative mx-auto max-w-3xl px-4 py-10 sm:px-6 md:py-14">
        <header className="reveal mb-10 border-b border-border pb-6 md:mb-14">
          <p className="eyebrow mb-2">About</p>
          <h1 className="text-3xl font-bold tracking-[-0.02em] md:text-5xl">
            Prompts that do one job well.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground md:text-[16px]">
            {SITE_BRAND.displayName} is a free library of copy-paste prompts for
            ChatGPT, Claude, Gemini and other AI tools. Each one is written for a
            specific task, like a cold email, a code review or a weekly review, rather
            than a general topic.
          </p>
        </header>

        <div className="space-y-10 text-[15px] leading-relaxed text-foreground/90">
          <section aria-labelledby="who">
            <h2 id="who" className="text-xl font-bold tracking-[-0.02em] md:text-2xl">
              Who runs it
            </h2>
            <p className="mt-3">
              {SITE_BRAND.displayName} is built and maintained by {OWNER_NAME},
              based in {OWNER_LOCATION}. {OWNER_WHY}
            </p>
          </section>

          <section aria-labelledby="choose">
            <h2 id="choose" className="text-xl font-bold tracking-[-0.02em] md:text-2xl">
              How prompts are chosen
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                A prompt has to beat a one-line request. If typing &quot;write me a
                cover letter&quot; gets you most of the way, the prompt has to add what
                the model wouldn&apos;t think to ask: the right inputs, constraints and
                an output format.
              </li>
              <li>
                Prompts ask you for the facts instead of letting the model invent
                them. When you run one, check any name, figure or source you didn&apos;t
                supply yourself; our{" "}
                <Link
                  href="/guides/check-ai-answers"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  guide to checking AI answers
                </Link>{" "}
                shows how.
              </li>
              <li>
                Duplicates are merged. When two prompts did the same job, we kept the
                stronger one.
              </li>
              <li>
                Pages that didn&apos;t meet this standard have been taken down while
                they&apos;re reworked. That&apos;s why the library is smaller than it
                used to be.
              </li>
            </ul>
          </section>

          <section aria-labelledby="labels">
            <h2 id="labels" className="text-xl font-bold tracking-[-0.02em] md:text-2xl">
              What you&apos;ll see on a prompt page
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <strong>The prompt</strong>, with <code>{"{placeholders}"}</code> for the
                details only you know.
              </li>
              <li>
                <strong>Curator note</strong> (on most prompts): why the prompt works and
                how to adapt it.
              </li>
              <li>
                <strong>Test result</strong>: what a named AI model returned when the
                prompt was run, unedited, with notes on what held up and what
                didn&apos;t. The person and details in each test are made up. Each
                test was run and first checked by AI models. When {OWNER_NAME} has
                read a result and checked it personally, the page says so and gives the
                date; until then, it says that only an AI has checked it.
              </li>
              <li>
                <strong>Sample output</strong> (on prompts without a test result): an{" "}
                <em>illustrative example</em> of the kind of answer to expect. Your result
                will differ, and these samples are not a guarantee of what any model
                returns.
              </li>
              <li>
                <strong>Model</strong>: the tool the prompt was written for. Most text
                prompts work in any capable chat model.
              </li>
            </ul>
          </section>

          <section aria-labelledby="limits">
            <h2 id="limits" className="text-xl font-bold tracking-[-0.02em] md:text-2xl">
              Limits
            </h2>
            <p className="mt-3">
              AI output can be wrong. Prompts about money, health, legal or employment
              questions help you organise your thinking. They aren&apos;t professional
              advice, and those pages say so. Check anything important against an
              official source.
            </p>
          </section>

          <section aria-labelledby="community">
            <h2 id="community" className="text-xl font-bold tracking-[-0.02em] md:text-2xl">
              Submitting your own
            </h2>
            <p className="mt-3">
              Anyone can{" "}
              <Link href="/submit" className="text-primary underline-offset-4 hover:underline">
                submit a prompt
              </Link>
              . Public submissions are reviewed before they appear on the site, and the
              author is credited on the page.
            </p>
          </section>

          <section aria-labelledby="contact">
            <h2 id="contact" className="text-xl font-bold tracking-[-0.02em] md:text-2xl">
              Contact
            </h2>
            <p className="mt-3">
              Found a prompt that doesn&apos;t work, or an error on a page? Tell us via
              the{" "}
              <Link href="/contact" className="text-primary underline-offset-4 hover:underline">
                contact page
              </Link>
              . Corrections are fixed as soon as possible. See also our{" "}
              <Link href="/privacy" className="text-primary underline-offset-4 hover:underline">
                privacy policy
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="text-primary underline-offset-4 hover:underline">
                terms
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
