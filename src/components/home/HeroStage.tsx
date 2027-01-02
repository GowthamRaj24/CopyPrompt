"use client";

import {
  BriefcaseIcon,
  CheckIcon,
  CodeIcon,
  CopyIcon,
  GraduationCapIcon,
  MailIcon,
  PenLineIcon,
  SearchIcon,
  SendHorizontalIcon,
  TableIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { splitPlaceholders } from "@/lib/placeholders";

/**
 * Hero product film — MOTION.md §7 "Done right", played live in the DOM.
 *
 *   0.0–1.6s  a search for the first prompt types into the search bar
 *   1.8–2.4s  three real result cards stagger in, 80ms apart
 *   2.9–3.7s  the first card lifts and grows into the prompt view
 *   4.1–4.6s  the cursor clicks Copy → "✓ Copied" in indigo
 *   5.0–5.8s  a chat window rises with the prompt pasted in
 *   5.9s→     its {blanks} light up one by one, then hold
 *   11s       quiet fade and loop
 *
 * Every frame is computed from time t, so it never drifts. The loop only
 * runs while the stage is on screen and the tab is visible. With reduced
 * motion it shows the finished frame, still.
 */

interface StagePrompt {
  title: string;
  modelName: string;
  promptText: string;
}

const LOOP = 11.5;

/** Small words a search phrase shouldn't end on. */
const TRAILING = /\s(a|an|and|by|for|i|in|of|on|that|the|to|with|your)$/;

/** What someone would type to find this prompt: "code review". */
function searchPhrase(title: string): string {
  const words = title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  let phrase = words.slice(0, 3).join(" ");
  while (TRAILING.test(phrase)) phrase = phrase.replace(TRAILING, "");
  return phrase;
}

/** Prompt text here is a 280-character preview: drop a cut-off last line. */
function wholeLines(text: string): string[] {
  const all = text.split("\n");
  if (text.length >= 280 && all.length > 1) all.pop();
  return all.slice(0, 9);
}

/* cubic-bezier(0.22, 1, 0.36, 1) — the one ease from MOTION.md */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    let t = x;
    for (let i = 0; i < 6; i++) {
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= (sx(t) - x) / d;
    }
    return sy(Math.min(1, Math.max(0, t)));
  };
}
const ease = bezier(0.22, 1, 0.36, 1);
/** 0→1 progress of t across [a, b], eased. */
const p = (t: number, a: number, b: number) =>
  ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/**
 * Everything the stage draws at time t, rounded, as one string. Two times
 * with the same key draw the same frame, so the loop can skip the render.
 * Keep in step with the timeline in HeroStage.
 */
function frameKey(t: number, queryLength: number, phTotal: number): string {
  const r = (v: number) => Math.round(v * 1000);
  return [
    Math.floor(Math.min(1, Math.max(0, (t - 0.3) / 1.3)) * queryLength),
    t < 1.8 && Math.floor(t * 2.2) % 2 === 0 ? 1 : 0,
    t > 0.2 && t < 1.8 ? 1 : 0,
    t > 0.3 && t < 1.9 ? 1 : 0,
    r(p(t, 1.4, 1.8)),
    r(p(t, 1.8, 2.5)),
    r(p(t, 1.88, 2.58)),
    r(p(t, 1.96, 2.66)),
    r(p(t, 2.9, 3.7)),
    r(p(t, 2.9, 3.3)),
    r(p(t, 3.3, 3.9)),
    r(p(t, 3.6, 4.1)),
    t >= 4.25 ? 1 : 0,
    t >= 4.2 && t < 4.35 ? 1 : 0,
    r(p(t, 5.0, 5.8)),
    t < 5.9 ? 0 : Math.min(phTotal, Math.floor((t - 5.9) / 0.08) + 1),
    r(p(t, 10.9, 11.4)),
  ].join(",");
}

export function HeroStage({ prompts }: { prompts: StagePrompt[] }) {
  const [t, setT] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const main = prompts[0];
  const query = searchPhrase(main.title);

  const lines = useMemo(
    () => wholeLines(main.promptText).map((l) => splitPlaceholders(l)),
    [main.promptText],
  );
  const phTotal = lines.reduce((n, l) => n + l.filter((s) => s.ph).length, 0);
  const queryLength = query.length;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(8.5);
      return;
    }
    let raf = 0;
    let start = 0;
    let offset = 0;
    let running = false;
    let lastKey = "";
    const tick = (now: number) => {
      if (!start) start = now;
      const next = ((now - start) / 1000 + offset) % LOOP;
      // Re-render only when something on screen would change. The film
      // holds still for long stretches (about 5s of every 11.5s loop), and
      // re-rendering the whole stage 60 times a second there kept the main
      // thread busy and made page scrolling stutter.
      const key = frameKey(next, queryLength, phTotal);
      if (key !== lastKey) {
        lastKey = key;
        setT(next);
      }
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (running) return;
      running = true;
      start = 0;
      lastKey = "";
      raf = requestAnimationFrame(tick);
    };
    const pause = () => {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf);
      offset = 0;
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()), {
      threshold: 0.25,
    });
    io.observe(el);
    const onVis = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      cancelAnimationFrame(raf);
    };
  }, [queryLength, phTotal]);

  // ── timeline ───────────────────────────────────────────────
  const typed = query.slice(0, Math.floor(Math.min(1, Math.max(0, (t - 0.3) / 1.3)) * query.length));
  const caretOn = t < 1.8 && Math.floor(t * 2.2) % 2 === 0;
  const results = [0, 1, 2].map((i) => p(t, 1.8 + i * 0.08, 2.5 + i * 0.08));
  const grow = p(t, 2.9, 3.7); // first card → prompt view
  const othersOut = p(t, 2.9, 3.3);
  const cursorIn = p(t, 3.6, 4.1);
  const clicked = t >= 4.25;
  const press = t >= 4.2 && t < 4.35 ? 0.96 : 1;
  const chat = p(t, 5.0, 5.8);
  const lit = t < 5.9 ? 0 : Math.min(phTotal, Math.floor((t - 5.9) / 0.08) + 1);
  const fade = 1 - p(t, 10.9, 11.4);

  let phIndex = 0;

  return (
    <div
      ref={ref}
      aria-label={`Animated example: searching "${query}", opening "${main.title}", copying it and pasting it into an AI chat`}
      role="img"
      className="relative mx-auto aspect-[5/4] w-full max-w-[560px] select-none"
    >
      {/* light behind the focal element (MOTION.md §5) */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-20 -z-10 [background:radial-gradient(45%_45%_at_50%_45%,color-mix(in_oklab,var(--primary)_20%,transparent),transparent_70%)]"
      />

      {/* travelling border light: two comets chasing round the frame */}
      <div aria-hidden className="stage-beam" style={{ opacity: fade }}>
        <span className="beam-spin" />
      </div>

      <div
        className="absolute inset-0 overflow-hidden rounded-[22px] border border-border bg-[#07080B] shadow-[0_30px_80px_rgb(0_0_0/0.5)] [contain:layout_paint] dark:bg-[#07080B]"
        style={{ opacity: fade }}
      >
        {/* window bar */}
        <div className="flex h-9 items-center gap-2 border-b border-white/[0.06] px-4">
          <span className="text-[11px] font-medium text-white/45">mycopyprompt.in</span>
        </div>

        <div className="relative h-[calc(100%-2.25rem)] p-4 sm:p-5">
          {/* search bar */}
          <div
            className="flex h-11 items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#0A0C10] px-3.5"
            style={{
              borderColor: t > 0.3 && t < 1.9 ? "rgb(98 131 255 / 0.55)" : undefined,
              opacity: 1 - othersOut * 0.6,
            }}
          >
            <SearchIcon className="size-4 text-white/40" strokeWidth={1.8} />
            <span className="text-[14px] text-[#F1F2F4]">
              {typed}
              <span
                className="ml-px inline-block h-4 w-px translate-y-[3px] bg-[#6283FF]"
                style={{ opacity: caretOn ? 1 : 0 }}
              />
            </span>
            {!typed && <span className="text-[14px] text-white/30">Search prompts…</span>}
          </div>

          {/* before results: popular searches */}
          <div
            className="mt-3 flex flex-wrap gap-1.5"
            style={{ opacity: 1 - p(t, 1.4, 1.8), transform: `translate3d(0, ${p(t, 1.4, 1.8) * -6}px, 0)` }}
          >
            <span className="py-1 text-[11px] text-white/35">Popular</span>
            {["resignation", "code review", "linkedin", "sql query", "cold email", "promotion"].map((c) => (
              <span
                key={c}
                className="rounded-full border border-white/[0.08] px-2.5 py-1 text-[11px] text-white/55"
                style={{ borderColor: c === query && t > 0.2 && t < 1.8 ? "rgb(98 131 255 / 0.5)" : undefined, color: c === query && t > 0.2 && t < 1.8 ? "#C9D3FF" : undefined }}
              >
                {c}
              </span>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2" style={{ opacity: 1 - p(t, 1.4, 1.8) }}>
            {(
              [
                ["Work", BriefcaseIcon],
                ["Career", GraduationCapIcon],
                ["Email", MailIcon],
                ["Writing", PenLineIcon],
                ["Coding", CodeIcon],
                ["Spreadsheets", TableIcon],
              ] as const
            ).map(([c, Icon]) => (
              <div key={c} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-3">
                <Icon aria-hidden className="size-4 text-white/40" strokeWidth={1.7} />
                <p className="mt-2.5 text-[12px] font-medium text-white/70">{c}</p>
              </div>
            ))}
          </div>

          {/* results → first card grows into the prompt view */}
          <div className="absolute inset-x-4 top-[4.25rem] sm:inset-x-5 sm:top-[4.5rem]">
            {prompts.slice(0, 3).map((pr, i) => {
              const r = results[i];
              const isMain = i === 0;
              const top = i * 64;
              const style: React.CSSProperties = isMain
                ? {
                    top: mix(top, -56, grow),
                    height: mix(56, 300, grow),
                    opacity: r * mix(1, 0.45, chat),
                    zIndex: 2,
                    transform: `translate3d(0, ${mix(10, 0, r)}px, 0) scale(${mix(1, 0.97, chat)})`,
                    filter: chat > 0 ? `blur(${chat * 1.5}px)` : undefined,
                  }
                : {
                    top,
                    height: 56,
                    zIndex: 1,
                    opacity: r * (1 - othersOut),
                    transform: `translate3d(0, ${mix(10, 0, r) + othersOut * 14}px, 0)`,
                  };
              return (
                <div
                  key={i}
                  className="absolute inset-x-0 overflow-hidden rounded-xl border bg-[#0A0C10]"
                  style={{
                    ...style,
                    borderColor: isMain && grow > 0 ? `rgb(255 255 255 / ${mix(0.08, 0.14, grow)})` : "rgb(255 255 255 / 0.08)",
                    boxShadow: isMain && grow > 0 ? `0 ${30 * grow}px ${80 * grow}px rgb(0 0 0 / ${0.5 * grow})` : undefined,
                  }}
                >
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#F1F2F4]">{pr.title}</p>
                      <p className="text-[11px] text-white/45">{pr.modelName}</p>
                    </div>
                    {isMain && (
                      <span
                        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[12px] font-medium text-white"
                        style={{
                          opacity: grow,
                          background: clicked ? "rgb(98 131 255 / 0.16)" : "#6283FF",
                          color: clicked ? "#8FA6FF" : "#fff",
                          transform: `scale(${press})`,
                          transition: "background-color 200ms, color 200ms",
                        }}
                      >
                        {clicked ? (
                          <CheckIcon className="size-3.5" strokeWidth={2.5} />
                        ) : (
                          <CopyIcon className="size-3.5" />
                        )}
                        {clicked ? "Copied" : "Copy prompt"}
                      </span>
                    )}
                  </div>
                  {isMain && (
                    <pre
                      className="px-3.5 font-mono text-[11px] leading-[1.7] whitespace-pre-wrap text-white/60"
                      style={{ opacity: p(t, 3.3, 3.9) }}
                    >
                      {wholeLines(main.promptText).join("\n")}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>

          {/* cursor */}
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            className="absolute size-5 drop-shadow-[0_2px_4px_rgb(0_0_0/0.6)]"
            style={{
              left: `${mix(60, 78, cursorIn)}%`,
              top: `${mix(70, 19, cursorIn)}%`,
              opacity: cursorIn > 0 && chat < 1 ? Math.min(1, cursorIn * 3) * (1 - chat) : 0,
              transform: `scale(${press})`,
            }}
          >
            <path d="M2 1l11 6.5-4.6 1.1L6.3 13 2 1z" fill="#fff" stroke="#000" strokeWidth=".8" />
          </svg>

          {/* chat window */}
          <div
            className="absolute inset-x-4 bottom-4 z-[3] overflow-hidden rounded-xl border border-white/[0.1] bg-[#0E1015] sm:inset-x-6"
            style={{
              opacity: chat,
              transform: `translate3d(0, ${mix(40, 0, chat)}px, 0) scale(${mix(0.97, 1, chat)})`,
              boxShadow: "0 30px 80px rgb(0 0 0 / 0.5)",
            }}
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] px-3.5 py-2">
              <span className="text-[11.5px] font-medium text-white/70">Your AI chat</span>
              <span className="text-[10.5px] text-white/35">pasted</span>
            </div>
            <div className="flex items-end gap-2 p-3">
              <pre className="max-h-[120px] min-w-0 flex-1 overflow-hidden font-mono text-[11px] leading-[1.7] whitespace-pre-wrap text-white/80">
                {lines.map((line, li) => (
                  <span key={li} className="block min-h-[1lh]">
                    {line.map((seg, si) => {
                      if (!seg.ph) return <span key={si}>{seg.text}</span>;
                      phIndex += 1;
                      const on = phIndex <= lit;
                      return (
                        <span
                          key={si}
                          className="rounded px-0.5 transition-[background-color,color] duration-500"
                          style={{
                            color: on ? "#8FA6FF" : undefined,
                            background: on ? "rgb(98 131 255 / 0.16)" : "transparent",
                          }}
                        >
                          {seg.text}
                        </span>
                      );
                    })}
                  </span>
                ))}
              </pre>
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-white/50">
                <SendHorizontalIcon className="size-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
