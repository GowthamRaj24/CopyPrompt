import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

/**
 * Hero secondary path: write your own prompt with the generator.
 * A quiet text link — the search above is the primary action.
 */
export function HeroGenerateCta() {
  return (
    <Link
      href="/generate"
      className="group inline-flex items-center gap-1 font-medium text-foreground underline decoration-foreground/25 underline-offset-[5px] transition-colors duration-200 hover:decoration-primary"
    >
      Generate your own with AI
      <ArrowRightIcon
        aria-hidden
        className="size-3.5 transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-0.5"
        strokeWidth={2}
      />
    </Link>
  );
}
