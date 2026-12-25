"use client";

import { ArrowRightIcon, Loader2Icon, SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";

interface SearchBoxProps {
  autoFocus?: boolean;
  placeholder?: string;
  defaultValue?: string;
  size?: "hero" | "lg" | "md";
}

/**
 * Premium search box. Submits → /search?q=...
 *
 * Sizes:
 *   - hero: 56-60px tall, indigo focus ring, submit button on right
 *   - lg:   48-52px tall, secondary placements
 *   - md:   40px, compact in nav/sidebar
 *
 * Single focus indicator: border becomes primary + soft halo shadow.
 * No double-ring artifacts from global :focus-visible (inputs are opted out
 * in globals.css).
 */
export function SearchBox({
  autoFocus,
  placeholder,
  defaultValue,
  size = "lg",
}: SearchBoxProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(defaultValue ?? "");
  const [focused, setFocused] = useState(false);
  // `useTransition` keeps `isPending` true from the moment we navigate
  // until the destination route fully renders + hydrates. That window
  // is exactly when we want the loader visible.
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!autoFocus) return;
    const t = setTimeout(() => {
      requestAnimationFrame(() => {
        inputRef.current?.focus({ preventScroll: true });
      });
    }, 280);
    return () => clearTimeout(t);
  }, [autoFocus]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || isPending) return;
    startTransition(() => {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    });
  }

  const isHero = size === "hero";

  const heightClass = isHero
    ? "h-13 sm:h-14 md:h-[60px]"
    : size === "lg"
      ? "h-12 md:h-13"
      : "h-10";

  const inputTextClass = isHero
    ? "text-[15px] md:text-base"
    : size === "lg"
      ? "text-[14px] md:text-[15px]"
      : "text-[13px]";

  const iconSize = isHero ? "size-[17px]" : "size-4";

  const formClassName = `group relative z-[1] flex w-full items-center overflow-hidden rounded-2xl border bg-card transition-[border-color,box-shadow] duration-200 ease-[var(--ease-out)] ${heightClass} ${
    isHero
      ? focused
        ? "border-primary/60 shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_14%,transparent)]"
        : "border-border shadow-pop hover:border-foreground/20"
      : focused
        ? "border-primary/60 shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_14%,transparent)]"
        : "border-border/60 hover:border-border"
  }`;

  const form = (
    <form
      onSubmit={handleSubmit}
      aria-busy={isPending}
      className={formClassName}
    >
      {/* Leading icon — spinner during pending, search otherwise */}
      <span
        aria-hidden
        className={`pointer-events-none absolute left-4 transition-colors duration-150 ${
          isPending
            ? "text-primary"
            : focused
              ? "text-primary"
              : "text-muted-foreground"
        }`}
      >
        {isPending ? (
          <Loader2Icon
            className={`${iconSize} animate-spin`}
            strokeWidth={2}
          />
        ) : (
          <SearchIcon className={iconSize} strokeWidth={1.8} />
        )}
      </span>

      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder ?? "Search prompts…"}
        autoComplete="off"
        spellCheck={false}
        aria-label="Search prompts"
        disabled={isPending}
        className={`h-full w-full appearance-none border-0 bg-transparent font-medium tracking-[-0.01em] outline-none ring-0 placeholder:font-normal placeholder:text-muted-foreground/50 focus:outline-none focus:ring-0 disabled:cursor-wait disabled:opacity-70 ${
          isHero
            ? "pr-14 pl-11 md:pr-16 md:pl-[52px]"
            : "pr-3 pl-11"
        } ${inputTextClass}`}
      />

      {/* Trailing submit button — hero only */}
      {isHero && (
        <button
          type="submit"
          aria-label={isPending ? "Searching" : "Search"}
          disabled={!query.trim() || isPending}
          className={`press absolute right-2 grid place-items-center rounded-xl bg-primary text-primary-foreground transition-colors duration-150 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-30 disabled:shadow-none ${
            isHero ? "size-9 md:size-10" : "size-8"
          }`}
        >
          {isPending ? (
            <Loader2Icon
              className={`${isHero ? "size-4 md:size-[17px]" : "size-4"} animate-spin`}
              strokeWidth={2.2}
            />
          ) : (
            <ArrowRightIcon
              className={isHero ? "size-4 md:size-[17px]" : "size-4"}
              strokeWidth={2.2}
            />
          )}
        </button>
      )}

      {/* Trailing kbd hint — non-hero, when empty */}
      {!isHero && !isPending && query.length === 0 && (
        <kbd className="kbd absolute right-3 hidden sm:inline-flex">
          ⌘K
        </kbd>
      )}

      {/* Trailing kbd hint — non-hero, when typing */}
      {!isHero && !isPending && query.length > 0 && (
        <kbd className="kbd absolute right-3 hidden sm:inline-flex">
          ↵
        </kbd>
      )}

      {/* Slim top progress bar — slides while the route is pending */}
      {isPending && (
        <span
          aria-hidden
          className="search-progress-bar pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden"
        >
          <span className="search-progress-bar-thumb block h-full bg-gradient-to-r from-transparent via-primary to-transparent" />
        </span>
      )}
    </form>
  );

  if (!isHero) return form;

  return (
    <div className="relative w-full">
      {form}
    </div>
  );
}
