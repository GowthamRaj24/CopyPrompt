import { Markdown } from "@/components/markdown/Markdown";
import type { PromptTest } from "@/lib/prompt-tests";

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** A real run of the prompt: what went in, what came back, what was wrong. */
export function TestResultCard({ test }: { test: PromptTest }) {
  return (
    <section className="rounded-xl border border-border/50 bg-card/40 p-4 md:p-5">
      <h2 className="text-[15px] font-semibold">Test result</h2>
      <p className="mt-1 text-[12px] text-muted-foreground">
        Run in {test.model} on{" "}
        <time dateTime={test.testedOn}>
          {DATE_FORMAT.format(new Date(test.testedOn))}
        </time>
        , first attempt, not edited. The person and details are made up.{" "}
        {test.review ? (
          <>
            First checked by another AI model, {test.checkedBy}, then reviewed
            by {test.review.by} on{" "}
            <time dateTime={test.review.on}>
              {DATE_FORMAT.format(new Date(test.review.on))}
            </time>
            .
          </>
        ) : (
          <>
            The answer was checked by another AI model, {test.checkedBy}, not
            by a person.
          </>
        )}
      </p>

      <h3 className="mt-4 mb-1.5 text-[13px] font-semibold">What went in</h3>
      <Markdown content={test.input} />

      <h3 className="mt-4 mb-1.5 text-[13px] font-semibold">What came back</h3>
      <Markdown content={test.output} className="max-h-[480px] overflow-auto" />

      <h3 className="mt-4 mb-1.5 text-[13px] font-semibold">
        What the check found
      </h3>
      <Markdown content={test.verdict} />

      {test.review?.note && (
        <>
          <h3 className="mt-4 mb-1.5 text-[13px] font-semibold">
            Reviewer&apos;s note
          </h3>
          <Markdown content={test.review.note} />
        </>
      )}
    </section>
  );
}
