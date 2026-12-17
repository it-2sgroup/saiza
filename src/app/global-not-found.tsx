import type { Metadata } from "next";
import Link from "next/link";
import { Be_Vietnam_Pro, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { vi } from "@/lib/i18n/vi";

// 404 for URLs that match no route at all. The app has several root layouts
// (public site, admin, display, tv), so there is no single layout a normal
// not-found.tsx could compose from — this page brings its own <html>.
const bodyFont = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600"],
  display: "swap",
});
const displayFont = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

export const metadata: Metadata = {
  title: `404 — ${vi.notFoundPage.title} | SAIZA`,
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  const n = vi.notFoundPage;
  return (
    <html lang="vi" className={`${bodyFont.variable} ${displayFont.variable} h-full antialiased`}>
      <body className="site-theme flex min-h-full items-center bg-paper text-ink">
        <main className="mx-auto flex w-full max-w-site flex-col items-start gap-6 px-gutter py-section">
          <Link href="/" className="font-display text-2xl font-bold tracking-tight text-ink">
            SAIZA
          </Link>
          <span className="text-eyebrow font-semibold text-accent uppercase">{n.eyebrow}</span>
          <h1 className="max-w-2xl font-display text-h1 font-semibold text-balance">{n.title}</h1>
          <p className="max-w-xl text-lead text-ink-2">{n.body}</p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex min-h-14 items-center rounded-full bg-accent px-7 font-semibold text-white hover:bg-accent-strong"
            >
              {n.home}
            </Link>
            <Link
              href="/san-pham"
              className="inline-flex min-h-14 items-center rounded-full border border-line-strong px-7 font-semibold text-ink hover:border-ink"
            >
              {n.products}
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
