// Client-safe (no "server-only") — same reasoning as configListHelpers.ts:
// split out so a client component can resolve a role's label/capabilities
// from a list already fetched server-side, without pulling the Supabase
// admin client into the client bundle.
export type RoleOption = {
  code: string;
  label: string;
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

// Returned for a role code that no longer exists (renamed/deleted after a
// profile was already assigned it, or a not-yet-migrated deployment) —
// fails closed (every capability false) rather than throwing or silently
// granting access.
const NONE: Omit<RoleOption, "code" | "label"> = {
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

export function resolveRole(
  code: string | null | undefined,
  roles: RoleOption[],
): RoleOption {
  const found = code ? roles.find((r) => r.code === code) : undefined;
  return found ?? { code: code ?? "", label: code ?? "(chưa gán)", ...NONE };
}

export function resolveRoleLabel(
  code: string | null | undefined,
  roles: RoleOption[],
): string | null {
  if (!code) return null;
  return roles.find((r) => r.code === code)?.label ?? code;
}

/**
 * Everything the signed-in person may do, resolved once per request from the
 * roles list. `canContent` is the "can open Tin tức/Tuyển dụng/Sản phẩm"
 * gate (draft OR publish) that several pages used to re-derive by hand;
 * `canPublish`/`canDelete` keep the names permissions.ts already uses.
 */
export type Capabilities = RoleOption & {
  canContent: boolean;
  canPublish: boolean;
  canDelete: boolean;
};

export function computeCapabilities(
  code: string | null | undefined,
  roles: RoleOption[],
): Capabilities {
  const role = resolveRole(code, roles);
  return {
    ...role,
    canContent: role.canDraftContent || role.canManageContent,
    canPublish: role.canManageContent,
    canDelete: role.canManageContent,
  };
}

/**
 * Reads the roles table through `fetcher` and falls back to `fallback` when
 * it fails. Kept free of Next/Supabase imports so the rule "a failed read is
 * never cached, it falls back for this request only" can be unit-tested: the
 * cached fetcher throws on error (unstable_cache does not store a thrown
 * call), and only this wrapper turns the error into the fallback list.
 */
export async function loadRolesWithFallback(
  fetcher: () => Promise<RoleOption[]>,
  fallback: RoleOption[],
): Promise<RoleOption[]> {
  try {
    const roles = await fetcher();
    return roles.length > 0 ? roles : fallback;
  } catch {
    return fallback;
  }
}
