import { describe, it, expect, vi } from "vitest";
import { computeCapabilities, loadRolesWithFallback, type RoleOption } from "./roleCapabilities";
import { buildAdminNav, buildQuickActions, foldVietnamese, openSections } from "./adminNav";

const base: Omit<RoleOption, "code" | "label"> = {
  isSuperAdmin: false,
  canManageContent: false,
  canDraftContent: false,
  canAccessLark: false,
  canManageLarkOrgWide: false,
  canViewLarkStats: false,
  canViewInbox: false,
  canManageStaff: false,
  canViewSalesAnalytics: false,
};

const ROLES: RoleOption[] = [
  { ...base, code: "admin", label: "Quản trị", isSuperAdmin: true, canManageContent: true, canDraftContent: true, canAccessLark: true, canViewInbox: true, canManageStaff: true, canViewSalesAnalytics: true },
  { ...base, code: "editor", label: "Biên tập viên", canManageContent: true, canDraftContent: true, canViewInbox: true },
  { ...base, code: "contributor", label: "Cộng tác viên", canDraftContent: true, canAccessLark: true },
];

describe("computeCapabilities", () => {
  it("derives canContent from draft OR manage, and publish/delete from manage", () => {
    expect(computeCapabilities("contributor", ROLES)).toMatchObject({ canContent: true, canPublish: false, canDelete: false });
    expect(computeCapabilities("editor", ROLES)).toMatchObject({ canContent: true, canPublish: true, canDelete: true });
  });

  it("fails closed for an unknown or missing role", () => {
    for (const code of ["ghost", null, undefined]) {
      const caps = computeCapabilities(code, ROLES);
      expect(caps.canContent || caps.canPublish || caps.isSuperAdmin || caps.canManageStaff).toBe(false);
    }
  });
});

describe("loadRolesWithFallback", () => {
  const FALLBACK = [ROLES[0]];

  it("returns what the fetcher read", async () => {
    await expect(loadRolesWithFallback(async () => ROLES, FALLBACK)).resolves.toBe(ROLES);
  });

  it("falls back on an error or an empty table, calling the fetcher every time (errors are not cached)", async () => {
    const failing = vi.fn(async (): Promise<RoleOption[]> => {
      throw new Error("network");
    });
    await expect(loadRolesWithFallback(failing, FALLBACK)).resolves.toBe(FALLBACK);
    await expect(loadRolesWithFallback(failing, FALLBACK)).resolves.toBe(FALLBACK);
    expect(failing).toHaveBeenCalledTimes(2);
    await expect(loadRolesWithFallback(async () => [], FALLBACK)).resolves.toBe(FALLBACK);
  });
});

describe("admin navigation", () => {
  it("lists every section for everyone but locks the ones a role cannot open", () => {
    const contributorNav = buildAdminNav(computeCapabilities("contributor", ROLES));
    const adminNav = buildAdminNav(computeCapabilities("admin", ROLES));
    const all = (nav: typeof adminNav) => nav.flatMap((g) => g.items);
    expect(all(contributorNav).map((i) => i.href)).toEqual(all(adminNav).map((i) => i.href));

    const locked = all(contributorNav).filter((i) => i.locked).map((i) => i.href);
    expect(locked).toContain("/admin/hinh-anh"); // publish-level page
    expect(locked).toContain("/admin/nhan-su");
    expect(locked).not.toContain("/admin/tin-tuc"); // drafts allowed
    expect(locked).not.toContain("/admin/lark");
  });

  it("only offers open sections and allowed actions in the command palette", () => {
    const caps = computeCapabilities("contributor", ROLES);
    expect(openSections(caps).every((s) => !s.locked)).toBe(true);
    expect(openSections(caps).map((s) => s.href)).not.toContain("/admin/nhan-su");
    expect(buildQuickActions(caps).map((a) => a.href)).toEqual(["/admin/tin-tuc/moi", "/admin/tuyen-dung/moi"]);
    expect(buildQuickActions(computeCapabilities("editor", ROLES)).map((a) => a.href)).toContain("/admin/san-pham/moi");
  });

  it("folds Vietnamese so searches work without accents", () => {
    expect(foldVietnamese("Tuyển dụng")).toBe("tuyen dung");
    expect(foldVietnamese("ĐƠN HÀNG")).toBe("don hang");
  });
});
