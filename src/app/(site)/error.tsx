"use client";

import { useEffect } from "react";
import { Container } from "@/components/ui/Container";
import { ActionButton, LinkButton } from "@/components/ui/Button";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  const { t } = useLanguage();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="flex flex-col items-start gap-6 py-section">
      <h1 className="max-w-2xl font-display text-h1 font-semibold text-balance text-ink">{t.errorPage.title}</h1>
      <p className="max-w-xl text-lead text-ink-2">{t.errorPage.body}</p>
      <div className="flex flex-wrap gap-3">
        <ActionButton size="lg" onClick={() => retry()}>
          {t.errorPage.retry}
        </ActionButton>
        <LinkButton href="/" variant="outline" size="lg">
          {t.notFoundPage.home}
        </LinkButton>
      </div>
    </Container>
  );
}
