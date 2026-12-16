/** Google AdSense publisher client ID (ca-pub-…). */
export const ADSENSE_CLIENT =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "";

/**
 * No ads on auth/admin screens, private/utility screens, or community pages
 * that are still thin: ads need substantial publisher content around them.
 */
const AD_FREE_PREFIXES = [
  "/signin",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/admin",
  "/account",
  "/favorites",
  "/submit",
  "/search",
  "/tag/",
  "/s/",
  "/u/",
  "/contributors",
  "/collections",
  "/contact",
];

export function isAdFreePath(pathname: string): boolean {
  return AD_FREE_PREFIXES.some((p) => pathname.startsWith(p));
}

/** Ad unit slot IDs from the AdSense dashboard. */
export const ADSENSE_SLOTS = {
  /** CopyPrompt Ads — responsive display unit. */
  display: "2458182531",
  /** Autorelaxed / in-feed multiplex unit. */
  multiplex: "7818320424",
} as const;
