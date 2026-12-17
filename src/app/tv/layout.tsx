import type { Metadata } from "next";

// Layout gốc tối thiểu cho /tv — chỉ có ô nhập mã (style inline cho trình
// duyệt TV đời cũ), nên không import CSS nào (kể cả display.css của /display/*).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function TvRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
