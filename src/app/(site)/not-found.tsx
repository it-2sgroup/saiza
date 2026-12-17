import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { getI18n } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "404", robots: { index: false } };

export default async function NotFound() {
  const { t } = await getI18n();
  const n = t.notFoundPage;
  return (
    <Container className="flex flex-col items-start gap-6 py-section">
      <span className="text-eyebrow font-semibold text-accent uppercase">{n.eyebrow}</span>
      <h1 className="max-w-2xl font-display text-h1 font-semibold text-balance text-ink">{n.title}</h1>
      <p className="max-w-xl text-lead text-ink-2">{n.body}</p>
      <div className="flex flex-wrap gap-3">
        <LinkButton href="/" size="lg">
          {n.home}
        </LinkButton>
        <LinkButton href="/san-pham" variant="outline" size="lg">
          {n.products}
          <Icon name="arrowRight" size={18} />
        </LinkButton>
      </div>
    </Container>
  );
}
