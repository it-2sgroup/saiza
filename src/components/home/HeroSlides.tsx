"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { SmartImage } from "@/components/ui/SmartImage";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";

const ROTATE_MS = 6000;
// The first photo is the only one in the initial HTML. The rest are mounted a
// moment later, so they never compete with the first one (or the headline)
// for bandwidth while the page is loading.
const MOUNT_REST_AFTER_MS = 2500;

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(callback: () => void) {
  const mql = window.matchMedia(reducedMotionQuery);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

type Labels = { region: string; slide: string; pause: string; play: string };

export function HeroSlides({ slides, labels }: { slides: { src: string; alt: string }[]; labels: Labels }) {
  const [active, setActive] = useState(0);
  const [restMounted, setRestMounted] = useState(false);
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
  // Auto-rotation is off for visitors who asked for reduced motion, unless
  // they press play themselves.
  const playing = slides.length > 1 && (userPlaying ?? !reducedMotion);

  useEffect(() => {
    if (slides.length < 2) return;
    const id = window.setTimeout(() => setRestMounted(true), MOUNT_REST_AFTER_MS);
    return () => window.clearTimeout(id);
  }, [slides.length]);

  useEffect(() => {
    if (!playing || !restMounted) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") setActive((i) => (i + 1) % slides.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [playing, restMounted, slides.length]);

  const goTo = (index: number) => {
    setRestMounted(true);
    setActive(index);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={labels.region}
      className="relative"
    >
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-panel bg-sunken shadow-lift sm:aspect-[16/10]"
        aria-live={playing ? "off" : "polite"}
      >
        {slides.map((slide, i) => {
          if (i > 0 && !restMounted) return null;
          const isActive = i === active;
          return (
            <div
              key={slide.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${slides.length}`}
              aria-hidden={!isActive}
              className={cx(
                "absolute inset-0 transition-opacity duration-1000 ease-out-quart",
                isActive ? "opacity-100" : "opacity-0",
              )}
            >
              <SmartImage
                src={slide.src}
                alt={slide.alt}
                fill
                sizes="(min-width: 1280px) 660px, (min-width: 1024px) 52vw, 100vw"
                {...(i === 0 ? { preload: true, fetchPriority: "high" as const, loading: "eager" as const } : {})}
                className="parallax-soft object-cover"
              />
            </div>
          );
        })}
      </div>

      {slides.length > 1 && (
        <div className="mt-4 flex items-center gap-1">
          <button
            type="button"
            onClick={() => setUserPlaying(!playing)}
            aria-label={playing ? labels.pause : labels.play}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:bg-sunken"
          >
            <Icon name={playing ? "pause" : "play"} size={16} strokeWidth={2.4} />
          </button>
          <ul className="flex items-center">
            {slides.map((slide, i) => (
              <li key={slide.src}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`${labels.slide} ${i + 1}`}
                  aria-current={i === active ? "true" : undefined}
                  className="group flex h-11 w-9 items-center justify-center"
                >
                  <span
                    className={cx(
                      "block h-1.5 rounded-full transition-all duration-300",
                      i === active ? "w-7 bg-ink" : "w-1.5 bg-ink/25 group-hover:bg-ink/50",
                    )}
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
