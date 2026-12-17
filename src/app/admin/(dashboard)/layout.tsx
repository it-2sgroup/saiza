import { getMyCapabilities } from "@/lib/admin/capabilities";
import { buildAdminNav, buildQuickActions, openSections } from "@/lib/admin/adminNav";
import { Sidebar } from "./Sidebar";
import { ToastProvider } from "./ToastProvider";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // One cached lookup for profile + roles + every capability flag. This used
  // to be getCurrentProfile() followed by six separate role-table reads on
  // every single admin click; pages below reuse the same cached result.
  const session = await getMyCapabilities();

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8 text-center">
        <div className="flex max-w-[420px] flex-col gap-3">
          <h1 className="text-xl font-semibold">
            Tài khoản chưa được cấp quyền
          </h1>
          <p className="text-ink-2">
            Bạn đã đăng nhập nhưng chưa có hồ sơ nhân viên trong hệ thống. Liên
            hệ quản trị viên để được cấp quyền truy cập.
          </p>
        </div>
      </div>
    );
  }

  const { profile, roles, caps } = session;

  return (
    <ToastProvider>
      <a href="#admin-main" className="admin-skip-link">
        Bỏ qua thanh điều hướng
      </a>
      <div className="flex h-screen overflow-hidden">
        <Sidebar
          profile={profile}
          groups={buildAdminNav(caps)}
          sections={openSections(caps)}
          actions={buildQuickActions(caps)}
          roles={roles}
        />
        <main id="admin-main" className="admin-main flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1440px] px-6 py-7 lg:px-10">{children}</div>
        </main>
      </div>
    </ToastProvider>
  );
}
