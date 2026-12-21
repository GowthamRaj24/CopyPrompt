"use client";

import { CopyIcon } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * Phones and tablets: once the main "Copy prompt" button scrolls out of
 * view, a slim bar slides up from the bottom with the same action. It
 * clicks the real button, so copy, toast, counter and feedback all stay
 * in one place. Hidden again while the footer is on screen.
 */
export function StickyCopyBar({ title }: { title: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const target = document.getElementById("primary-copy-button");
    const footer = document.querySelector("footer");
    if (!target) return;
    let buttonVisible = true;
    let footerVisible = false;
    const update = () => setShow(!buttonVisible && !footerVisible);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === target) buttonVisible = e.isIntersecting;
        else footerVisible = e.isIntersecting;
      }
      update();
    });
    io.observe(target);
    if (footer) io.observe(footer);
    return () => io.disconnect();
  }, []);

  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl transition-[transform,opacity] duration-[320ms] ease-[var(--ease-out)] lg:hidden ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
      }`}
    >
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground">
          {title}
        </p>
        <button
          type="button"
          tabIndex={show ? 0 : -1}
          onClick={() => document.getElementById("primary-copy-button")?.click()}
          className="press inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-[13px] font-medium text-primary-foreground"
        >
          <CopyIcon aria-hidden className="size-3.5" />
          Copy prompt
        </button>
      </div>
    </div>
  );
}
