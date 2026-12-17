"use client";

import { useState } from "react";
import { SmartImage } from "@/components/ui/SmartImage";

/**
 * YouTube "lite embed": a thumbnail and a play button. The real player
 * (youtube-nocookie, ~1 MB of script per video) is only inserted when the
 * visitor presses play, so the page loads no third-party code up front.
 */
export function VideoFacade({ id, title, playLabel }: { id: string; title: string; playLabel: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`${playLabel}: ${title}`}
      className="group absolute inset-0 flex items-center justify-center"
    >
      <SmartImage
        src={`https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`}
        alt=""
        fill
        sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 80vw"
        className="object-cover transition-transform duration-500 ease-out-quart group-hover:scale-[1.04] motion-reduce:transform-none"
      />
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
      <span
        aria-hidden="true"
        className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-ink shadow-float transition-transform duration-300 group-hover:scale-110"
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" className="ml-1">
          <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
        </svg>
      </span>
    </button>
  );
}
