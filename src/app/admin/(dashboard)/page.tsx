import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMyCapabilities } from "@/lib/admin/capabilities";
import { resolveRoleLabel } from "@/lib/admin/roles";
import { buildQuickActions } from "@/lib/admin/adminNav";
import { DashboardChartsLazy } from "./DashboardChartsLazy";
import { StatTile } from "./StatTile";
import { btnClasses } from "./controls";

const TREND_DAYS = 14;

function emptyTrend() {
  const days: { date: string; count: number }[] = [];
  for (let i = TREND_DAYS - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({ date: d.toISOString().slice(0, 10), count: 0 });
  }
  return days;
}

function trendCutoffIso(): string {
  return new Date(Date.now() - TREND_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

function greeting(): string {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()));
  if (hour < 11) return "Chào buổi sáng";
  if (hour < 14) return "Chào buổi trưa";
  if (hour < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

export default async function AdminDashboardPage() {
  const session = await getMyCapabilities();
  if (!session) return null;
  const { profile, roles, caps } = session;

  // The Shopee review account has nothing useful on the overview page —
  // send it straight to the page that shows the shop integrations.
  if (profile.role === "shopee_reviewer") redirect("/admin/ket-noi-shop");

  const supabase = await createClient();
  // Counting with head:true asks Postgres for the number only — no rows are
  // sent. Everything is fired at once instead of one after the other.
  const count = async (table: string, column?: string, value?: string) => {
    let q = supabase.from(table).select("id", { count: "exact", head: true });
    if (column && value !== undefined) q = q.eq(column, value);
    const { count: n } = await q;
    return n ?? 0;
  };
  const zero = Promise.resolve(0);
  const trendCutoff = trendCutoffIso();

  const [
    newsDraft,
    newsPublished,
    jobsDraft,
    jobsOpen,
    jobsClosed,
    products,
    contactsNew,
    contactsContacted,
    contactsArchived,
    recentContacts,
    staffCounts,
  ] = await Promise.all([
    caps.canContent ? count("news_posts", "status", "draft") : zero,
    caps.canContent ? count("news_posts", "status", "published") : zero,
    caps.canContent ? count("job_posts", "status", "draft") : zero,
    caps.canContent ? count("job_posts", "status", "open") : zero,
    caps.canContent ? count("job_posts", "status", "closed") : zero,
    caps.canContent ? count("products") : zero,
    caps.canViewInbox ? count("contact_submissions", "status", "new") : zero,
    caps.canViewInbox ? count("contact_submissions", "status", "contacted") : zero,
    caps.canViewInbox ? count("contact_submissions", "status", "archived") : zero,
    // Only the last 14 days, only the date column — for the trend chart.
    caps.canViewInbox
      ? supabase.from("contact_submissions").select("created_at").gte("created_at", trendCutoff).limit(5000).then((r) => r.data ?? [])
      : Promise.resolve([] as { created_at: string }[]),
    caps.canManageStaff ? Promise.all(roles.map((r) => count("profiles", "role", r.code))) : Promise.resolve([] as number[]),
  ]);

  const news = { draft: newsDraft, published: newsPublished };
  const jobs = { draft: jobsDraft, open: jobsOpen, closed: jobsClosed };

  let contacts;
  if (caps.canViewInbox) {
    const trend = emptyTrend();
    for (const row of recentContacts) {
      const day = trend.find((d) => d.date === row.created_at.slice(0, 10));
      if (day) day.count += 1;
    }
    contacts = { new: contactsNew, contacted: contactsContacted, archived: contactsArchived, trend };
  }

  const staff = caps.canManageStaff
    ? roles.map((r, i) => ({ label: resolveRoleLabel(r.code, roles) ?? r.code, count: staffCounts[i] ?? 0 }))
    : undefined;

  const quickActions = buildQuickActions(caps);
  const hasStats = caps.canContent || caps.canViewInbox;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.01em]">
            {greeting()}, {profile.full_name}
          </h1>
          <p className="text-[14.5px] text-ink-2">Việc cần chú ý và số liệu chính của website, cập nhật mỗi lần bạn mở trang.</p>
        </div>
        {quickActions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {quickActions.map((a, i) => (
              <Link key={a.href} href={a.href} className={btnClasses(i === 0 ? "primary" : "secondary")}>
                + {a.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      {caps.canViewInbox && contactsNew > 0 && (
        <Link
          href="/admin/lien-he?status=new"
          className="flex items-center justify-between gap-4 rounded-xl border border-accent/30 bg-wash px-5 py-4 transition-colors hover:border-accent"
        >
          <span className="text-[15px] font-semibold text-accent">
            Có {contactsNew.toLocaleString("vi-VN")} yêu cầu liên hệ mới đang chờ phản hồi
          </span>
          <span className="text-sm font-medium text-accent">Mở hộp thư →</span>
        </Link>
      )}

      {hasStats && (
        <section aria-labelledby="stats-heading" className="flex flex-col gap-3">
          <h2 id="stats-heading" className="text-[13px] font-semibold tracking-[0.04em] text-ink-2">
            Số liệu
          </h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {caps.canViewInbox && (
              <StatTile
                label="Liên hệ chưa xử lý"
                value={contactsNew}
                sub={`${contactsContacted.toLocaleString("vi-VN")} đã liên hệ`}
                href="/admin/lien-he?status=new"
                tone={contactsNew > 0 ? "attention" : "default"}
              />
            )}
            {caps.canContent && (
              <>
                <StatTile
                  label="Bài viết đã xuất bản"
                  value={news.published}
                  sub={`${news.draft.toLocaleString("vi-VN")} bài nháp`}
                  href="/admin/tin-tuc?status=published"
                />
                <StatTile
                  label="Tin tuyển dụng đang mở"
                  value={jobs.open}
                  sub={`${jobs.draft.toLocaleString("vi-VN")} nháp · ${jobs.closed.toLocaleString("vi-VN")} đã đóng`}
                  href="/admin/tuyen-dung?status=open"
                />
                <StatTile label="Sản phẩm trên website" value={products} href="/admin/san-pham" />
              </>
            )}
          </div>
        </section>
      )}

      {hasStats || staff ? (
        <section aria-label="Biểu đồ" className="flex flex-col gap-3">
          <DashboardChartsLazy news={caps.canContent ? news : undefined} jobs={caps.canContent ? jobs : undefined} contacts={contacts} staff={staff} />
        </section>
      ) : (
        <p className="rounded-xl border border-line bg-card p-6 text-sm text-ink-2">
          Dùng thanh bên trái hoặc nhấn <kbd className="admin-kbd">Ctrl K</kbd> để mở các mục bạn được phép dùng.
        </p>
      )}
    </div>
  );
}
