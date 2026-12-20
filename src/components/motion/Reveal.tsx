"use client";

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";

type Variant = "up" | "left" | "right" | "scale" | "fade" | "draw";

const hidden: Record<Variant, string> = {
  up: "opacity-0 translate-y-8",
  left: "opacity-0 -translate-x-8",
  right: "opacity-0 translate-x-8",
  scale: "opacity-0 scale-95",
  fade: "opacity-0",
  draw: "scale-x-0 origin-left",
};

/**
 * Fades an element in as it scrolls into view. The server renders it fully visible, so nothing is hidden
 * without JavaScript, and people who prefer reduced motion never see the effect.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  variant = "up",
  as: Tag = "div",
  style,
}: {
  children: ReactNode;
  className?: string;
  /** Milliseconds to wait before the animation starts: use index * 70 to stagger a list. */
  delay?: number;
  variant?: Variant;
  as?: ElementType;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<"ssr" | "hidden" | "shown">("ssr");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // stay visible
    // Already on screen when the page loads: leave it alone so there is no flash.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;

    setState("hidden");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown");
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const motion =
    state === "ssr"
      ? ""
      : state === "hidden"
        ? `${hidden[variant]} transition-none`
        : "opacity-100 translate-x-0 translate-y-0 scale-100 transition-[opacity,transform] duration-700 ease-out will-change-transform";

  return (
    <Tag
      ref={ref}
      className={`${className} ${motion}`}
      style={state === "shown" && delay ? { ...style, transitionDelay: `${delay}ms` } : style}
    >
      {children}
    </Tag>
  );
}
