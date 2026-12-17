// Client-safe (no "server-only"): the sidebar, the command palette and the
// overview page all read the same list, so a section added here shows up in
// all three with the same permission rule.
import type { Capabilities } from "./roleCapabilities";

export type NavIconName =
  | "overview"
  | "news"
  | "jobs"
  | "products"
  | "inbox"
  | "staff"
  | "images"
  | "text"
  | "link"
  | "lark"
  | "tags"
  | "orgchart"
  | "sales"
  | "orders"
  | "shop"
  | "profile";

// locked = visible but not clickable, because the viewer's role lacks the
// capability that tab needs — deliberately NOT omitted from the sidebar, so a
// role change is discoverable ("this exists, ask an admin") instead of
// looking like the feature doesn't exist at all. The command palette, on the
// other hand, only offers what the person can actually open.
export type NavItem = {
  href: string;
  label: string;
  icon: NavIconName;
  locked?: boolean;
  /** Extra words people type for this section (searched without accents). */
  keywords?: string[];
};

export type NavGroup = { label: string; items: NavItem[] };

type Gate = (caps: Capabilities) => boolean;

type SectionDef = Omit<NavItem, "locked"> & { allow: Gate };

const ALWAYS: Gate = () => true;

// Grouped by the task a person comes to do, not by database table: someone
// updating the website looks in one group, someone handling customers in
// another. Locks mirror each page's own server-side check exactly — a page
// that blocks on canPublish must be locked on canPublish here too, or a
// draft-only role sees a clickable tab that then turns them away.
const SECTIONS: { label: string; items: SectionDef[] }[] = [
  {
    label: "",
    items: [{ href: "/admin", label: "Tổng quan", icon: "overview", allow: ALWAYS, keywords: ["trang chu", "dashboard"] }],
  },
  {
    label: "Nội dung website",
    items: [
      { href: "/admin/tin-tuc", label: "Tin tức", icon: "news", allow: (c) => c.canContent, keywords: ["bai viet", "news"] },
      { href: "/admin/tuyen-dung", label: "Tuyển dụng", icon: "jobs", allow: (c) => c.canContent, keywords: ["viec lam", "job"] },
      { href: "/admin/san-pham", label: "Sản phẩm", icon: "products", allow: (c) => c.canContent, keywords: ["product"] },
      { href: "/admin/hinh-anh", label: "Hình ảnh", icon: "images", allow: (c) => c.canPublish, keywords: ["anh", "banner", "image"] },
      { href: "/admin/noi-dung", label: "Nội dung chữ", icon: "text", allow: (c) => c.canPublish, keywords: ["van ban", "text"] },
      { href: "/admin/lien-ket", label: "Liên hệ & Liên kết", icon: "link", allow: (c) => c.canPublish, keywords: ["hotline", "mang xa hoi", "link"] },
    ],
  },
  {
    label: "Khách hàng & bán hàng",
    items: [
      { href: "/admin/lien-he", label: "Hộp thư liên hệ", icon: "inbox", allow: (c) => c.canViewInbox, keywords: ["khach hang", "inbox"] },
      { href: "/admin/don-hang", label: "Đơn hàng ZENSIP", icon: "orders", allow: (c) => c.canViewSalesAnalytics, keywords: ["tiktok", "order"] },
      { href: "/admin/phan-tich-doanh-so", label: "Phân tích doanh số", icon: "sales", allow: (c) => c.canViewSalesAnalytics, keywords: ["doanh thu", "bao cao"] },
      { href: "/admin/ket-noi-shop", label: "Kết nối shop", icon: "shop", allow: (c) => c.canViewSalesAnalytics, keywords: ["shopee", "tiktok shop"] },
    ],
  },
  {
    label: "Công việc nội bộ",
    items: [
      { href: "/admin/lark", label: "Tạo file Lark", icon: "lark", allow: (c) => c.canAccessLark, keywords: ["tai lieu", "drive", "docs"] },
      { href: "/admin/so-do-to-chuc", label: "Sơ đồ tổ chức", icon: "orgchart", allow: ALWAYS, keywords: ["phong ban", "org"] },
    ],
  },
  {
    label: "Quản trị hệ thống",
    items: [
      { href: "/admin/nhan-su", label: "Nhân sự", icon: "staff", allow: (c) => c.canManageStaff, keywords: ["tai khoan", "nhan vien", "phan quyen"] },
      { href: "/admin/danh-muc", label: "Danh mục", icon: "tags", allow: (c) => c.canManageStaff, keywords: ["vai tro", "phong ban"] },
    ],
  },
];

function toItem({ allow, ...item }: SectionDef, caps: Capabilities): NavItem {
  return { ...item, locked: !allow(caps) };
}

/** Sidebar groups, every section listed, locked where the role lacks access. */
export function buildAdminNav(caps: Capabilities): NavGroup[] {
  return SECTIONS.map((group) => ({
    label: group.label,
    items: group.items.map((item) => toItem(item, caps)),
  }));
}

export type QuickAction = {
  href: string;
  label: string;
  keywords?: string[];
};

/** "Create something" shortcuts offered in the command palette. */
export function buildQuickActions(caps: Capabilities): QuickAction[] {
  const actions: QuickAction[] = [];
  if (caps.canContent) {
    actions.push({ href: "/admin/tin-tuc/moi", label: "Viết bài mới", keywords: ["them bai viet", "tin tuc"] });
    actions.push({ href: "/admin/tuyen-dung/moi", label: "Thêm tin tuyển dụng", keywords: ["dang tin", "tuyen dung"] });
  }
  // Creating a product is publish-level (it goes live at once), same check
  // as the /admin/san-pham/moi page itself.
  if (caps.canPublish) {
    actions.push({ href: "/admin/san-pham/moi", label: "Thêm sản phẩm", keywords: ["san pham moi"] });
  }
  return actions;
}

/** Sections the person can open — the palette never offers a locked page. */
export function openSections(caps: Capabilities): NavItem[] {
  return buildAdminNav(caps).flatMap((g) => g.items.filter((i) => !i.locked));
}

/**
 * Lower-case without Vietnamese tone marks (đ → d), so "tuyen dung" finds
 * "Tuyển dụng" — most staff type without accents in a search box.
 */
export function foldVietnamese(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}
