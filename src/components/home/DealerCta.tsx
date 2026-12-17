import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SmartImage } from "@/components/ui/SmartImage";
import { phoneToTelHref } from "@/lib/phone";
import type { Dictionary } from "@/lib/i18n/types";

export function DealerCta({ t, image, phone }: { t: Dictionary; image: string; phone: string }) {
  const copy = t.home.dealer;
  return (
    <section aria-labelledby="dealer-title" className="py-section">
      <Container>
        <div className="reveal grid overflow-hidden rounded-panel bg-ink text-white lg:grid-cols-2">
          <div className="flex flex-col gap-6 p-8 sm:p-12 lg:p-14">
            <span className="text-eyebrow font-semibold text-white/75 uppercase">{copy.eyebrow}</span>
            <h2 id="dealer-title" className="font-display text-h2 font-semibold text-balance">
              {copy.title}
            </h2>
            <p className="text-lead text-white/78">{copy.subtitle}</p>
            <ul className="flex flex-col gap-3">
              {copy.points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-body text-white/90">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/12 text-accent-2">
                    <Icon name="check" size={14} strokeWidth={2.6} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-2 flex flex-wrap gap-3">
              <LinkButton href="/doi-tac-dai-ly" variant="light" size="lg">
                {copy.ctaPrimary}
                <Icon name="arrowRight" size={18} />
              </LinkButton>
              <LinkButton href={phoneToTelHref(phone)} variant="outlineLight" size="lg">
                <Icon name="phone" size={18} />
                {copy.ctaSecondary}
              </LinkButton>
            </div>
          </div>
          <div className="relative min-h-[16rem] lg:min-h-full">
            <SmartImage
              src={image}
              alt={t.partnersPage.title}
              fill
              sizes="(min-width: 1024px) 640px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
