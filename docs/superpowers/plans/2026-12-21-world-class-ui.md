# World-class UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the "AI template" decoration on mycopyprompt.in with a restrained, precise look and one motion language, plus a signature copy moment and card-to-page continuity.

**Architecture:** Subtract first (global atmosphere, glow, gradient text, eyebrows, card chrome), then set tokens and motion primitives in `globals.css`, then rework the few high-traffic components (hero, PromptCard, prompt page, header). Card→page continuity uses React `<ViewTransition>` (available in Next 16's bundled React). No new dependencies.

**Tech Stack:** Next.js 16 App Router, React (Next-bundled canary with ViewTransition), Tailwind v4, lucide-react.

**Spec:** `docs/superpowers/specs/2026-12-21-world-class-ui-design.md`. Motion/colour source: `C:\WorkSpace\Projects\copyprompt-video\MOTION.md`.

## Global Constraints
- Dark tokens: background `#040507`, card `#0A0C10`, foreground `#F1F2F4`, primary `#6283FF`, border `rgba(255,255,255,.08)`. Light theme keeps its palette, primary stays the same indigo family.
- Ease `cubic-bezier(0.22, 1, 0.36, 1)`; entrances 600–900ms; stagger 80ms; no bounce; exits faster than entrances.
- Never: glow halos, gradient on text, particles/orbs/aurora/dot grids, typewriter on headlines, eyebrow kickers, invented numbers.
- No change to copy, URLs, metadata, JSON-LD, ad slots, noindex logic.
- `prefers-reduced-motion: reduce` removes spatial motion; state feedback (✓ Copied) stays.
- No project test runner exists: each task's gate is `npx tsc --noEmit`, a grep audit, and a rendered screenshot check. `next build` at the end.

## Review Focus
1. Light theme after removing dark-only effects: every surface still has contrast ≥4.5:1 for body text. Check screenshots in light mode.
2. Prompt text containing no `{placeholders}` or with nested braces / code blocks: highlighting must not break or mis-render. Check a coding prompt and a plain prompt.
3. Navigating to a prompt that is not prefetched: no morph, page must still appear immediately (no stuck transition).
4. Mobile (390px): hero demo and sticky copy bar must not cover content or ads.
5. Clipboard blocked (insecure context / permission denied): copy buttons must show an error state, never a false "Copied".

---

### Task 1: Strip the atmosphere and set tokens + motion primitives
**Files:** Modify `src/app/globals.css`, `src/app/layout.tsx`, `src/app/not-found.tsx`, `src/app/submit/thank-you/page.tsx`; delete `src/components/ambient/AmbientOrbs.tsx`.
**Produces:** CSS custom props `--ease-out: cubic-bezier(0.22,1,0.36,1)`, `--dur-enter: 700ms`, `--dur-state: 200ms`, `--stagger: 80ms`; classes `.reveal` (enter once, opacity+8px rise+blur 4px→0), `.reveal-stagger > *` (children delayed by `calc(var(--i) * var(--stagger))`), `.ph` (placeholder token style: indigo text on 10% indigo tint, 4px radius).
- [ ] Remove body::before/::after atmosphere, orbs, aurora, `bg-hero`, `bg-dots`/grid, `text-gradient-flow`, glow/breathe/sparkle/confetti/badge-glow/card-shine/inner-glow keyframes and their utility classes; delete their usages (`grep` must return 0 hits for `ambient-orbs|text-gradient-flow|bg-hero|card-shine|card-inner-glow|animate-badge-glow|glow-breathe|confetti|sparkle-wink` in `src/`).
- [ ] Set dark tokens to the Global Constraints values; theme `::selection`, caret, scrollbar from tokens.
- [ ] Add the motion primitives above and a reduced-motion block for them.
- [ ] Gate: `npx tsc --noEmit` passes; grep audit 0; screenshot home dark+light.
- [ ] Commit `style: remove template atmosphere, set tokens and motion primitives`.

### Task 2: Home hero and signature copy moment
**Files:** Modify `src/app/page.tsx`, `src/components/home/HeroGenerateCta.tsx`; Create `src/components/home/HeroPromptDemo.tsx`, `src/lib/placeholders.ts`.
**Produces:** `splitPlaceholders(text: string): Array<{ text: string; ph: boolean }>` in `src/lib/placeholders.ts` (matches `{...}` with no nested braces/newlines, max 80 chars); `<HeroPromptDemo prompt={{ slug, title, promptText, modelName }} />` client component.
- [ ] Hero: plain headline (no gradient span), remove eyebrow pill and sparkle icons, keep all copy; restyle "Generate your own" as a quiet secondary link-button (no rainbow border, no NEW pill).
- [ ] Remove eyebrow kickers from every home `SectionHeader` (keep title + subtitle).
- [ ] `HeroPromptDemo`: card showing the first 6 lines of the most-copied text prompt (from the existing popular rail data), placeholders rendered as `.ph`, revealed one by one 80ms apart when scrolled into view (once), then the Copy button morphs to "✓ Copied" for 1.6s and back; clicking Copy really copies (falls back to error toast on failure); card links to the prompt. Label "Real prompt from the library". Reduced motion: placeholders shown highlighted immediately, no sequence.
- [ ] Gate: tsc; screenshot 390/1280; check a prompt with no placeholders renders plainly.
- [ ] Commit `feat(home): calm hero and placeholder copy demo`.

### Task 3: PromptCard and listing grids
**Files:** Modify `src/components/prompt/PromptCard.tsx`, `src/components/prompt/PromptCardCopyButton.tsx`, `src/components/prompt/PromptCarousel.tsx` (stagger), `src/components/prompt/PromptCardSkeleton.tsx`.
- [ ] Remove window chrome dots, corner gradient washes, dot pattern, glowing status dots, shine/inner glow, "Hot" glow; keep model badge as plain text label.
- [ ] Preview text in Geist Mono with `splitPlaceholders` → `.ph`.
- [ ] Hover: card stays put; inner surface lifts 2px and border goes to `rgba(255,255,255,.16)` over 200ms with `--ease-out`.
- [ ] Wrap card title in `<ViewTransition name={`prompt-title-${slug}`} share="morph" default="none">`.
- [ ] Copy button: icon morph copy→check (scale/opacity, 200ms), error state on clipboard failure.
- [ ] Gate: tsc; screenshot home rails + /search.
- [ ] Commit `style(cards): quiet prompt cards with placeholder preview`.

### Task 4: Prompt page
**Files:** Modify `src/app/prompt/[slug]/page.tsx`, `src/app/prompt/[slug]/components/CopyButton.tsx`, `src/app/prompt/[slug]/loading.tsx`; `globals.css` for `.morph` view-transition CSS.
- [ ] Title wrapped in matching `<ViewTransition>`; add `::view-transition-group(.morph)` 450ms `--ease-out` with mid-flight 3px blur.
- [ ] Prompt text panel highlights placeholders with `.ph`; panel border/hairline per tokens, no glow ring.
- [ ] Copy button: label morph "Copy prompt" → "✓ Copied" (width animates via grid trick, no layout jump); on <1024px a sticky bottom copy bar appears once the main Copy button scrolls out of view (IntersectionObserver), hidden over the footer.
- [ ] Gate: tsc; screenshot 390 and 1280; click a card → page and confirm the title morph in Chrome.
- [ ] Commit `feat(prompt): placeholder highlight, copy morph, sticky copy bar, title morph`.

### Task 5: Header, command palette, footer, remaining surfaces
**Files:** Modify `src/components/layout/Header.tsx`, `HeaderNav.tsx`, `CommandTrigger.tsx`, `MobileNav.tsx`, `Footer.tsx`, guides pages, `globals.css` (command palette overlay).
- [ ] Header: solid `#040507/80` with backdrop blur only for legibility, hairline bottom border, no gradient line; "Generate" pill loses sparkle glow and NEW badge styling (keep link).
- [ ] Command palette: overlay fades 200ms, panel scales .98→1 + 6px rise 300ms `--ease-out`; exit 150ms.
- [ ] Guides/listing pages: remove eyebrows/gradient/glow leftovers found by grep.
- [ ] Gate: tsc; screenshots of header at 390/1024/1600 (no overlap regressions).
- [ ] Commit `style(chrome): quiet header, palette motion, footer`.

### Task 6: Verify and preview
- [ ] `npx tsc --noEmit` and `npx next build` pass.
- [ ] Screenshots at 390/1280/1600, dark + light, home/prompt/search/guides; check against MOTION.md (colours, no Never items) and craft floor (contrast, spacing).
- [ ] Reduced-motion check via Chrome emulation.
- [ ] Push branch, open draft PR, get Vercel preview URL; do not merge.
