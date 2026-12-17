import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Default share image for every public page without its own picture.
// next/og's bundled font (Geist) covers the full Vietnamese alphabet, so the
// diacritics render correctly without loading another font.
export const alt = "SAIZA — Sạch thấy được cho mọi góc nhà Việt";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/images/brand/saiza-logo-white.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #0f1830 0%, #16213e 55%, #0b4f96 100%)",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- satori renders plain <img> only */}
          <img src={logoSrc} alt="" width={220} height={80} style={{ objectFit: "contain" }} />
          <div style={{ display: "flex", fontSize: 26, color: "#b9d7f5", letterSpacing: 4 }}>SHOPEE · TIKTOK SHOP · LAZADA</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: 30, color: "#8fc4f5", letterSpacing: 6 }}>TẨY RỬA GIA DỤNG SAIZA</div>
          <div style={{ display: "flex", flexWrap: "wrap", fontSize: 86, lineHeight: 1.04, letterSpacing: -2 }}>
            <span>Sạch&nbsp;</span>
            <span style={{ color: "#7cc0ff" }}>thấy được&nbsp;</span>
            <span>cho mọi góc nhà Việt</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {["Lồng giặt", "Nhà tắm", "Nhà bếp", "Tủ lạnh", "Đồ lót"].map((room) => (
            <div
              key={room}
              style={{
                display: "flex",
                padding: "10px 24px",
                borderRadius: 999,
                border: "2px solid rgba(255,255,255,0.35)",
                fontSize: 26,
              }}
            >
              {room}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
