import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import "./admin.css";

// One family for the whole admin area (it used to load Inter + IBM Plex Sans
// + IBM Plex Mono — three font downloads for one dashboard). The vietnamese
// subset is what makes ă, ơ, ư and the tone marks render in Inter itself
// instead of falling back to a system font mid-word. Monospace text (shop
// IDs, file-name previews) uses the system mono stack via `font-mono`.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Quản trị | SAIZA",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${inter.variable} h-full antialiased`}>
      <body className="admin-theme h-full bg-paper text-ink">{children}</body>
    </html>
  );
}
