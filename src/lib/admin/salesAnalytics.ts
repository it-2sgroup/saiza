import "server-only";
import { createSalesAdminClient } from "@/lib/supabase/salesAdmin";

export type ProductSales = {
  platform: "shopee" | "tiktok";
  shopName: string;
  productName: string;
  quantity: number;
  revenue: number;
};

export type SalesSummary = {
  windowDays: number;
  /** True when some hour of the window held more rows than one request
   * returns — the totals then miss those rows and the page says so. */
  truncated: boolean;
  totalRevenue: number;
  totalOrders: number;
  byPlatform: { platform: "shopee" | "tiktok"; revenue: number; orders: number }[];
  topProducts: ProductSales[];
};

// Order statuses that should NOT count as revenue. Deliberately an exclude
// list rather than `status === 'COMPLETED'` — this data source mixes
// English and Vietnamese status strings for the same platform (tiktok_orders
// has both "COMPLETED" and "Đã hoàn tất" for the same real state), so an
// include-list keyed on the English string alone silently drops ~40% of real
// completed orders. Excluding the known not-revenue states is shorter and
// doesn't depend on enumerating every completed-equivalent spelling.
const NOT_REVENUE_STATUSES = new Set([
  "CANCELLED",
  "Đã hủy",
  "UNPAID",
]);

// PostgREST returns at most 1000 rows per request (the server's max-rows),
// whatever .limit() asks for — the old ROW_CAP of 3000 silently read only the
// first 1000. Instead of paging with .range() (which needs a stable order the
// item tables cannot give: ordering by the embedded order's date does not
// order the item rows), the time window itself is split: one request per
// slice, and a slice whose exact count is larger than what came back is cut
// in half until every slice fits. Small shops cost one request.
const MIN_SLICE_MS = 60 * 60 * 1000;
const SLICE_CONCURRENCY = 6;

type SliceResult<T> = { rows: T[]; truncated: boolean };
type SliceQuery<T> = (fromIso: string, toIso: string) => PromiseLike<{ data: T[] | null; count: number | null; error: unknown }>;

async function fetchWindow<T>(query: SliceQuery<T>, fromMs: number, toMs: number): Promise<SliceResult<T>> {
  const { data, count, error } = await query(new Date(fromMs).toISOString(), new Date(toMs).toISOString());
  if (error) throw error;
  const rows = data ?? [];
  if ((count ?? rows.length) <= rows.length) return { rows, truncated: false };
  if (toMs - fromMs <= MIN_SLICE_MS) return { rows, truncated: true };

  const mid = fromMs + Math.floor((toMs - fromMs) / 2);
  const [a, b] = await Promise.all([fetchWindow(query, fromMs, mid), fetchWindow(query, mid, toMs)]);
  return { rows: [...a.rows, ...b.rows], truncated: a.truncated || b.truncated };
}

/** Runs async tasks with at most `limit` in flight. */
async function inBatches<T, R>(items: T[], limit: number, run: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += limit) {
    out.push(...(await Promise.all(items.slice(i, i + limit).map(run))));
  }
  return out;
}

function daysAgoMs(days: number): number {
  return Date.now() - days * 24 * 60 * 60 * 1000;
}

type ShopeeItemRow = {
  item_name: string | null;
  model_quantity_purchased: number | null;
  model_discounted_price: string | number | null;
  shops: { display_name: string | null } | { display_name: string | null }[] | null;
  shopee_orders:
    | { create_time: string | null; order_status: string | null }
    | { create_time: string | null; order_status: string | null }[]
    | null;
};

type TiktokItemRow = {
  product_id: string | null;
  quantity: number | null;
  unit_price: string | number | null;
  shops: { display_name: string | null } | { display_name: string | null }[] | null;
  tiktok_orders:
    | { created_at_tiktok: string | null; status: string | null }
    | { created_at_tiktok: string | null; status: string | null }[]
    | null;
};

// Supabase-js types embedded-to-one relations as an array in some generated
// typings; both this app and the source table FKs guarantee at most one row
// per item, so this just normalizes either shape to a single object.
function one<T>(v: T | T[] | null): T | null {
  if (!v) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

export async function getSalesSummary(windowDays = 30): Promise<SalesSummary> {
  const sales = createSalesAdminClient();
  const fromMs = daysAgoMs(windowDays);
  const toMs = Date.now() + 60 * 1000;

  const [shopee, tiktok] = await Promise.all([
    fetchWindow<ShopeeItemRow>(
      (from, to) =>
        sales
          .from("shopee_order_items")
          .select(
            "item_name, model_quantity_purchased, model_discounted_price, shops!inner(display_name), shopee_orders!inner(create_time, order_status)",
            { count: "exact" },
          )
          .gte("shopee_orders.create_time", from)
          .lt("shopee_orders.create_time", to)
          .limit(1000) as unknown as PromiseLike<{ data: ShopeeItemRow[] | null; count: number | null; error: unknown }>,
      fromMs,
      toMs,
    ),
    fetchWindow<TiktokItemRow>(
      (from, to) =>
        sales
          .from("tiktok_order_items")
          .select(
            "product_id, quantity, unit_price, shops!inner(display_name), tiktok_orders!inner(created_at_tiktok, status)",
            { count: "exact" },
          )
          .gte("tiktok_orders.created_at_tiktok", from)
          .lt("tiktok_orders.created_at_tiktok", to)
          .limit(1000) as unknown as PromiseLike<{ data: TiktokItemRow[] | null; count: number | null; error: unknown }>,
      fromMs,
      toMs,
    ),
  ]);

  const shopeeRows = shopee.rows;
  const tiktokRows = tiktok.rows;

  // tiktok_order_items.product_id has no FK to tiktok_products (plain text
  // column), so the display name needs a second lookup instead of an
  // embedded select — in chunks, so neither the URL nor the 1000-row cap
  // is exceeded when a month has many different products.
  const productIds = Array.from(
    new Set(tiktokRows.map((r) => r.product_id).filter((id): id is string => !!id)),
  );
  const chunks: string[][] = [];
  for (let i = 0; i < productIds.length; i += 200) chunks.push(productIds.slice(i, i + 200));
  const productPages = await inBatches(chunks, SLICE_CONCURRENCY, async (ids) => {
    const { data } = await sales.from("tiktok_products").select("tiktok_product_id, name").in("tiktok_product_id", ids);
    return (data ?? []) as { tiktok_product_id: string; name: string | null }[];
  });
  const productNameById = new Map(
    productPages.flat().map((p) => [p.tiktok_product_id, p.name ?? p.tiktok_product_id]),
  );

  const byKey = new Map<string, ProductSales>();
  let shopeeRevenue = 0;
  let shopeeOrders = 0;
  let tiktokRevenue = 0;
  let tiktokOrders = 0;

  for (const row of shopeeRows) {
    const order = one(row.shopee_orders);
    if (!order || NOT_REVENUE_STATUSES.has(order.order_status ?? "")) continue;
    const shop = one(row.shops);
    const qty = row.model_quantity_purchased ?? 0;
    const price = Number(row.model_discounted_price ?? 0);
    const lineRevenue = qty * price;
    shopeeRevenue += lineRevenue;
    shopeeOrders += 1;
    const key = `shopee:${shop?.display_name ?? "?"}:${row.item_name ?? "?"}`;
    const prev = byKey.get(key);
    byKey.set(key, {
      platform: "shopee",
      shopName: shop?.display_name ?? "(không rõ shop)",
      productName: row.item_name ?? "(không rõ sản phẩm)",
      quantity: (prev?.quantity ?? 0) + qty,
      revenue: (prev?.revenue ?? 0) + lineRevenue,
    });
  }

  for (const row of tiktokRows) {
    const order = one(row.tiktok_orders);
    if (!order || NOT_REVENUE_STATUSES.has(order.status ?? "")) continue;
    const shop = one(row.shops);
    const qty = row.quantity ?? 0;
    const price = Number(row.unit_price ?? 0);
    const lineRevenue = qty * price;
    tiktokRevenue += lineRevenue;
    tiktokOrders += 1;
    const productName = row.product_id
      ? (productNameById.get(row.product_id) ?? row.product_id)
      : "(không rõ sản phẩm)";
    const key = `tiktok:${shop?.display_name ?? "?"}:${productName}`;
    const prev = byKey.get(key);
    byKey.set(key, {
      platform: "tiktok",
      shopName: shop?.display_name ?? "(không rõ shop)",
      productName,
      quantity: (prev?.quantity ?? 0) + qty,
      revenue: (prev?.revenue ?? 0) + lineRevenue,
    });
  }

  const topProducts = Array.from(byKey.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 15);

  return {
    windowDays,
    truncated: shopee.truncated || tiktok.truncated,
    totalRevenue: shopeeRevenue + tiktokRevenue,
    totalOrders: shopeeOrders + tiktokOrders,
    byPlatform: [
      { platform: "shopee", revenue: shopeeRevenue, orders: shopeeOrders },
      { platform: "tiktok", revenue: tiktokRevenue, orders: tiktokOrders },
    ],
    topProducts,
  };
}
