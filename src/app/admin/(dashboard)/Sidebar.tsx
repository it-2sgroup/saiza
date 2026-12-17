"use client";

import { useEffect, useState } from "react";
import type { Profile } from "@/lib/supabase/profile";
import { NavLinks } from "./NavLinks";
import { SettingsModal } from "./SettingsModal";
import { LogoutButton } from "./LogoutButton";
import { CommandPalette } from "./CommandPalette";
import type { RoleOption } from "@/lib/admin/roleCapabilities";
import type { NavGroup, NavItem, QuickAction } from "@/lib/admin/adminNav";

const STORAGE_KEY = "admin-sidebar-collapsed";

export function Sidebar({
  profile,
  groups,
  sections,
  actions,
  roles,
}: {
  profile: Profile;
  groups: NavGroup[];
  sections: NavItem[];
  actions: QuickAction[];
  roles: RoleOption[];
}) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    // Reads a client-only preference from localStorage after mount, matching server-rendered
    // (collapsed=false) state on first paint to avoid a hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(localStorage.getItem(STORAGE_KEY) === "1");
  }, []);

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  };

  return (
    <aside
      className={`admin-sidebar flex h-full flex-shrink-0 flex-col gap-1 overflow-y-auto border-r border-line bg-card px-3 py-4 transition-[width] duration-300 ease-soft ${
        collapsed ? "w-[76px]" : "w-64"
      }`}
    >
      <div className={`mb-4 flex items-center gap-2.5 px-1 ${collapsed ? "justify-center" : ""}`}>
        <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-base font-bold text-white admin-hero-gradient">
          S
        </span>
        {!collapsed && (
          <div className="flex flex-col">
            <span className="text-[15px] font-semibold tracking-[0.02em] text-ink">SAIZA</span>
            <span className="text-xs text-ink-2">Khu quản trị</span>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={toggle}
        aria-label={collapsed ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng"}
        className={`admin-collapse-toggle mb-3 ${collapsed ? "justify-center" : ""}`}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`flex-shrink-0 transition-transform duration-300 ease-soft ${collapsed ? "rotate-180" : ""}`}
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
        {!collapsed && "Thu gọn"}
      </button>

      <div className="mb-4">
        <CommandPalette sections={sections} actions={actions} compact={collapsed} />
      </div>
      <NavLinks groups={groups} collapsed={collapsed} />

      <div className="mt-auto flex flex-col gap-1 border-t border-line pt-4">
        <SettingsModal profile={profile} compact={collapsed} roles={roles} />
        <LogoutButton compact={collapsed} />
      </div>
    </aside>
  );
}
