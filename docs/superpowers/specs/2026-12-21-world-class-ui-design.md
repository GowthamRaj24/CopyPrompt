# World-class UI redesign — design

Date: 2026-12-21. Approved by the owner in chat ("go").

## Intent
Make mycopyprompt.in look and move like a carefully made product, not an AI-generated template, so visitors (and the AdSense reviewer) trust it at first glance and stay to use it.

## Goals
- Remove the decoration that reads as "AI template": drifting colour orbs, aurora, dot grid, gradient text, sparkle icons, NEW pills, glow/shimmer, confetti, macOS traffic-light dots on cards.
- One motion language everywhere, taken from `copyprompt-video/MOTION.md`: ease `cubic-bezier(0.22, 1, 0.36, 1)`, entrances 0.6–0.9s, 0.08s stagger, no bounce, no glow, no gradient on text.
- A signature moment on the home page: a real prompt card whose `{placeholders}` highlight in indigo and whose Copy button turns into "✓ Copied" (MOTION.md "Done right").
- Purposeful interaction details: reveal-once on scroll, 2px hover lift with brighter hairline, copy-button morph, card-to-prompt-page transition (View Transitions), smooth command palette open, sticky copy bar on the prompt page, click a `{blank}` to fill it.
- `prefers-reduced-motion` turns all of it off.

## Non-goals
- No change to words, prompts, URLs, SEO metadata, structured data, ad placement or what is indexable (AdSense review is due 30 Dec – 6 Jan).
- Admin pages untouched.
- No new heavy animation library (no GSAP/three.js); CSS + View Transitions + a little React.

## Anti-goals (a failure even if it works)
- Looks like any other dark "AI SaaS" template.
- Motion that slows reading or delays content (LCP, CLS regress).
- Anything inventing numbers or claims.

## Constraints
- Identity kept: ground `#040507`, surface `#0A0C10`, ink `#F1F2F4`, accent `#6283FF` as the only accent, Geist / Geist Mono; logo gradient only on the logo.
- Cards: 1px hairline `rgba(255,255,255,.08)`, 16–20px radius, soft shadow `0 30px 80px rgba(0,0,0,.5)` used sparingly.
- Light theme stays and gets the same treatment (my call: the owner did not answer; removing effects applies to both themes).
- Next.js 16 App Router + Tailwind v4 as today.

## Approaches
1. **Subtract, then add a small precise motion system (chosen).** Strip the template effects, set tokens, rebuild hero, cards, prompt page and header on the existing components. Lowest risk to SEO/ads, biggest change in feel.
2. Full new visual world (new type, layout, palette). Rejected: throws away the brand the video and logo use, and too risky a week before the AdSense review.
3. Keep the look and add a motion library on top. Rejected: more motion on the AI-template look makes it more "AI", not less.

## Scope
Home, browse/search, category/tag/model listings, prompt page, guides, header, footer, command palette, global tokens.

## Left to the builder
Exact spacing scale, which existing keyframes to delete vs. keep (skeleton shimmer for loading may stay if subtle), component-level details, as long as the constraints above hold.

## Process
Branch `design/world-class-ui`, Vercel preview link, screenshots at 390 / 1280 / 1600px checked against MOTION.md, before/after shown to the owner. Merge only on the owner's OK.
