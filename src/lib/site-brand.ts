/**
 * Public site branding — safe to import from client and server components.
 */
export const SITE_BRAND = {
  /** Short slug / PWA name */
  name: "My Copyprompt",
  /** Human-readable name in navbar, footer, auth */
  displayName: "My Copyprompt",
  /** Transparent stacked-card mark (navbar, favicon source) */
  logoSrc: "/logo_transparent.png",
  domain: "mycopyprompt.in",
  contactEmail: "hello@mycopyprompt.in",
  tagline: "The fastest way to find AI prompts",
  defaultTitle: "My Copyprompt",
  titleTemplate: "%s · My Copyprompt",
  ogImageAlt: "My Copyprompt — free AI prompts",
  description:
    "Free, ready-to-copy prompts for ChatGPT and Claude, with notes on how to use each one and examples of the result.",
} as const;

export function getSiteHostname(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL;
  if (!url) return SITE_BRAND.domain;
  try {
    return new URL(url).hostname;
  } catch {
    return SITE_BRAND.domain;
  }
}
