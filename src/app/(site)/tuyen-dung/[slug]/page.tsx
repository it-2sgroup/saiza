import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";
import { Breadcrumbs } from "@/components/shared/PageHeader";
import { JsonLd } from "@/components/shared/JsonLd";
import { getI18n } from "@/lib/i18n/server";
import { getJobBySlug } from "@/lib/content/posts";
import { getSiteConfig } from "@/lib/content/site-config";
import { richTextToPlain } from "@/lib/content/rich-text";
import { SITE_NAME, SITE_URL, absoluteUrl, pageMetadata, summarize } from "@/lib/content/seo";

type Props = { params: Promise<{ slug: string }> };

function linesOf(text: string) {
  return text
    .split("\n")
    .map((line) => line.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [{ t }, job] = await Promise.all([getI18n(), getJobBySlug(slug)]);
  if (!job) return { title: t.careersPage.title };
  return pageMetadata({
    title: job.title,
    description: summarize(job.description ? richTextToPlain(job.description) : t.careersPage.subtitle),
    path: `/tuyen-dung/${job.slug}`,
  });
}

export default async function JobDetailPage({ params }: Props) {
  const { slug } = await params;
  const [{ t }, job, config] = await Promise.all([getI18n(), getJobBySlug(slug), getSiteConfig()]);
  if (!job) notFound();

  const c = t.careersPage;
  const facts = [
    { label: c.departmentLabel, value: job.department },
    { label: c.locationLabel, value: job.location },
    { label: c.employmentTypeLabel, value: job.employment_type },
    { label: c.salaryLabel, value: job.salary_note },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));
  const lists = [
    { id: "requirements", title: c.requirementsLabel, lines: linesOf(job.requirements) },
    { id: "benefits", title: c.benefitsLabel, lines: linesOf(job.benefits) },
  ].filter((l) => l.lines.length > 0);

  return (
    <>
      {/* Only fields the posting actually has — no invented salary range. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "JobPosting",
          title: job.title,
          description: job.description || job.title,
          ...(job.published_at ? { datePosted: job.published_at } : {}),
          ...(job.employment_type ? { employmentType: job.employment_type } : {}),
          hiringOrganization: { "@type": "Organization", name: SITE_NAME, sameAs: SITE_URL },
          ...(job.location
            ? { jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.location, addressCountry: "VN" } } }
            : {}),
          url: absoluteUrl(`/tuyen-dung/${job.slug}`),
        }}
      />
      <Container className="pt-6 pb-section sm:pt-10">
        <Breadcrumbs
          className="mb-8"
          items={[
            { label: t.nav.home, href: "/" },
            { label: t.nav.careers, href: "/tuyen-dung" },
            { label: job.title },
          ]}
        />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
          <div className="flex flex-col gap-10">
            <header className="flex flex-col gap-4">
              <span className="text-eyebrow font-semibold text-accent uppercase">{c.eyebrow}</span>
              <h1 className="font-display text-h1 font-semibold text-balance text-ink">{job.title}</h1>
            </header>

            {job.description && (
              <section aria-labelledby="job-desc">
                <h2 id="job-desc" className="mb-4 font-display text-h3 font-semibold text-ink">
                  {c.descriptionLabel}
                </h2>
                <RichText source={job.description} />
              </section>
            )}

            {lists.map((list) => (
              <section key={list.id} aria-labelledby={`job-${list.id}`}>
                <h2 id={`job-${list.id}`} className="mb-4 font-display text-h3 font-semibold text-ink">
                  {list.title}
                </h2>
                <ul className="flex flex-col gap-2.5">
                  {list.lines.map((line, i) => (
                    <li key={`${i}-${line}`} className="flex items-start gap-3 text-body text-ink-2">
                      <span className="mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-wash text-accent">
                        <Icon name="check" size={12} strokeWidth={3} />
                      </span>
                      {line}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <aside className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
            <div className="flex flex-col gap-5 rounded-card border border-line bg-card p-6">
              {facts.length > 0 && (
                <dl className="flex flex-col gap-3.5">
                  {facts.map((row) => (
                    <div key={row.label} className="flex flex-col gap-0.5">
                      <dt className="text-eyebrow font-semibold text-ink-2 uppercase">{row.label}</dt>
                      <dd className="text-body font-medium text-ink">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <LinkButton href="#apply-form" size="lg" className="w-full">
                {c.applyCta}
                <Icon name="arrowRight" size={18} />
              </LinkButton>
            </div>
          </aside>
        </div>

        {config.applyFormUrl && (
          <section id="apply-form" aria-labelledby="apply-title" className="mt-section scroll-mt-28 border-t border-line pt-12">
            <h2 id="apply-title" className="mb-5 font-display text-h2 font-semibold text-ink">
              {c.applyCta}
            </h2>
            <div className="overflow-hidden rounded-card border border-line bg-card">
              <iframe
                src={config.applyFormUrl}
                title={`${c.applyCta} — ${job.title}`}
                loading="lazy"
                className="h-[900px] w-full"
              />
            </div>
            <a
              href={config.applyFormUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-small text-ink-2 underline underline-offset-4 hover:text-accent"
            >
              {c.applyFormFallback}
              <Icon name="arrowUpRight" size={14} />
            </a>
          </section>
        )}
      </Container>
    </>
  );
}
