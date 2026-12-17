import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/shared/PageHeader";
import { getSortedCampaigns, toPublicCampaign, formatVnd, type CampaignStatus, type PublicCampaign } from "@/lib/content/campaigns";
import { getI18n } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/content/seo";
import type { Dictionary } from "@/lib/i18n/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return pageMetadata({ title: t.activitiesPage.title, description: t.activitiesPage.subtitle, path: "/hoat-dong" });
}

/** Mệnh giá của giải cao nhất — thay cho tổng giá trị giải thưởng, vốn đã bỏ
 *  khỏi phần hiển thị (xem ghi chú ở Campaign.totalPrizeValue). */
function topPrizeAmount(c: PublicCampaign): number {
  return c.prizes.find((p) => p.tone === "top")?.amount ?? 0;
}

function StatusBadge({ status, t }: { status: CampaignStatus; t: Dictionary }) {
  if (status === "running") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1 text-[12px] font-semibold text-emerald-300">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </span>
        {t.activitiesPage.statusRunning}
      </span>
    );
  }
  return (
    <span className="rounded-full border border-white/25 px-3 py-1 text-[12px] font-semibold text-white/75">
      {status === "upcoming" ? t.activitiesPage.statusUpcoming : t.activitiesPage.statusEnded}
    </span>
  );
}

export default async function ActivitiesPage() {
  const { t, locale } = await getI18n();
  const campaigns = getSortedCampaigns().map(toPublicCampaign);
  const a = t.activitiesPage;

  return (
    <>
      <PageHeader
        eyebrow={a.eyebrow}
        title={a.title}
        subtitle={a.subtitle}
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.activities }]}
      />
      <Container className="pb-section">
        {campaigns.length === 0 ? (
          <p className="rounded-card bg-sunken p-8 text-ink-2">{a.empty}</p>
        ) : (
          <ul className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {campaigns.map((c) => (
              <li key={c.slug} className="reveal">
                <Link
                  href={`/hoat-dong/${c.slug}`}
                  className="focus-on-dark group relative flex h-full flex-col justify-between gap-8 overflow-hidden rounded-panel bg-ink p-7 text-white transition-[transform,box-shadow] duration-300 ease-out-quart hover:-translate-y-1 hover:shadow-lift sm:p-9 motion-reduce:hover:translate-y-0"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-20 h-80 w-80 rounded-full bg-accent-2/25 blur-[100px]"
                  />
                  <div className="relative flex flex-col gap-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <StatusBadge status={c.status} t={t} />
                      <span className="text-eyebrow font-semibold text-white/70 uppercase">{c.eyebrow[locale]}</span>
                    </div>
                    <h2 className="max-w-md font-display text-h2 font-semibold text-balance">{c.name[locale]}</h2>
                    <p className="max-w-md text-body text-white/75">{c.summary[locale]}</p>
                  </div>
                  <div className="relative flex flex-wrap items-end justify-between gap-5 border-t border-white/15 pt-6">
                    <div className="flex flex-col gap-1">
                      <span className="text-eyebrow font-medium text-white/70 uppercase">{a.topPrizeLabel}</span>
                      <span className="font-display text-[1.75rem] leading-none font-semibold">{formatVnd(topPrizeAmount(c))}đ</span>
                    </div>
                    <span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-small font-semibold text-ink transition-colors group-hover:bg-wash">
                      {a.viewDetails}
                      <Icon name="arrowRight" size={16} />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
