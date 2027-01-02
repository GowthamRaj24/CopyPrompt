import { HeartIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { CommandTrigger } from "./CommandTrigger";
import { HeaderNav } from "./HeaderNav";
import { LogoLink } from "./Logo";
import { MobileNav } from "./MobileNav";
import { HeaderAccount } from "./HeaderAccount";
import { ThemeToggle } from "./ThemeToggle";

/**
 * Sticky top header — glass surface, pill nav, grouped actions.
 *
 * Deliberately does NOT read the session on the server: this component
 * lives in the root layout, and any cookie read here makes every route
 * dynamic (no CDN caching). The signed-in parts (`HeaderAccount`,
 * `MobileNav`) resolve the user client-side via `CurrentUserProvider`.
 */
export function Header() {
  return (
    <header className="sticky top-0 z-50">

      <div className="border-b border-border bg-background/95 md:bg-background/80 md:backdrop-blur-xl md:supports-[backdrop-filter]:bg-background/70">
        <div className="container relative mx-auto flex h-[60px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 lg:gap-8">
          <LogoLink size="md" variant="header" className="shrink-0" />

          <div className="hidden lg:block 2xl:absolute 2xl:left-1/2 2xl:-translate-x-1/2">
            <Suspense fallback={<HeaderNavFallback />}>
              <HeaderNav />
            </Suspense>
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            <div className="flex items-center gap-0.5">
              <CommandTrigger />
              <ThemeToggle className="size-9 rounded-lg border-0 bg-transparent hover:bg-muted/80" />
              <Link
                href="/favorites"
                aria-label="Favorites"
                className="press grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground"
              >
                <HeartIcon className="size-[15px]" strokeWidth={1.8} />
              </Link>
            </div>

            <span aria-hidden className="mx-0.5 h-6 w-px bg-border/50" />

            <Button
              variant="ghost"
              size="sm"
              asChild
              className="press hidden h-9 gap-1.5 rounded-lg px-3 xl:inline-flex text-[13px] font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            >
              <Link href="/submit">
                <PlusIcon className="size-3.5" strokeWidth={2.2} />
                Submit
              </Link>
            </Button>

            <HeaderAccount />
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <CommandTrigger mobile />
            <ThemeToggle className="size-9 rounded-lg" />
            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  );
}

function HeaderNavFallback() {
  return (
    <div
      aria-hidden
      className="h-9 w-[220px] animate-pulse rounded-xl border border-border/40 bg-muted/20"
    />
  );
}
