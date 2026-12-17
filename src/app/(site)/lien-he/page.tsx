import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/shared/PageHeader";
import { OfficeLocations } from "@/components/shared/OfficeLocations";
import { getI18n } from "@/lib/i18n/server";
import { getOfficesConfig, getSiteConfig } from "@/lib/content/site-config";
import { pageMetadata } from "@/lib/content/seo";
import { phoneToTelHref } from "@/lib/phone";
import { ContactForm } from "./ContactForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return pageMetadata({ title: t.contactPage.title, description: t.contactPage.subtitle, path: "/lien-he" });
}

export default async function ContactPage() {
  const [{ t }, config, offices] = await Promise.all([getI18n(), getSiteConfig(), getOfficesConfig()]);
  const c = t.contactPage;

  return (
    <>
      <PageHeader
        eyebrow={c.eyebrow}
        title={c.title}
        subtitle={c.subtitle}
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.contact }]}
      />
      <Container className="grid gap-10 pb-section lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <address className="flex flex-col gap-4 not-italic">
          <a
            href={phoneToTelHref(config.phone)}
            className="group flex items-center gap-4 rounded-card border border-line bg-card p-5 transition-shadow hover:shadow-soft"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-white">
              <Icon name="phone" size={20} />
            </span>
            <span className="flex flex-col">
              <span className="text-eyebrow font-semibold text-ink-2 uppercase">{c.hotlineLabel}</span>
              <span className="font-display text-h3 font-semibold text-ink group-hover:text-accent">{config.phone}</span>
            </span>
          </a>
          <a
            href={`mailto:${config.email}`}
            className="group flex items-center gap-4 rounded-card border border-line bg-card p-5 transition-shadow hover:shadow-soft"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-wash text-accent">
              <Icon name="mail" size={20} />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-eyebrow font-semibold text-ink-2 uppercase">{c.emailLabel}</span>
              <span className="font-semibold break-all text-ink group-hover:text-accent">{config.email}</span>
            </span>
          </a>
          {[
            [c.office1Label, config.office1Address],
            [c.office2Label, config.office2Address],
          ].map(([label, address]) => (
            <div key={label} className="flex items-start gap-4 rounded-card bg-sunken p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-card text-accent">
                <Icon name="pin" size={20} />
              </span>
              <span className="flex flex-col">
                <span className="text-eyebrow font-semibold text-ink-2 uppercase">{label}</span>
                <span className="text-body text-ink">{address}</span>
              </span>
            </div>
          ))}
        </address>

        <ContactForm
          labels={{
            title: c.formTitle,
            subtitle: c.formSubtitle,
            name: c.placeholders.name,
            phone: c.placeholders.phone,
            email: c.placeholders.email,
            region: c.placeholders.region,
            message: c.placeholders.message,
            submit: c.submit,
            sending: c.sending,
            sent: c.sent,
            phoneOrEmailHint: c.phoneOrEmailHint,
            phoneOrEmailError: c.phoneOrEmailError,
            requiredMark: c.requiredMark,
          }}
        />
      </Container>

      <section aria-labelledby="offices-title" className="border-t border-line bg-sunken py-section">
        <Container>
          <h2 id="offices-title" className="mb-6 font-display text-h2 font-semibold text-ink">
            {t.home.offices.title}
          </h2>
          <OfficeLocations
            mapLabel={c.mapLabel}
            offices={offices.map((o) => ({ ...o, label: t.offices[o.id] }))}
          />
        </Container>
      </section>
    </>
  );
}
