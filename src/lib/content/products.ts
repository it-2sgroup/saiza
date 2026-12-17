import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { CONTENT_TAGS } from "./cacheTags";
import { cachedRead } from "./cached";
import { roomOf, type RoomId } from "./rooms";

export type LocalizedText = { vi: string; en: string };

export type PublicProduct = {
  id: string;
  slug: string;
  image: string;
  brand: string;
  room: RoomId;
  tag: LocalizedText;
  name: LocalizedText;
  descShort: LocalizedText;
  descLong: LocalizedText;
  features: LocalizedText;
  volume: string | null;
  priceLabel: LocalizedText;
  productType: LocalizedText;
  form: LocalizedText;
  shelfLife: LocalizedText;
  scent: LocalizedText;
  ingredients: LocalizedText;
  usage: LocalizedText;
  notes: LocalizedText;
};

type ProductRow = {
  id: string;
  slug: string;
  image_url: string;
  brand: string | null;
  tag_vi: string;
  tag_en: string;
  name_vi: string;
  name_en: string;
  desc_short_vi: string;
  desc_short_en: string;
  desc_long_vi: string;
  desc_long_en: string;
  features_vi?: string | null;
  features_en?: string | null;
  volume?: string | null;
  price_label_vi?: string | null;
  price_label_en?: string | null;
  product_type_vi?: string | null;
  product_type_en?: string | null;
  form_vi?: string | null;
  form_en?: string | null;
  shelf_life_vi?: string | null;
  shelf_life_en?: string | null;
  scent_vi?: string | null;
  scent_en?: string | null;
  ingredients_vi?: string | null;
  ingredients_en?: string | null;
  usage_vi?: string | null;
  usage_en?: string | null;
  notes_vi?: string | null;
  notes_en?: string | null;
};

const text = (vi: string | null | undefined, en: string | null | undefined): LocalizedText => ({
  vi: vi ?? "",
  en: en ?? "",
});

function toPublicProduct(row: ProductRow): PublicProduct {
  const tag = text(row.tag_vi, row.tag_en);
  return {
    id: row.id,
    slug: row.slug,
    image: row.image_url,
    brand: row.brand || "SAIZA",
    room: roomOf(row.slug, tag.vi, tag.en),
    tag,
    name: text(row.name_vi, row.name_en),
    descShort: text(row.desc_short_vi, row.desc_short_en),
    descLong: text(row.desc_long_vi, row.desc_long_en),
    features: text(row.features_vi, row.features_en),
    volume: row.volume ?? null,
    priceLabel: text(row.price_label_vi, row.price_label_en),
    productType: text(row.product_type_vi, row.product_type_en),
    form: text(row.form_vi, row.form_en),
    shelfLife: text(row.shelf_life_vi, row.shelf_life_en),
    scent: text(row.scent_vi, row.scent_en),
    ingredients: text(row.ingredients_vi, row.ingredients_en),
    usage: text(row.usage_vi, row.usage_en),
    notes: text(row.notes_vi, row.notes_en),
  };
}

// Used ONLY when Supabase cannot be reached, so the catalogue never renders
// empty. Same six products and copy as the seed in
// supabase/migrations/0006_products.sql — nothing added (no prices, no specs).
const SEED_ROWS: ProductRow[] = [
  {
    id: "seed-drum-cleaner",
    slug: "drum-cleaner",
    image_url: "https://2sgroup.vn/wp-content/uploads/2025/04/vn-11134207-7r98o-ltqfjf2hve3173.webp",
    brand: "SAIZA",
    tag_vi: "Máy giặt",
    tag_en: "Laundry",
    name_vi: "Bột vệ sinh lồng máy giặt SAIZA",
    name_en: "SAIZA Washing Machine Drum Cleaner",
    desc_short_vi: "Loại bỏ cặn bẩn và mùi hôi trong lồng giặt, giúp máy bền hơn và tiết kiệm điện.",
    desc_short_en: "Removes residue and odour inside the drum, extending machine life and saving energy.",
    desc_long_vi:
      "Loại bỏ cặn bẩn, mùi hôi và vi khuẩn tích tụ trong lồng giặt. Dùng định kỳ mỗi tháng để máy bền và tiết kiệm điện.",
    desc_long_en:
      "Removes residue, odour and built-up bacteria inside the drum. Use monthly to keep the machine running longer and save energy.",
  },
  {
    id: "seed-multi-cleaner",
    slug: "multi-cleaner",
    image_url: "https://2sgroup.vn/wp-content/uploads/2025/04/A1.jpeg",
    brand: "SAIZA",
    tag_vi: "Đa năng",
    tag_en: "Multi-purpose",
    name_vi: "Dung dịch tẩy đa năng SAIZA",
    name_en: "SAIZA Multi-purpose Cleaner",
    desc_short_vi: "Kháng khuẩn 99,99%, xử lý vết ố, rỉ sét và khử mùi hiệu quả trên nhiều bề mặt.",
    desc_short_en: "99.99% antibacterial; removes stains, rust and odour on many surfaces.",
    desc_long_vi: "Kháng khuẩn 99,99%, làm sạch vết ố, rỉ sét và khử mùi. Phù hợp cho sàn, tường, thiết bị vệ sinh.",
    desc_long_en: "99.99% antibacterial, removes stains, rust and odour. Suited to floors, walls and bathroom fixtures.",
  },
  {
    id: "seed-delicate-wash",
    slug: "delicate-wash",
    image_url: "https://2sgroup.vn/wp-content/uploads/2025/04/Anh-01-tui-1024x1024.jpg",
    brand: "SAIZA",
    tag_vi: "Chuyên dụng",
    tag_en: "Specialist",
    name_vi: "Nước giặt đồ lót SAIZA Silky Clean",
    name_en: "SAIZA Silky Clean Delicate Wash",
    desc_short_vi: "Làm sạch sâu, giữ sợi vải mềm mại, dịu nhẹ với da và thân thiện với môi trường.",
    desc_short_en: "Deep clean, keeps fabric soft, gentle on skin and eco-friendly.",
    desc_long_vi: "Công thức dịu nhẹ dành riêng cho đồ lót: sạch sâu, giữ form vải, an toàn cho da nhạy cảm.",
    desc_long_en: "A gentle formula made for delicates: deep clean, keeps fabric shape, safe for sensitive skin.",
  },
  {
    id: "seed-kitchen-spray",
    slug: "kitchen-spray",
    image_url:
      "https://2sgroup.vn/wp-content/uploads/2025/04/z6115050369008_5f2b24a8b31214e974b9d7a7e0dfac23-1024x1024.jpg",
    brand: "SAIZA",
    tag_vi: "Nhà bếp",
    tag_en: "Kitchen",
    name_vi: "Xịt vệ sinh nhà bếp đa năng SAIZA",
    name_en: "SAIZA Kitchen Degreaser Spray",
    desc_short_vi: "Đánh tan dầu mỡ và bám bẩn cứng đầu, giữ khu vực nấu nướng sáng bóng.",
    desc_short_en: "Cuts through grease and stubborn grime, keeping the kitchen spotless.",
    desc_long_vi: "Xử lý dầu mỡ trên bếp, máy hút mùi, tường kính và bồn rửa chỉ với vài lần xịt.",
    desc_long_en: "Cuts through grease on stovetops, range hoods, glass and sinks in just a few sprays.",
  },
  {
    id: "seed-bathroom-spray",
    slug: "bathroom-spray",
    image_url: "https://2sgroup.vn/wp-content/uploads/2025/04/chai-doi-1024x1024.png",
    brand: "SAIZA",
    tag_vi: "Nhà tắm",
    tag_en: "Bathroom",
    name_vi: "Xịt vệ sinh nhà tắm SAIZA",
    name_en: "SAIZA Bathroom Cleaning Spray",
    desc_short_vi: "Làm sạch mảng bám, cặn xà phòng và khử mùi, an toàn cho men gạch, thiết bị sứ.",
    desc_short_en: "Removes limescale and soap residue, deodorises, safe on tiles and ceramics.",
    desc_long_vi: "Tan mảng bám, cặn xà phòng và vết nước cứng; khử mùi, an toàn cho men gạch và thiết bị sứ.",
    desc_long_en:
      "Dissolves limescale, soap scum and hard-water marks; deodorises and is safe on tiles and ceramics.",
  },
  {
    id: "seed-fridge-spray",
    slug: "fridge-spray",
    image_url:
      "https://2sgroup.vn/wp-content/uploads/2025/04/e795fb7518a148b4984ec155955c1bcbtplv-o3syd03w52-origin-jpeg-1024x1024.jpeg",
    brand: "SAIZA",
    tag_vi: "Tủ lạnh",
    tag_en: "Refrigerator",
    name_vi: "Xịt vệ sinh tủ lạnh SU",
    name_en: "SU Refrigerator Cleaning Spray",
    desc_short_vi: "Làm sạch dịu nhẹ và khử mùi, giữ không gian trữ thực phẩm luôn thơm mát.",
    desc_short_en: "Gentle cleaning and deodorising, keeping food storage fresh.",
    desc_long_vi: "Làm sạch an toàn cho khoang chứa thực phẩm, khử mùi và giữ tủ thơm mát lâu dài.",
    desc_long_en: "Gentle cleaning that deodorises and keeps food storage fresh for longer.",
  },
];

const FALLBACK_PRODUCTS = SEED_ROWS.map(toPublicProduct);

const readProducts = cachedRead(
  "products",
  [CONTENT_TAGS.products],
  async (): Promise<PublicProduct[]> => {
    const { data, error } = await createPublicClient()
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw error;
    return (data ?? []).map((row) => toPublicProduct(row as ProductRow));
  },
  () => FALLBACK_PRODUCTS,
);

/** Whole catalogue, cached across requests (tag CONTENT_TAGS.products). */
export const getPublicProducts = cache(readProducts);

// The catalogue is a handful of rows: looking a slug up in the cached list
// costs nothing and means a detail page needs no extra query.
export const getPublicProductBySlug = cache(async (slug: string): Promise<PublicProduct | null> => {
  const products = await getPublicProducts();
  return products.find((p) => p.slug === slug) ?? null;
});
