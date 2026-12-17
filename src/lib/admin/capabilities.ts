import "server-only";
import { cache } from "react";
import { getCurrentProfile, type Profile } from "@/lib/supabase/profile";
import { getRoles } from "./roles";
import {
  computeCapabilities,
  type Capabilities,
  type RoleOption,
} from "./roleCapabilities";

export type MySession = {
  profile: Profile;
  roles: RoleOption[];
  caps: Capabilities;
};

/**
 * The signed-in staff member, the roles list and their resolved
 * capabilities — computed once per request and shared by the layout, the
 * page and any server component below them. Returns null when nobody is
 * signed in or the account has no profile row.
 */
export const getMyCapabilities = cache(async (): Promise<MySession | null> => {
  const [profile, roles] = await Promise.all([getCurrentProfile(), getRoles()]);
  if (!profile) return null;
  return { profile, roles, caps: computeCapabilities(profile.role, roles) };
});
