"use client";

import { useState } from "react";
import { LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { SmartImage } from "@/components/ui/SmartImage";

type Props = {
  before: string;
  after: string;
  beforeLabel: string;
  afterLabel: string;
  sliderLabel: string;
  /** Short description of the photographed spot, used in the alt texts. */
  caption: string;
  sizes: string;
};

/**
 * Accessible before/after comparison. The control IS a native
 * <input type="range"> stretched over both photos: arrow keys, Home/End,
 * PageUp/PageDown, pointer drag, touch and screen readers all work without
 * custom handlers. The visible handle only mirrors its value.
 */
export function BeforeAfterSlider({ before, after, beforeLabel, afterLabel, sliderLabel, caption, sizes }: Props) {
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <figure className="flex flex-col gap-3">
          <div className="ba-frame relative aspect-[4/3] overflow-hidden rounded-panel bg-sunken select-none">
            <SmartImage src={after} alt={`${afterLabel}: ${caption}`} fill sizes={sizes} className="object-cover" />
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
              <SmartImage src={before} alt={`${beforeLabel}: ${caption}`} fill sizes={sizes} className="object-cover" />
            </div>

            <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-ink/80 px-3 py-1.5 text-eyebrow font-semibold text-white uppercase backdrop-blur-sm">
              {beforeLabel}
            </span>
            <span className="pointer-events-none absolute top-4 right-4 rounded-full bg-accent px-3 py-1.5 text-eyebrow font-semibold text-white uppercase">
              {afterLabel}
            </span>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(22_33_62/0.15)]"
              style={{ left: `${position}%` }}
            >
              <m.span
                animate={{ scale: dragging ? 1.12 : 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-float"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
                </svg>
              </m.span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              onPointerDown={() => setDragging(true)}
              onPointerUp={() => setDragging(false)}
              onPointerCancel={() => setDragging(false)}
              onBlur={() => setDragging(false)}
              aria-label={sliderLabel}
              aria-valuetext={`${beforeLabel} ${position}%, ${afterLabel} ${100 - position}%`}
              className="ba-range absolute inset-0 m-0 h-full w-full"
            />
          </div>
          <figcaption className="text-small text-ink-2">{caption}</figcaption>
        </figure>
      </LazyMotion>
    </MotionConfig>
  );
}
