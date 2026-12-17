"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { NAV_ITEMS } from "@/lib/nav";
import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { SaizaLogo } from "@/components/ui/SaizaLogo";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";
import { phoneToTelHref } from "@/lib/phone";
import type { Locale } from "@/lib/i18n/types";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Header({ logoSrc, phone, shopUrl }: { logoSrc?: string; phone: string; shopUrl: string }) {
  const { t, locale, setLocale, pending } = useLanguage();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // While the menu is open: the page behind is inert (no focus, no screen
  // reader access), scrolling is locked, Escape closes and focus returns to
  // the toggle.
  useEffect(() => {
    if (!open) return;
    const behind = [document.getElementById("main"), document.getElementById("site-footer")];
    behind.forEach((el) => el?.setAttribute("inert", ""));
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      behind.forEach((el) => el?.removeAttribute("inert"));
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <header className="site-header sticky top-0 z-50 bg-paper/90 backdrop-blur-md supports-[backdrop-filter]:bg-paper/75">
          <Container className="flex h-16 items-center gap-3 lg:h-20">
            <Link
              href="/"
              className="-ml-1 flex min-h-11 shrink-0 items-center rounded-lg px-1"
              aria-label={`SAIZA — ${t.nav.home}`}
            >
              <SaizaLogo className="h-7 lg:h-8" src={logoSrc} eager />
            </Link>

            <nav aria-label="Menu chính" className="ml-auto hidden xl:block">
              <ul className="flex items-center gap-1">
                {NAV_ITEMS.filter((item) => item.key !== "home").map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <li key={item.key}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cx(
                          "relative flex min-h-11 items-center rounded-full px-3 text-small font-medium transition-colors duration-200",
                          active ? "text-ink" : "text-ink-2 hover:bg-sunken hover:text-ink",
                        )}
                      >
                        {t.nav[item.key]}
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-3 bottom-1.5 h-0.5 rounded-full bg-accent"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="ml-auto flex items-center gap-2 xl:ml-4">
              <LanguageToggle
                className="hidden sm:flex"
                locale={locale}
                setLocale={setLocale}
                pending={pending}
                label={t.common.language}
              />
              <LinkButton href={shopUrl} external size="sm" className="px-4">
                <Icon name="bag" size={18} />
                {t.nav.shopNow}
              </LinkButton>
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls={panelId}
                aria-label={open ? t.common.menuClose : t.common.menuOpen}
                className="-mr-1.5 flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-sunken xl:hidden"
              >
                <Icon name={open ? "close" : "menu"} size={22} />
              </button>
            </div>
          </Container>
        </header>

        {/* Outside <header>: its backdrop-filter would become the containing
            block of this fixed panel and squash it to the header's height. */}
        <AnimatePresence>
          {open && (
            <m.div
              ref={panelRef}
              id={panelId}
              role="dialog"
              aria-modal="true"
              aria-label={t.common.menuOpen}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
              className="fixed inset-x-0 top-16 bottom-0 z-[45] overflow-y-auto border-t border-line bg-paper lg:top-20 xl:hidden"
            >
              <Container className="flex min-h-full flex-col gap-8 py-6">
                <nav aria-label="Menu chính">
                  <ul className="flex flex-col">
                    {NAV_ITEMS.map((item, i) => {
                      const active = isActive(pathname, item.href);
                      return (
                        <m.li
                          key={item.key}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.03 * i, duration: 0.25 }}
                          className="border-b border-line"
                        >
                          <Link
                            href={item.href}
                            onClick={() => setOpen(false)}
                            aria-current={active ? "page" : undefined}
                            className={cx(
                              "flex min-h-14 items-center justify-between gap-4 py-2 font-display text-[1.375rem] font-semibold",
                              active ? "text-accent" : "text-ink",
                            )}
                          >
                            {t.nav[item.key]}
                            <Icon name="arrowRight" size={20} className="text-ink-2" />
                          </Link>
                        </m.li>
                      );
                    })}
                  </ul>
                </nav>
                <div className="mt-auto flex flex-col gap-4">
                  <LanguageToggle
                    className="self-start"
                    locale={locale}
                    setLocale={setLocale}
                    pending={pending}
                    label={t.common.language}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <LinkButton href="/lien-he" variant="outline" onClick={() => setOpen(false)}>
                      {t.nav.cta}
                    </LinkButton>
                    <LinkButton href={phoneToTelHref(phone)} variant="dark">
                      <Icon name="phone" size={18} />
                      {phone}
                    </LinkButton>
                  </div>
                </div>
              </Container>
            </m.div>
          )}
        </AnimatePresence>
      </LazyMotion>
    </MotionConfig>
  );
}

function LanguageToggle({
  locale,
  setLocale,
  pending,
  label,
  className,
}: {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  pending: boolean;
  label: string;
  className?: string;
}) {
  const options: { value: Locale; short: string; name: string }[] = [
    { value: "vi", short: "VI", name: "Tiếng Việt" },
    { value: "en", short: "EN", name: "English" },
  ];
  return (
    <div
      role="group"
      aria-label={label}
      aria-busy={pending || undefined}
      className={cx(
        "flex items-center rounded-full border border-line-strong p-0.5",
        pending && "opacity-60",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === locale;
        return (
          <button
            key={option.value}
            type="button"
            lang={option.value}
            onClick={() => setLocale(option.value)}
            aria-pressed={active}
            aria-label={option.name}
            className={cx(
              "flex h-10 min-w-11 items-center justify-center rounded-full px-2.5 text-xs font-bold tracking-wide transition-colors",
              active ? "bg-ink text-white" : "text-ink-2 hover:text-ink",
            )}
          >
            {option.short}
          </button>
        );
      })}
    </div>
  );
}
