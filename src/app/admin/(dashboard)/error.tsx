"use client"; // Error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";
import { Btn, btnClasses } from "./controls";

/**
 * Shown inside the admin layout (the sidebar stays usable) when a page fails
 * to load — usually a dropped connection or a slow database. Plain words, one
 * obvious way to try again, and a code to send to IT if it keeps happening.
 */
export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error ? String((error as Error & { digest?: string }).digest ?? "") : "";

  return (
    <div role="alert" className="mx-auto mt-10 flex max-w-[480px] flex-col items-center gap-4 rounded-xl border border-line bg-card px-6 py-12 text-center">
      <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 9v4M12 17h.01" />
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
        </svg>
      </span>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-lg font-semibold text-ink">Không tải được trang này</h1>
        <p className="text-sm text-ink-2">
          Có thể mạng vừa bị gián đoạn hoặc máy chủ đang bận. Dữ liệu của bạn không bị mất — hãy thử tải lại.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Btn variant="primary" onClick={() => retry()}>
          Thử lại
        </Btn>
        <Link href="/admin" className={btnClasses("secondary")}>
          Về trang tổng quan
        </Link>
      </div>
      {digest && <p className="text-xs text-ink-2/80">Nếu lỗi lặp lại, gửi mã này cho bộ phận IT: {digest}</p>}
    </div>
  );
}
