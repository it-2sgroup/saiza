"use client";

import { useEffect, useRef } from "react";
import { formatStat } from "@/lib/data/realStats";
import type { Locale } from "@/lib/i18n/types";

const DURATION_MS = 1600;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * The final number is in the server HTML (crawlers, no-JS and reduced-motion
 * visitors see it as-is). When the figure is still below the fold and motion
 * is allowed, it is reset to 0 and counts up the first time it scrolls into
 * view. Writes go straight to the text node: no re-render per frame.
 */
export function CountUp({
  value,
  decimals,
  grouped,
  locale,
}: {
  value: number;
  decimals: number;
  grouped: boolean;
  locale: Locale;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < window.innerHeight) return;

    const render = (v: number) => {
      node.textContent = formatStat(v, decimals, grouped, locale);
    };
    render(0);
    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION_MS);
          render(value * easeOutCubic(t));
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      render(value);
    };
  }, [value, decimals, grouped, locale]);

  return (
    <span ref={ref} className="tabular-nums">
      {formatStat(value, decimals, grouped, locale)}
    </span>
  );
}
