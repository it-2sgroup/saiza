import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/shared/PageHeader";
import { getI18n } from "@/lib/i18n/server";
import { getOpenJobs } from "@/lib/content/posts";
import { pageMetadata } from "@/lib/content/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return pageMetadata({ title: t.careersPage.title, description: t.careersPage.subtitle, path: "/tuyen-dung" });
}

export default async function CareersPage() {
  const [{ t }, jobs] = await Promise.all([getI18n(), getOpenJobs()]);
  const c = t.careersPage;

  return (
    <>
      <PageHeader
        eyebrow={c.eyebrow}
        title={c.title}
        subtitle={c.subtitle}
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.careers }]}
      />
      <Container className="pb-section">
        {jobs.length === 0 ? (
          <p className="rounded-card bg-sunken p-8 text-ink-2">{c.noResults}</p>
        ) : (
          <ul className="reveal-stagger flex flex-col divide-y divide-line overflow-hidden rounded-card border border-line bg-card">
            {jobs.map((job) => {
              const facts = [
                { icon: "briefcase" as const, value: job.department },
                { icon: "pin" as const, value: job.location },
                { icon: "calendar" as const, value: job.employment_type },
              ].filter((f) => f.value);
              return (
                <li key={job.id} className="group relative">
                  <div className="flex flex-col gap-3 p-5 transition-colors group-hover:bg-sunken sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-7">
                    <div className="flex flex-col gap-2.5">
                      <h2 className="text-lg font-semibold text-ink">
                        <Link
                          href={`/tuyen-dung/${job.slug}`}
                          className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-4 focus-visible:after:outline-accent focus-visible:after:outline-solid"
                        >
                          {job.title}
                        </Link>
                      </h2>
                      {facts.length > 0 && (
                        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-small text-ink-2">
                          {facts.map((f) => (
                            <li key={f.icon} className="flex items-center gap-1.5">
                              <Icon name={f.icon} size={15} className="text-accent" />
                              {f.value}
                            </li>
                          ))}
                        </ul>
                      )}
                      {job.salary_note && <p className="text-small font-semibold text-success">{job.salary_note}</p>}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-small font-semibold text-accent">
                      {c.viewDetails}
                      <Icon name="arrowRight" size={16} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </>
  );
}
