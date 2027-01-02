import { ArrowRightIcon, WandSparklesIcon } from "lucide-react";
import Link from "next/link";

/**
 * Hero secondary path: write your own prompt with the generator.
 * A pill whose edge carries a slowly turning spectrum line; the colour
 * lives in the border and the icon chip, never on the text (MOTION.md §6).
 */
export function HeroGenerateCta() {
  return (
    <Link
      href="/generate"
      className="gen-cta group press relative inline-flex items-center gap-2 rounded-full bg-card py-1.5 pr-3.5 pl-1.5 text-[13px] font-medium text-foreground"
    >
      <span aria-hidden className="gen-cta-ring">
        <span className="beam-spin" />
      </span>
      <span
        aria-hidden
        className="grid size-6 place-items-center rounded-full bg-[conic-gradient(from_200deg,#6283FF,#A78BFA,#F472B6,#FBBF24,#34D399,#6283FF)] text-white"
      >
        <WandSparklesIcon className="size-3.5" strokeWidth={2.2} />
      </span>
      Generate your own with AI
      <ArrowRightIcon
        aria-hidden
        className="size-3.5 text-muted-foreground transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:text-foreground"
        strokeWidth={2}
      />
    </Link>
  );
}
