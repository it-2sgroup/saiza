import "server-only";
import { cache } from "react";
import { revalidateTag, unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  loadRolesWithFallback,
  resolveRole,
  resolveRoleLabel,
  type RoleOption,
} from "./roleCapabilities";

export type { RoleOption };
export { resolveRole, resolveRoleLabel };

// Fallback used only if the table is unreachable (migration not applied
// yet) — same defensive pattern as configLists.ts, so a not-yet-migrated
// deployment keeps behaving exactly like the old hardcoded 3-role model.
const FALLBACK: RoleOption[] = [
  {
    code: "admin",
    label: "Quản trị",
    isSuperAdmin: true,
    canManageContent: true,
    canDraftContent: true,
    canAccessLark: true,
    canManageLarkOrgWide: true,
    canViewLarkStats: true,
    canViewInbox: true,
    canManageStaff: true,
    canViewSalesAnalytics: true,
  },
  {
    code: "editor",
    label: "Biên tập viên",
    isSuperAdmin: false,
    canManageContent: true,
    canDraftContent: true,
    canAccessLark: true,
    canManageLarkOrgWide: false,
    canViewLarkStats: false,
    canViewInbox: true,
    canManageStaff: false,
    canViewSalesAnalytics: false,
  },
  {
    code: "contributor",
    label: "Cộng tác viên",
    isSuperAdmin: false,
    canManageContent: false,
    canDraftContent: true,
    canAccessLark: true,
    canManageLarkOrgWide: false,
    canViewLarkStats: false,
    canViewInbox: false,
    canManageStaff: false,
    canViewSalesAnalytics: false,
  },
];

type RoleRow = {
  code: string;
  label: string;
  is_super_admin: boolean;
  can_manage_content: boolean;
  can_draft_content: boolean;
  can_access_lark: boolean;
  can_manage_lark_org_wide: boolean;
  can_view_lark_stats: boolean;
  can_view_inbox: boolean;
  can_manage_staff: boolean;
  can_view_sales_analytics: boolean;
};

function fromRow(r: RoleRow): RoleOption {
  return {
    code: r.code,
    label: r.label,
    isSuperAdmin: r.is_super_admin,
    canManageContent: r.can_manage_content,
    canDraftContent: r.can_draft_content,
    canAccessLark: r.can_access_lark,
    canManageLarkOrgWide: r.can_manage_lark_org_wide,
    canViewLarkStats: r.can_view_lark_stats,
    canViewInbox: r.can_view_inbox,
    canManageStaff: r.can_manage_staff,
    canViewSalesAnalytics: r.can_view_sales_analytics,
  };
}

/** Cache tag for the roles table; invalidated by every role mutation below. */
export const ROLES_CACHE_TAG = "admin:roles";

// Throws instead of returning FALLBACK: unstable_cache never stores a call
// that threw, so a transient Supabase error is not frozen into the cache for
// the next five minutes — loadRolesWithFallback turns it into FALLBACK for
// this request only.
async function fetchRolesOrThrow(): Promise<RoleOption[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("roles")
    .select(
      "code, label, is_super_admin, can_manage_content, can_draft_content, can_access_lark, can_manage_lark_org_wide, can_view_lark_stats, can_view_inbox, can_manage_staff, can_view_sales_analytics",
    )
    .order("sort_order");
  if (error) throw error;
  if (!data || data.length === 0) throw new Error("roles table is empty");
  return (data as RoleRow[]).map(fromRow);
}

// Shared across requests: every admin click used to re-read this table up to
// ~8 times (layout + page + each canX() call). Roles change only through the
// three mutations below, which invalidate the tag; the 5-minute revalidate is
// a safety net for edits made directly in the database.
const getRolesAcrossRequests = unstable_cache(
  fetchRolesOrThrow,
  ["admin-roles-v1"],
  { tags: [ROLES_CACHE_TAG], revalidate: 300 },
);

/** Every role and its capabilities — the single read behind every permission check and the Nhân sự/Danh mục role dropdowns. Deduplicated per request (React cache) and cached across requests (unstable_cache, tag "admin:roles"). */
export const getRoles = cache(
  (): Promise<RoleOption[]> =>
    loadRolesWithFallback(getRolesAcrossRequests, FALLBACK),
);

// expire: 0 — a revoked capability must stop working on the very next
// request, never be served stale while a background refresh runs.
function invalidateRolesCache(): void {
  revalidateTag(ROLES_CACHE_TAG, { expire: 0 });
}

export type RoleMutationState = { error: string | null; success?: boolean };

export type RoleCapabilitiesInput = {
  isSuperAdmin: boolean;
  canManageContent: boolean;
  canDraftContent: boolean;
  canAccessLark: boolean;
  canManageLarkOrgWide: boolean;
  canViewLarkStats: boolean;
  canViewInbox: boolean;
  canManageStaff: boolean;
  canViewSalesAnalytics: boolean;
};

function toRow(caps: RoleCapabilitiesInput) {
  return {
    is_super_admin: caps.isSuperAdmin,
    can_manage_content: caps.canManageContent,
    can_draft_content: caps.canDraftContent,
    can_access_lark: caps.canAccessLark,
    can_manage_lark_org_wide: caps.canManageLarkOrgWide,
    can_view_lark_stats: caps.canViewLarkStats,
    can_view_inbox: caps.canViewInbox,
    can_manage_staff: caps.canManageStaff,
    can_view_sales_analytics: caps.canViewSalesAnalytics,
  };
}

async function nextSortOrder(
  admin: ReturnType<typeof createAdminClient>,
): Promise<number> {
  const { data } = await admin
    .from("roles")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data?.sort_order ?? -1) + 1;
}

export async function addRole(
  code: string,
  label: string,
  caps: RoleCapabilitiesInput,
): Promise<RoleMutationState> {
  const admin = createAdminClient();
  const sortOrder = await nextSortOrder(admin);
  const { error } = await admin
    .from("roles")
    .insert({ code, label, sort_order: sortOrder, ...toRow(caps) });
  if (error) {
    if (error.code === "23505") return { error: "Mã vai trò này đã tồn tại." };
    return { error: "Không thêm được. Vui lòng thử lại." };
  }
  invalidateRolesCache();
  return { error: null, success: true };
}

export async function updateRole(
  code: string,
  label: string,
  caps: RoleCapabilitiesInput,
): Promise<RoleMutationState> {
  const admin = createAdminClient();
  const { error } = await admin
    .from("roles")
    .update({ label, ...toRow(caps) })
    .eq("code", code);
  if (error) return { error: "Không lưu được. Vui lòng thử lại." };
  invalidateRolesCache();
  return { error: null, success: true };
}

// The FK from profiles.role → roles.code (no cascade) makes Postgres reject
// this outright if anyone still has the role — surfaced here as a friendly
// message instead of a raw constraint-violation error.
export async function removeRole(code: string): Promise<RoleMutationState> {
  const admin = createAdminClient();
  const { error } = await admin.from("roles").delete().eq("code", code);
  if (error) {
    if (error.code === "23503")
      return {
        error:
          "Còn nhân viên đang dùng vai trò này — đổi vai trò của họ trước.",
      };
    return { error: "Không xoá được. Vui lòng thử lại." };
  }
  invalidateRolesCache();
  return { error: null, success: true };
}
