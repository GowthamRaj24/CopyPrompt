import { CheckIcon, CopyIcon, SearchIcon } from "lucide-react";
import { InView } from "@/components/motion/InView";

/**
 * Three steps, each shown as a small working piece of UI rather than an
 * icon: find a prompt, fill in its blanks, paste it into your AI tool.
 * Each panel plays once when the section scrolls into view.
 */
export function HowItWorks({ examples }: { examples: string[] }) {
  const rows = examples.slice(0, 3);
  return (
    <section className="cv-below-fold relative border-t border-border">
      <InView className="container mx-auto px-4 py-20 sm:px-6 md:py-28">
        <div className="iv max-w-2xl" style={{ ["--i" as string]: 0 }}>
          <h2 className="text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            Three steps. No prompt writing.
          </h2>
          <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-muted-foreground md:text-[16px]">
            Every prompt here is a finished instruction. You only add the
            details that are yours.
          </p>
        </div>

        <ol className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3">
          {/* 1 — Find */}
          <Step i={1} title="Find one" text="Search by task, or browse by category and AI tool.">
            <div className="flex h-10 items-center gap-2 rounded-xl border border-border bg-background px-3">
              <SearchIcon aria-hidden className="size-4 text-muted-foreground" />
              <span className="text-[13px] text-foreground">code review</span>
              <span aria-hidden className="hiw-caret ml-px h-4 w-px bg-primary" />
            </div>
            <ul className="mt-2.5 space-y-1.5">
              {rows.map((title, k) => (
                <li
                  key={title}
                  className="iv truncate rounded-lg border border-border bg-background/60 px-3 py-2 text-[12.5px] text-foreground/85"
                  style={{ ["--i" as string]: 4 + k }}
                >
                  {title}
                </li>
              ))}
            </ul>
          </Step>

          {/* 2 — Fill */}
          <Step i={2} title="Fill in the blanks" text="The parts in indigo are yours: your code, your role, your numbers.">
            <pre className="rounded-xl border border-border bg-background p-3.5 font-mono text-[12px] leading-[1.8] whitespace-pre-wrap text-foreground/80">
              {"Review the following\n"}
              <span className="hiw-swap">
                <span className="hiw-from ph">{"{language}"}</span>
                <span className="hiw-to">TypeScript</span>
              </span>
              {" code with extreme care.\n\n"}
              <span className="hiw-swap hiw-swap-2">
                <span className="hiw-from ph">{"{paste_your_code_here}"}</span>
                <span className="hiw-to">export function total(items) …</span>
              </span>
            </pre>
          </Step>

          {/* 3 — Paste */}
          <Step i={3} title="Paste it into your AI" text="ChatGPT, Claude, Gemini: copy once and paste wherever you already work.">
            <div className="overflow-hidden rounded-xl border border-border bg-background">
              <div className="flex items-center justify-between border-b border-border px-3 py-2">
                <span className="text-[11.5px] font-medium text-foreground/80">Your AI chat</span>
                <span className="hiw-copied inline-flex items-center gap-1 rounded-md bg-primary/12 px-1.5 py-0.5 text-[10.5px] font-medium text-primary">
                  <CheckIcon aria-hidden className="size-3" strokeWidth={2.5} />
                  Copied
                </span>
              </div>
              <div className="p-3">
                <div className="hiw-bubble ml-auto w-[88%] rounded-xl rounded-br-md bg-primary/12 p-2.5 font-mono text-[11px] leading-[1.7] text-foreground/85">
                  Review the following TypeScript code with extreme care…
                </div>
                <div className="mt-2.5 flex items-center gap-1.5">
                  {["ChatGPT", "Claude", "Gemini"].map((m) => (
                    <span key={m} className="rounded-full border border-border px-2 py-0.5 text-[10.5px] text-muted-foreground">
                      {m}
                    </span>
                  ))}
                  <CopyIcon aria-hidden className="ml-auto size-3.5 text-muted-foreground" />
                </div>
              </div>
            </div>
          </Step>
        </ol>
      </InView>
    </section>
  );
}

function Step({
  i,
  title,
  text,
  children,
}: {
  i: number;
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <li
      className="iv spotlight flex flex-col rounded-[20px] border border-border bg-card p-5 md:p-6"
      style={{ ["--i" as string]: i }}
    >
      <div className="relative z-[2] flex-1">{children}</div>
      <div className="relative z-[2] mt-6">
        <p className="text-[12px] tabular-nums text-muted-foreground">Step {i}</p>
        <h3 className="mt-1 text-[18px] font-semibold tracking-[-0.02em]">{title}</h3>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">{text}</p>
      </div>
    </li>
  );
}
