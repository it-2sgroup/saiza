import Link from "next/link";
import type { LarkTab } from "./data";

/**
 * Tab bar driven by the URL (?tab=…): each tab is a link, so only the open
 * tab's data is loaded on the server, the browser's back button works, and a
 * tab can be bookmarked. Replaces the old client-side tabs that required all
 * five tabs' data up front.
 */
export function LarkTabNav({
  active,
  tabs,
}: {
  active: LarkTab;
  tabs: { key: LarkTab; label: string }[];
}) {
  return (
    <nav aria-label="Các thẻ Lark" className="flex flex-wrap gap-6 border-b border-line">
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={tab.key === "overview" ? "/admin/lark" : `/admin/lark?tab=${tab.key}`}
            scroll={false}
            aria-current={isActive ? "page" : undefined}
            className={`-mb-px flex min-h-11 items-center border-b-2 text-sm transition-colors duration-150 ${
              isActive
                ? "border-accent font-semibold text-ink"
                : "border-transparent font-normal text-ink-2 hover:border-line hover:text-ink"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
