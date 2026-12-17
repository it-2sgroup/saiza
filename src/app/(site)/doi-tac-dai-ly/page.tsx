import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { SmartImage } from "@/components/ui/SmartImage";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/shared/PageHeader";
import { getI18n } from "@/lib/i18n/server";
import { getPartnersCtaImage } from "@/lib/content/site-images";
import { getSiteConfig } from "@/lib/content/site-config";
import { pageMetadata } from "@/lib/content/seo";
import { phoneToTelHref } from "@/lib/phone";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return pageMetadata({ title: t.partnersPage.title, description: t.partnersPage.subtitle, path: "/doi-tac-dai-ly" });
}

export default async function PartnersPage() {
  const [{ t }, ctaImage, config] = await Promise.all([getI18n(), getPartnersCtaImage(), getSiteConfig()]);
  const p = t.partnersPage;

  return (
    <>
      <PageHeader
        eyebrow={p.eyebrow}
        title={p.title}
        subtitle={p.subtitle}
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.partners }]}
      >
        <div className="flex flex-wrap gap-3 pt-2">
          <LinkButton href="/lien-he" size="lg">
            {p.ctaButton}
            <Icon name="arrowRight" size={18} />
          </LinkButton>
          <LinkButton href={phoneToTelHref(config.phone)} variant="outline" size="lg">
            <Icon name="phone" size={18} />
            {config.phone}
          </LinkButton>
        </div>
      </PageHeader>

      <Container className="pb-section">
        <ol className="reveal-stagger grid gap-5 md:grid-cols-3">
          {p.steps.map((step) => (
            <Card as="li" key={step.number} className="relative flex flex-col gap-3 overflow-hidden p-7">
              <span aria-hidden="true" className="font-display text-[4rem] leading-none font-semibold text-wash">
                {step.number}
              </span>
              <h2 className="text-lg font-semibold text-ink">{step.title}</h2>
              <p className="text-small text-ink-2">{step.desc}</p>
            </Card>
          ))}
        </ol>
      </Container>

      <section aria-labelledby="partners-cta" className="pb-section">
        <Container>
          <div className="reveal grid overflow-hidden rounded-panel bg-ink text-white lg:grid-cols-2">
            <div className="flex flex-col justify-center gap-5 p-8 sm:p-12 lg:p-14">
              <h2 id="partners-cta" className="font-display text-h2 font-semibold text-balance">
                {p.ctaTitle}
              </h2>
              <p className="text-lead text-white/78">{p.ctaSubtitle}</p>
              <LinkButton href="/lien-he" variant="light" size="lg" className="self-start">
                {p.ctaButton}
                <Icon name="arrowRight" size={18} />
              </LinkButton>
            </div>
            <div className="relative min-h-[16rem]">
              <SmartImage src={ctaImage} alt={p.title} fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
