export type HeroSlide = {
  src: string;
  /** Empty = describe from the built-in list below, or a generic description. */
  alt: string;
  /** Kept for the admin "ảnh sáng" toggle; the redesigned hero no longer puts text on the photo. */
  bright: boolean;
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    src: "/images/banner-kitchen-bathroom.webp",
    alt: "Hai chai xịt vệ sinh nhà tắm SAIZA Bathroom Power Cleaner trên mặt đá trong phòng tắm sáng",
    bright: false,
  },
  {
    src: "/images/banner-product-closeup.webp",
    alt: "Người phụ nữ lau mặt bếp bằng xịt SAIZA, phía sau là phòng tắm sạch sẽ",
    bright: false,
  },
  {
    src: "/images/banner-warehouse.webp",
    alt: "Kho hàng SAIZA với các kệ xịt vệ sinh và nhân viên đang soạn hàng",
    bright: false,
  },
  {
    src: "/images/banner-saiza-clean-promo.webp",
    alt: "Chai tẩy đa năng SAIZA Clean 1000ml trên bệ đá giữa làn nước",
    bright: true,
  },
  {
    src: "/images/banner-silky-clean-promo.webp",
    alt: "Túi nước giặt đồ lót SAIZA Silky Clean bên khăn bông và hoa",
    bright: true,
  },
];

/** Alt text for a slide, also for rows saved in the admin before alt text existed. */
export function heroSlideAlt(slide: HeroSlide, index: number): string {
  if (slide.alt) return slide.alt;
  const known = HERO_SLIDES.find((s) => s.src === slide.src);
  return known?.alt ?? `Hình ảnh sản phẩm SAIZA ${index + 1}`;
}
