import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BeforeAfterSlider } from "@/components/shared/BeforeAfterSlider";
import { cx } from "@/components/ui/cx";
import type { BeforeAfterPair } from "@/lib/content/site-images";
import type { Dictionary } from "@/lib/i18n/types";

/**
 * Renders only when staff have uploaded at least one COMPLETE pair (admin →
 * Hình ảnh → "Trang chủ — Trước & Sau"). There are no default photos: a
 * comparison is shown only when it is real.
 */
export function BeforeAfterSection({ t, pairs }: { t: Dictionary; pairs: BeforeAfterPair[] }) {
  if (pairs.length === 0) return null;
  const copy = t.home.beforeAfter;
  const single = pairs.length === 1;
  return (
    <section aria-labelledby="before-after-title" className="bg-sunken py-section">
      <Container>
        <SectionHeading
          id="before-after-title"
          eyebrow={copy.eyebrow}
          title={copy.title}
          subtitle={copy.subtitle}
          className="reveal mb-10"
        />
        <div className={cx("grid gap-8", single ? "mx-auto max-w-4xl" : "md:grid-cols-2")}>
          {pairs.map((pair, i) => (
            <div key={pair.id} className="reveal">
              <BeforeAfterSlider
                before={pair.before}
                after={pair.after}
                beforeLabel={copy.before}
                afterLabel={copy.after}
                sliderLabel={`${copy.sliderLabel} (${i + 1}/${pairs.length})`}
                caption={`${copy.title} — ${i + 1}/${pairs.length}`}
                sizes={single ? "(min-width: 1024px) 896px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
              />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
