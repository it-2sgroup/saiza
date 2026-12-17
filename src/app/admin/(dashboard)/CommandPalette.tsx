"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  foldVietnamese,
  type NavItem,
  type QuickAction,
} from "@/lib/admin/adminNav";
import { NavIcon } from "./NavLinks";
import { searchAdmin, type SearchHit } from "./search-actions";

const KIND_LABEL: Record<SearchHit["kind"], string> = {
  product: "Sản phẩm",
  news: "Tin tức",
  job: "Tuyển dụng",
  staff: "Nhân sự",
};

const SEARCH_DELAY_MS = 250;

function matches(query: string, label: string, keywords: string[] = []) {
  if (!query) return true;
  const haystack = foldVietnamese([label, ...keywords].join(" "));
  return foldVietnamese(query)
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

/**
 * Ctrl+K / ⌘K: jump to any section this role can open, start a new
 * post/job/product, or find a product, article, job or staff member by name.
 * The trigger button lives in the sidebar so people who never use shortcuts
 * still find it.
 */
export function CommandPalette({
  sections,
  actions,
  compact = false,
}: {
  sections: NavItem[];
  actions: QuickAction[];
  compact?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [searching, startSearch] = useTransition();
  const requestId = useRef(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Debounced server search; a newer keystroke wins over a slower older
  // response (requestId), so results never jump back to an earlier query.
  useEffect(() => {
    const text = query.trim();
    if (text.length < 2) return;
    const id = ++requestId.current;
    const timer = setTimeout(() => {
      startSearch(async () => {
        const result = await searchAdmin(text).catch(() => []);
        if (id === requestId.current) setHits(result);
      });
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const visibleHits = query.trim().length < 2 ? [] : hits;
  const filteredSections = useMemo(
    () => sections.filter((s) => matches(query, s.label, s.keywords)),
    [sections, query],
  );
  const filteredActions = useMemo(
    () => actions.filter((a) => matches(query, a.label, a.keywords)),
    [actions, query],
  );

  function go(href: string) {
    setOpen(false);
    setQuery("");
    setHits([]);
    router.push(href);
  }

  const hitGroups = (Object.keys(KIND_LABEL) as SearchHit["kind"][])
    .map((kind) => ({ kind, items: visibleHits.filter((h) => h.kind === kind) }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Tìm kiếm nhanh (Ctrl+K)"
        aria-keyshortcuts="Control+K Meta+K"
        className={`admin-search-trigger ${compact ? "justify-center px-0" : ""}`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        {!compact && (
          <>
            <span className="flex-1 text-left">Tìm kiếm…</span>
            <kbd className="admin-kbd">Ctrl K</kbd>
          </>
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[150] flex items-start justify-center bg-ink/40 p-4 pt-[12vh]"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Tìm kiếm nhanh"
            className="animate-soft-in w-full max-w-[600px] overflow-hidden rounded-xl border border-line bg-card shadow-[0_30px_60px_rgba(22,33,62,0.30)]"
            onClick={(e) => e.stopPropagation()}
          >
            <Command shouldFilter={false} label="Tìm kiếm nhanh" className="admin-cmdk">
              <div className="flex items-center gap-2 border-b border-line px-4">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="flex-shrink-0 text-ink-2" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <Command.Input
                  autoFocus
                  value={query}
                  onValueChange={setQuery}
                  placeholder="Gõ tên mục, sản phẩm, bài viết, nhân viên…"
                  className="h-14 w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-2/60"
                />
                {searching && <span className="text-xs text-ink-2">Đang tìm…</span>}
              </div>
              <Command.List className="max-h-[60vh] overflow-y-auto p-2">
                <Command.Empty className="px-3 py-8 text-center text-sm text-ink-2">
                  {searching ? "Đang tìm…" : "Không tìm thấy kết quả phù hợp."}
                </Command.Empty>

                {filteredActions.length > 0 && (
                  <Command.Group heading="Tạo mới">
                    {filteredActions.map((a) => (
                      <Command.Item key={a.href} value={`action:${a.href}`} onSelect={() => go(a.href)} className="admin-cmdk-item">
                        <span aria-hidden className="flex h-7 w-7 items-center justify-center rounded-md bg-wash text-accent">+</span>
                        {a.label}
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {filteredSections.length > 0 && (
                  <Command.Group heading="Đi tới">
                    {filteredSections.map((s) => (
                      <Command.Item key={s.href} value={`nav:${s.href}`} onSelect={() => go(s.href)} className="admin-cmdk-item">
                        <span aria-hidden className="flex h-7 w-7 items-center justify-center rounded-md bg-wash text-ink-2">
                          <NavIcon name={s.icon} />
                        </span>
                        {s.label}
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {hitGroups.map((g) => (
                  <Command.Group key={g.kind} heading={KIND_LABEL[g.kind]}>
                    {g.items.map((h) => (
                      <Command.Item key={`${h.kind}:${h.id}`} value={`${h.kind}:${h.id}`} onSelect={() => go(h.href)} className="admin-cmdk-item">
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate">{h.title}</span>
                          {h.subtitle && <span className="truncate text-xs text-ink-2">{h.subtitle}</span>}
                        </span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                ))}
              </Command.List>
              <div className="flex items-center gap-3 border-t border-line px-4 py-2 text-xs text-ink-2">
                <span><kbd className="admin-kbd">↑</kbd> <kbd className="admin-kbd">↓</kbd> chọn</span>
                <span><kbd className="admin-kbd">Enter</kbd> mở</span>
                <span><kbd className="admin-kbd">Esc</kbd> đóng</span>
              </div>
            </Command>
          </div>
        </div>
      )}
    </>
  );
}
