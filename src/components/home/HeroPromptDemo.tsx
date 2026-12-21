"use client";

import { ArrowUpRightIcon, CheckIcon, CopyIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { copyFullPrompt } from "@/lib/copy-prompt";
import { splitPlaceholders } from "@/lib/placeholders";

interface HeroPromptDemoProps {
  prompt: {
    id: string;
    slug: string;
    title: string;
    modelName: string;
    promptText: string;
  };
}

const MAX_LINES = 7;
/** Delay before the first blank lights up, then one every --stagger. */
const START_MS = 450;
const STAGGER_MS = 80;

/**
 * The home page's one authored moment: a real prompt from the library
 * whose {blanks} light up in indigo, one after another, the first time
 * the card scrolls into view. It shows the product in a single glance —
 * these are the parts you fill in — and the Copy button really copies.
 */
export function HeroPromptDemo({ prompt }: HeroPromptDemoProps) {
  const lines = useMemo(() => {
    const all = prompt.promptText.split("\n");
    const shown = all.slice(0, MAX_LINES);
    return { shown, more: all.length > MAX_LINES || prompt.promptText.length >= 280 };
  }, [prompt.promptText]);

  const segments = useMemo(
    () => lines.shown.map((l) => splitPlaceholders(l)),
    [lines.shown],
  );
  const total = segments.reduce((n, l) => n + l.filter((s) => s.ph).length, 0);

  const ref = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || total === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLit(total);
      return;
    }
    const timers: number[] = [];
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        for (let i = 1; i <= total; i++) {
          timers.push(window.setTimeout(() => setLit(i), START_MS + (i - 1) * STAGGER_MS));
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [total]);

  async function onCopy() {
    try {
      await copyFullPrompt(prompt.id, prompt.promptText);
      setCopied(true);
      toast.success("Prompt copied", { description: "Fill in the highlighted blanks, then paste." });
      fetch(`/api/prompts/${prompt.id}/copy`, { method: "POST" }).catch(() => {});
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Couldn't copy", { description: "Open the prompt to copy it." });
    }
  }

  let phIndex = 0;

  return (
    <div ref={ref} className="relative w-full max-w-2xl text-left">
      {/* Faint indigo light behind the focal card (MOTION.md §5). */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-16 -inset-y-10 -z-10 opacity-70 [background:radial-gradient(50%_60%_at_50%_40%,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_70%)]"
      />
      <figure className="overflow-hidden rounded-[18px] border border-border bg-card shadow-pop">
        <figcaption className="flex flex-col items-start justify-between gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:px-5">
          <div className="min-w-0">
            <p className="text-[11.5px] text-muted-foreground">
              Real prompt from the library · {prompt.modelName}
            </p>
            <Link
              href={`/prompt/${prompt.slug}`}
              className="group inline-flex max-w-full items-center gap-1 text-[14px] font-semibold tracking-[-0.01em] text-foreground"
            >
              <span className="truncate">{prompt.title}</span>
              <ArrowUpRightIcon
                aria-hidden
                className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ease-[var(--ease-out)] group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-foreground"
              />
            </Link>
          </div>
          <button
            type="button"
            onClick={onCopy}
            aria-live="polite"
            className="press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[13px] font-medium text-primary-foreground transition-colors duration-200 hover:bg-primary/90"
          >
            <span className="relative grid size-3.5 place-items-center">
              <CopyIcon
                aria-hidden
                className={`absolute size-3.5 transition-[opacity,transform] duration-200 ease-[var(--ease-out)] ${copied ? "scale-50 opacity-0" : "scale-100 opacity-100"}`}
              />
              <CheckIcon
                aria-hidden
                strokeWidth={2.5}
                className={`absolute size-3.5 transition-[opacity,transform] duration-200 ease-[var(--ease-out)] ${copied ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
              />
            </span>
            {copied ? "Copied" : "Copy prompt"}
          </button>
        </figcaption>

        <pre className="relative overflow-hidden px-4 py-4 font-mono text-[12.5px] leading-[1.75] whitespace-pre-wrap text-foreground/80 sm:px-5 sm:text-[13px]">
          {segments.map((line, li) => (
            <span key={li} className="block min-h-[1lh]">
              {line.map((seg, si) => {
                if (!seg.ph) return <span key={si}>{seg.text}</span>;
                phIndex += 1;
                return (
                  <span
                    key={si}
                    className={`ph ph-pending ${phIndex <= lit ? "ph-on" : ""}`}
                  >
                    {seg.text}
                  </span>
                );
              })}
            </span>
          ))}
          {lines.more && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-card to-transparent"
            />
          )}
        </pre>
      </figure>
      {total > 0 && (
        <p className="mt-3 text-center text-[12px] text-muted-foreground">
          The <span className="ph">highlighted</span> parts are yours to fill in.
        </p>
      )}
    </div>
  );
}
