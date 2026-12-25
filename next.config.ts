import type { NextConfig } from "next";

const PRODUCTION_HOST = "mycopyprompt.in";

/**
 * Baseline security headers on every response.
 *
 * Deliberately NOT a full script-src CSP yet: AdSense, Funding Choices
 * (consent), Turnstile, Supabase and Vercel telemetry need a broad allow
 * list that should be rolled out in Report-Only mode first. `frame-ancestors`
 * only controls who may embed *this* site, so it never affects ad iframes.
 */
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
];

const nextConfig: NextConfig = {
  // Don't advertise the framework/version to scanners.
  poweredByHeader: false,
  // Strip console.* calls (except errors / warnings) from production
  // bundles — saves a few KB and removes the parser cost of every
  // console statement, helping TBT on lower-end devices.
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
  experimental: {
    // Tree-shake imports from these packages so we only ship the
    // icons / utilities we actually use, not the whole barrel file.
    optimizePackageImports: ["lucide-react", "sonner"],
  },
  async redirects() {
    // Only redirect the old Vercel hostname. Do NOT redirect www here —
    // Vercel → Domains should handle www ↔ apex in one place, or you get
    // ERR_TOO_MANY_REDIRECTS when both layers fight each other.
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "copy-prompt.vercel.app" }],
        destination: `https://${PRODUCTION_HOST}/:path*`,
        permanent: true,
      },
      // Duplicate prompts merged into a stronger page (AdSense content
      // clean-up, Dec 2026). The old rows are status='hidden', not deleted.
      { source: "/prompt/email-that-gets-replies", destination: "/prompt/cold-email-outbound-b2b", permanent: true },
      { source: "/prompt/startup-idea-validation-harsh", destination: "/prompt/validate-project-idea", permanent: true },
      { source: "/prompt/code-review-senior-engineer", destination: "/prompt/code-review-best-practices", permanent: true },
      // Retired prompts whose job a published prompt still does (Dec 2026).
      { source: "/prompt/resume-rewrite-stars", destination: "/prompt/cv-resume-ats-keyword-optimize", permanent: true },
      { source: "/prompt/interview-answer-frame", destination: "/prompt/interview-storytelling-star-prep", permanent: true },
      { source: "/prompt/promotion-case-writeup", destination: "/prompt/ask-for-promotion-with-data", permanent: true },
      { source: "/prompt/weekly-review-prompt", destination: "/prompt/weekly-review-deep-template", permanent: true },
      { source: "/prompt/side-hustle-validation", destination: "/prompt/validate-project-idea", permanent: true },
      // Image guides retired with the image prompts they described (Dec 2026).
      { source: "/guides/image-vs-text-prompts", destination: "/guides", permanent: true },
      { source: "/guides/midjourney-prompt-structure", destination: "/guides", permanent: true },
      { source: "/guides/flux-image-prompting", destination: "/guides", permanent: true },
    ];
  },
  async headers() {
    // Static, content-addressable / rarely-changing assets ship with a
    // 1-year `immutable` cache so repeat visits skip the network entirely.
    // Lighthouse's "Use efficient cache lifetimes" audit flagged 17 KiB
    // of savings before this — almost all of it from the icons, favicon,
    // and PWA manifest assets falling into the default short cache.
    const ONE_YEAR = "public, max-age=31536000, immutable";
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
      {
        // ads.txt — served fresh for ad-network crawlers. Short cache
        // ensures Google AdSense re-reads it quickly when changed, while
        // s-w-r keeps the CDN warm for concurrent bot hits.
        source: "/ads.txt",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
          { key: "Content-Type", value: "text/plain; charset=utf-8" },
        ],
      },
      {
        // Hashed app icons + apple-touch icon — content rarely changes,
        // and when it does we ship a new filename. Safe to cache forever.
        source: "/:file(favicon\\.ico|apple-icon\\.png|icon-32\\.png|icon-192\\.png|icon-512\\.png|logo_transparent\\.png)",
        headers: [{ key: "Cache-Control", value: ONE_YEAR }],
      },
      {
        // PWA manifest icons + brand assets in /icons/
        source: "/icons/:path*",
        headers: [{ key: "Cache-Control", value: ONE_YEAR }],
      },
      {
        // Fonts in /public — Geist is also served from /_next/static
        // (Next handles those automatically) but any sideload here gets
        // the same treatment.
        source: "/:path*.(woff2|woff|ttf|otf)",
        headers: [{ key: "Cache-Control", value: ONE_YEAR }],
      },
      {
        // LLM index files change occasionally but reads from AI engines
        // are infrequent — daily cache + a week of stale-while-revalidate
        // keeps the CDN hot without making updates wait.
        source: "/llms:variant(|-full).txt",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      // Supabase Storage — primary image host (free tier, CDN-backed).
      // Pattern matches any Supabase project (`<ref>.supabase.co`).
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "*.supabase.in" },
      // Cloudflare R2 buckets (optional, if you migrate later)
      { protocol: "https", hostname: "*.r2.dev" },
      { protocol: "https", hostname: "*.r2.cloudflarestorage.com" },
      // Cloudflare Images variants (optional)
      { protocol: "https", hostname: "imagedelivery.net" },
    ],
  },
};

export default nextConfig;
