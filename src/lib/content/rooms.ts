// "Shop by room": every product belongs to one room of the house. The
// products table has no category column (adding one is a migration, owned by
// the admin side), so the room is derived from the slug and the tag staff
// already fill in ("Nhà bếp", "Nhà tắm", "Máy giặt"…). A product that matches
// nothing lands in "home" (floors, fridge, multi-purpose), never nowhere.

export const ROOM_IDS = ["laundry", "bathroom", "kitchen", "home"] as const;
export type RoomId = (typeof ROOM_IDS)[number];

/** URL value of the ?phong= filter on /san-pham — Vietnamese, matches the site's paths. */
export const ROOM_SLUGS: Record<RoomId, string> = {
  laundry: "giat-giu",
  bathroom: "nha-tam",
  kitchen: "nha-bep",
  home: "san-nha-tu-lanh",
};

const RULES: { room: RoomId; pattern: RegExp }[] = [
  { room: "laundry", pattern: /giặt|giat|đồ lót|do lot|laundry|drum|delicate|lingerie|underwear|silky/i },
  { room: "bathroom", pattern: /nhà tắm|nha tam|toilet|bồn cầu|bathroom|bath/i },
  { room: "kitchen", pattern: /bếp|bep|kitchen|dầu mỡ|degreas/i },
];

export function roomOf(...hints: string[]): RoomId {
  const haystack = hints.join(" ");
  return RULES.find((rule) => rule.pattern.test(haystack))?.room ?? "home";
}

export function roomFromSlug(slug: string | undefined): RoomId | null {
  if (!slug) return null;
  const entry = (Object.entries(ROOM_SLUGS) as [RoomId, string][]).find(([, s]) => s === slug);
  return entry ? entry[0] : null;
}

export function roomHref(room: RoomId): string {
  return `/san-pham?phong=${ROOM_SLUGS[room]}`;
}
