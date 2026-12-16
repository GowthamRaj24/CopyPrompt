"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { ADSENSE_CLIENT, isAdFreePath } from "@/lib/adsense";

/**
 * Loads Google's standard AdSense tag right after hydration, for every
 * visitor and every browser.
 *
 * It used to wait for an interaction and to skip automated browsers to
 * protect Lighthouse scores. That meant a reviewer's browser could see a
 * page without the tag, so don't reintroduce user-agent checks here.
 *
 * Auto ads are switched on and off in the AdSense dashboard; the tag alone
 * is enough. Pages listed in `isAdFreePath` never request it on first load.
 */
export function AdSenseLoader() {
  const pathname = usePathname();
  if (!ADSENSE_CLIENT || isAdFreePath(pathname)) return null;

  return (
    <Script
      id="adsense-loader"
      strategy="afterInteractive"
      async
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
    />
  );
}
