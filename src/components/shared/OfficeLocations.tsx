"use client";

import { useId, useState } from "react";
import { cx } from "@/components/ui/cx";
import type { OfficeConfig } from "@/lib/content/site-config";

type Office = OfficeConfig & { label: string };

/** Office tabs with one Google Maps embed — only the selected map is loaded, lazily. */
export function OfficeLocations({ offices, mapLabel }: { offices: Office[]; mapLabel: string }) {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const office = offices[active];
  if (!office) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : offices.length - 1)) % offices.length;
    setActive(next);
    document.getElementById(`${baseId}-tab-${next}`)?.focus();
  };

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label={mapLabel} className="flex flex-wrap gap-2" onKeyDown={onKeyDown}>
        {offices.map((o, i) => (
          <button
            key={o.id}
            id={`${baseId}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls={`${baseId}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={cx(
              "min-h-11 rounded-full border px-5 text-small font-semibold transition-colors",
              i === active ? "border-ink bg-ink text-white" : "border-line-strong bg-card text-ink hover:border-ink",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active}`}
        className="flex flex-col gap-3"
      >
        <p className="text-small text-ink-2">{office.address}</p>
        {office.mapSrc && (
          <div className="aspect-[4/3] overflow-hidden rounded-card border border-line bg-sunken sm:aspect-[16/7]">
            <iframe
              key={office.id}
              title={`${mapLabel} — ${office.label}`}
              src={office.mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
          </div>
        )}
      </div>
    </div>
  );
}
