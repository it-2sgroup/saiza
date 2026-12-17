import { Container } from "@/components/ui/Container";
import { Icon, type IconName } from "@/components/ui/Icon";
import { realStats, type RealStatId } from "@/lib/data/realStats";
import type { Dictionary, Locale } from "@/lib/i18n/types";
import { CountUp } from "./CountUp";

const ICONS: Record<RealStatId, IconName> = {
  orders: "bag",
  units: "box",
  views: "eye",
  lives: "live",
  creators: "users",
};

export function ProofStrip({ t, locale }: { t: Dictionary; locale: Locale }) {
  const stats = t.home.stats;
  return (
    <section aria-labelledby="proof-title" className="border-y border-line bg-card">
      <Container className="py-14 sm:py-16">
        <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <span className="text-eyebrow font-semibold text-accent uppercase">{stats.eyebrow}</span>
            <h2 id="proof-title" className="font-display text-h3 font-semibold text-ink">
              {stats.title}
            </h2>
          </div>
          <p className="max-w-md text-small text-ink-2">{stats.subtitle}</p>
        </div>

        <dl className="reveal-stagger grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {realStats.map((stat) => (
            <div key={stat.id} className="flex flex-col gap-2 border-l-2 border-wash pl-4">
              <dt className="order-2 flex items-start gap-2 text-small text-ink-2">
                <Icon name={ICONS[stat.id]} size={16} className="mt-0.5 shrink-0 text-accent" />
                {stats[stat.id]}
              </dt>
              <dd className="order-1 font-display text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] leading-none font-semibold tracking-[-0.03em] text-ink">
                <CountUp value={stat.target} decimals={stat.decimals} grouped={stat.grouped} locale={locale} />
                <span className="text-accent">{stat.id === "views" ? ` ${stats.million}` : "+"}</span>
              </dd>
            </div>
          ))}
        </dl>

        <ul className="mt-12 grid grid-cols-1 gap-3 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {t.home.trust.map((item) => (
            <li key={item} className="flex items-start gap-3 text-small text-ink">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-room-home-soft text-success">
                <Icon name="check" size={14} strokeWidth={2.6} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
