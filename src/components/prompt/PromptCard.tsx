import { ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { SaveToCollectionButton } from "@/components/collections/SaveToCollectionButton";
import { formatCount } from "@/lib/format";
import { splitPlaceholders } from "@/lib/placeholders";
import { HeartButton } from "./HeartButton";
import { PromptCardCopyButton } from "./PromptCardCopyButton";

export interface PromptCardData {
  id: string;
  slug: string;
  title: string;
  modelName: string;
  /** Optional — when provided, the copy toast offers a deep-link to that AI tool. */
  modelSlug?: string;
  modelType: "image" | "text";
  promptText: string;
  expectedOutcome: string | null;
  copyCount: number;
  upvotes: number;
  primaryImage: {
    cdnUrl: string;
    width: number;
    height: number;
    alt: string | null;
  } | null;
}

interface PromptCardProps {
  prompt: PromptCardData;
  /** Optional issue index for numbering */
  index?: number;
  /** Disable Next.js image optimization for picsum placeholders */
  unoptimizedImage?: boolean;
  /** Server-fetched initial favorite state */
  initialFavorited?: boolean;
  /**
   * Mark this card's image as LCP-eligible. The first 3-4 cards of the
   * homepage's leading carousel should set `priority` so the browser
   * preloads the image with `fetchpriority="high"` instead of lazy-loading.
   */
  priority?: boolean;
  /**
   * Morph this card's title into the prompt page heading on navigation.
   * Must be off when the same prompt can appear twice on one page
   * (e.g. several home rails), since transition names must be unique.
   */
  morph?: boolean;
}

const TRENDING_THRESHOLD = 1000;

/** Below this, a counter tells the reader nothing, so it isn't shown. */
const MIN_COPIES_TO_SHOW = 10;

/**
 * PromptCard — the single most important component in the app.
 *
 * Architecture:
 *   - Full-card link wraps everything
 *   - Two distinct visual modes: ImageCard and CodeCard
 *   - Premium hover: lift + border glow + shine sweep + inner glow
 *   - Floating action bar with heart + copy — stops propagation
 *   - Trending badge for popular prompts
 *   - Model badge with colored dot indicator
 *   - Copy count as social proof
 */
export function PromptCard({
  prompt,
  index,
  unoptimizedImage,
  initialFavorited,
  priority = false,
  morph = true,
}: PromptCardProps) {
  const isImage = prompt.modelType === "image";
  const isTrending = prompt.copyCount >= TRENDING_THRESHOLD;

  return (
    <Link
      href={`/prompt/${prompt.slug}`}
      className="group/card relative block h-full rounded-[18px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="lift-surface spotlight flex h-full flex-col overflow-hidden rounded-[18px] border border-border bg-card">

      {/* ── Visual region ── */}
      {/* Image prompts without a real sample image fall back to the
          prompt-text preview rather than an empty placeholder box. */}
      {isImage && prompt.primaryImage ? (
        <ImageVisual
          prompt={prompt}
          unoptimized={unoptimizedImage}
          priority={priority}
        />
      ) : (
        <CodeVisual prompt={prompt} />
      )}

      {/* ── Content region ── */}
      <div className="relative z-[2] flex flex-1 flex-col px-4 pt-3.5 pb-4">
        {/* Model + trending row */}
        <div className="mb-2 flex items-center gap-2">
          <ModelBadge name={prompt.modelName} />
          {isTrending && (
            <span className="text-[11px] font-medium text-primary">Popular</span>
          )}
        </div>

        {/* Title */}
        {morph ? (
          <ViewTransition name={`prompt-title-${prompt.slug}`} share="morph" default="none">
            <h3 className="line-clamp-2 text-[14.5px] font-semibold leading-[1.35] tracking-[-0.015em] text-foreground">
              {prompt.title}
            </h3>
          </ViewTransition>
        ) : (
          <h3 className="line-clamp-2 text-[14.5px] font-semibold leading-[1.35] tracking-[-0.015em] text-foreground">
            {prompt.title}
          </h3>
        )}

        {/* Excerpt — image cards show prompt text, text cards already preview above */}
        {isImage && prompt.primaryImage && prompt.promptText && (
          <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground/80">
            {prompt.promptText}
          </p>
        )}

        {/* Flexible spacer */}
        <div className="min-h-3 flex-1" />

        {/* ── Footer ── */}
        <div className="flex items-center gap-3 border-t border-border pt-3">
          {/* Copy count */}
          {prompt.copyCount >= MIN_COPIES_TO_SHOW && (
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="font-medium tabular-nums text-foreground/80">
                {formatCount(prompt.copyCount)}
              </span>
              copies
            </div>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* Actions — stop propagation at the button level */}
          <div className="flex items-center gap-0.5 opacity-70 transition-opacity duration-200 group-hover/card:opacity-100">
            <HeartButton
              promptId={prompt.id}
              initialFavorited={initialFavorited}
              className="press grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
            />
            <SaveToCollectionButton promptId={prompt.id} variant="icon" />
            <PromptCardCopyButton
              promptId={prompt.id}
              promptText={prompt.promptText}
              modelSlug={prompt.modelSlug}
            />
          </div>
        </div>
      </div>

      </div>
    </Link>
  );
}

/* ═══════════════════════════════════════════════════════════════
   IMAGE VISUAL
   Full-bleed photo with vignette, scale-on-hover, overlay gradient
   ═══════════════════════════════════════════════════════════════ */

/**
 * Picsum placeholder URLs come in `/seed/<seed>/800/800` form, which is
 * far larger than the card displays (~360px wide). Rewrite the trailing
 * `/W/H` to a card-appropriate size so the browser downloads ~6-8x less.
 * Real CDN URLs are passed through untouched.
 */
function rewritePicsumSize(url: string, w: number, h: number): string {
  if (!url.includes("picsum.photos")) return url;
  // Match /<width>/<height> or /<width>/<height>.jpg at the end.
  return url.replace(
    /\/(\d+)\/(\d+)(\.\w+)?(\?.*)?$/,
    `/${w}/${h}$3$4`,
  );
}

function ImageVisual({
  prompt,
  unoptimized,
  priority,
}: {
  prompt: PromptCardData;
  unoptimized?: boolean;
  priority?: boolean;
}) {
  if (!prompt.primaryImage) {
    return (
      <div className="flex aspect-[16/10] w-full items-center justify-center bg-muted/40">
        <ImageIcon aria-hidden className="size-5 text-muted-foreground/40" />
      </div>
    );
  }

  // Card display width steps at 300/320/340/360 px; 16:10 → 224 px tall.
  // Request 540x340 from picsum (~1.5x display for retina) — Lighthouse
  // flagged 720x450 as still oversized for the actual 358x224 render.
  const isPicsum = prompt.primaryImage.cdnUrl.includes("picsum.photos");
  const src = isPicsum
    ? rewritePicsumSize(prompt.primaryImage.cdnUrl, 540, 340)
    : prompt.primaryImage.cdnUrl;

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
      <Image
        src={src}
        alt={prompt.primaryImage.alt ?? prompt.title}
        width={isPicsum ? 540 : prompt.primaryImage.width}
        height={isPicsum ? 340 : prompt.primaryImage.height}
        unoptimized={unoptimized}
        priority={priority}
        sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, (max-width: 1280px) 33vw, 360px"
        className="h-full w-full object-cover transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:scale-[1.03]"
      />

      {/* Cinematic vignette overlay */}
      <div className="card-image-overlay" aria-hidden />

      {/* Type badge — bottom-left of image region */}
      <span className="pointer-events-none absolute bottom-2.5 left-3 z-[3] inline-flex items-center rounded-md bg-black/60 px-2 py-[3px] text-[10.5px] font-medium text-white/90">
        Image
      </span>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TEXT PREVIEW
   The first lines of the prompt, set in mono because it is literally
   text you will paste. {blanks} are tinted so the card says at a glance
   what you'll need to fill in.
   ═══════════════════════════════════════════════════════════════ */

function CodeVisual({ prompt }: { prompt: PromptCardData }) {
  const lines = prompt.promptText.split("\n").slice(0, 7);

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-background/60">
      <div className="px-4 pt-3.5">
        {lines.map((line, i) => (
          <span
            key={i}
            className="block truncate font-mono text-[11px] leading-[1.8] text-foreground/65"
          >
            {line
              ? splitPlaceholders(line).map((seg, j) =>
                  seg.ph ? (
                    <span key={j} className="ph">
                      {seg.text}
                    </span>
                  ) : (
                    <span key={j}>{seg.text}</span>
                  ),
                )
              : "\u00A0"}
          </span>
        ))}
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-card to-transparent"
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MODEL LABEL
   ═══════════════════════════════════════════════════════════════ */

function ModelBadge({ name }: { name: string }) {
  return (
    <span className="max-w-[160px] truncate text-[11.5px] text-muted-foreground">
      {name}
    </span>
  );
}
