"use client";

import {
  BookOpenIcon,
  LayoutGridIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Center pill nav in the header.
 *
 * The plain entries share one set of pill styles; the last —
 * "Generate" — is intentionally upgraded with a gradient background +
 * sparkle accent + "New" pill so it reads as the headline feature
 * whichever page is open.
 */

type BrowseLink = {
  href: string;
  label: string;
  icon: typeof LayoutGridIcon;
};

const BROWSE_LINKS: ReadonlyArray<BrowseLink> = [
  { href: "/search", label: "Browse", icon: LayoutGridIcon },
  { href: "/guides", label: "Guides", icon: BookOpenIcon },
];

export function HeaderNav() {
  const pathname = usePathname();

  const onSearch =
    pathname === "/search" || pathname.startsWith("/search/");
  const onGenerate =
    pathname === "/generate" || pathname.startsWith("/generate/");

  const item = (active: boolean) =>
    `press relative inline-flex items-center rounded-lg px-3 py-1.5 text-[13.5px] font-medium transition-colors duration-200 ${
      active
        ? "bg-accent text-foreground"
        : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <nav aria-label="Primary" className="inline-flex items-center gap-0.5">
      {BROWSE_LINKS.map(({ href, label }) => {
        const active =
          href === "/search" ? onSearch : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={item(active)}
            aria-current={active ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
      <Link
        href="/generate"
        aria-current={onGenerate ? "page" : undefined}
        className={item(onGenerate)}
      >
        Generate
      </Link>
    </nav>
  );
}
