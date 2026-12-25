"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * Marks its wrapper data-inview="true" the first time it scrolls into
 * view. Children with the `.iv` class (and an optional --i index) then
 * rise in on the house ease. Server HTML renders visible (no attribute)
 * so content never depends on JS.
 */
export function InView({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "false" | "true">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9) return; // already on screen: leave as is
    setState("false");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState("true");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={className}
      data-inview={state === "idle" ? undefined : state}
    >
      {children}
    </Tag>
  );
}
