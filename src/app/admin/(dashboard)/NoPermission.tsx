import Link from "next/link";
import { btnClasses } from "./controls";

/** One consistent "you can't open this" screen instead of a bare sentence. */
export function NoPermission({ what = "trang này" }: { what?: string }) {
  return (
    <div className="mx-auto mt-10 flex max-w-[460px] flex-col items-center gap-3 rounded-xl border border-line bg-card px-6 py-12 text-center">
      <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full bg-wash text-accent">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      </span>
      <h1 className="text-lg font-semibold text-ink">Bạn chưa được cấp quyền</h1>
      <p className="text-sm text-ink-2">
        Tài khoản của bạn chưa có quyền mở {what}. Nếu bạn cần dùng mục này, hãy nhờ quản trị viên cấp thêm quyền ở mục Nhân sự.
      </p>
      <Link href="/admin" className={btnClasses("secondary", "md", "mt-1")}>
        Về trang tổng quan
      </Link>
    </div>
  );
}
