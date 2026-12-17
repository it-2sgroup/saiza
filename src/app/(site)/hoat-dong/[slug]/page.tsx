import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CAMPAIGNS, getCampaignBySlug, toPublicCampaign } from "@/lib/content/campaigns";
import { getI18n } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/content/seo";
import { CampaignDetailContent } from "./CampaignDetailContent";

// The short QR path /the-le redirects here (next.config.ts) — keep the slug.
export function generateStaticParams() {
  return CAMPAIGNS.map((c) => ({ slug: c.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [{ t, locale }, campaign] = await Promise.all([getI18n(), Promise.resolve(getCampaignBySlug(slug))]);
  if (!campaign) return { title: t.nav.activities };
  return pageMetadata({
    title: campaign.name[locale],
    description: campaign.summary[locale],
    path: `/hoat-dong/${campaign.slug}`,
  });
}

export default async function CampaignPage({ params }: Props) {
  const { slug } = await params;
  const campaign = getCampaignBySlug(slug);
  if (!campaign) notFound();
  const { t, locale } = await getI18n();

  return <CampaignDetailContent campaign={toPublicCampaign(campaign)} t={t} locale={locale} />;
}
