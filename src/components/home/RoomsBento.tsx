import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SmartImage } from "@/components/ui/SmartImage";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";
import { ROOM_IDS, roomHref, type RoomId } from "@/lib/content/rooms";
import type { PublicProduct } from "@/lib/content/products";
import type { Dictionary } from "@/lib/i18n/types";

const TILE: Record<RoomId, { layout: string; surface: string; accent: string }> = {
  laundry: {
    layout: "sm:col-span-2 lg:row-span-2 min-h-[22rem] lg:min-h-0",
    surface: "bg-room-laundry-soft",
    accent: "text-room-laundry",
  },
  bathroom: { layout: "sm:col-span-2 min-h-[15rem]", surface: "bg-room-bathroom-soft", accent: "text-room-bathroom" },
  kitchen: { layout: "min-h-[15rem]", surface: "bg-room-kitchen-soft", accent: "text-room-kitchen" },
  home: { layout: "min-h-[15rem]", surface: "bg-room-home-soft", accent: "text-room-home" },
};

export function RoomsBento({ t, products }: { t: Dictionary; products: PublicProduct[] }) {
  const rooms = t.home.rooms;
  return (
    <section aria-labelledby="rooms-title" className="py-section">
      <Container>
        <SectionHeading
          id="rooms-title"
          eyebrow={rooms.eyebrow}
          title={rooms.title}
          subtitle={rooms.subtitle}
          className="reveal mb-10"
        />
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:auto-rows-[minmax(15rem,auto)] lg:grid-cols-4">
          {ROOM_IDS.map((room) => {
            const inRoom = products.filter((p) => p.room === room);
            const pictures = inRoom.slice(0, room === "laundry" ? 2 : 1);
            const style = TILE[room];
            const big = room === "laundry";
            return (
              <li key={room} className={cx("reveal", style.layout)}>
                <Link
                  href={roomHref(room)}
                  className={cx(
                    "group relative flex h-full flex-col overflow-hidden rounded-panel p-6 transition-shadow duration-300 hover:shadow-lift sm:p-7",
                    style.surface,
                  )}
                >
                  <div className={cx("relative z-10 flex flex-col gap-2", big ? "max-w-[22rem]" : "max-w-[56%]")}>
                    <span className={cx("text-eyebrow font-semibold uppercase", style.accent)}>
                      {inRoom.length} {rooms.productsUnit}
                    </span>
                    <h3 className={cx("font-display font-semibold text-ink", big ? "text-h2" : "text-h3")}>
                      {rooms[room].name}
                    </h3>
                    <p className="text-small text-ink-2">{rooms[room].desc}</p>
                  </div>

                  {/* Product photos are full marketplace shots (not cut-outs), so
                      they sit as tilted cards in the corner, never under the text. */}
                  {pictures.length > 0 && (
                    <div
                      aria-hidden="true"
                      className={cx(
                        "pointer-events-none absolute right-5 bottom-5 flex items-end",
                        big ? "w-[58%] sm:w-[46%] lg:w-[60%]" : "w-[38%] max-w-[11rem]",
                      )}
                    >
                      {pictures.map((product, i) => (
                        <div
                          key={product.id}
                          className={cx(
                            "relative aspect-square flex-1 overflow-hidden rounded-tile bg-card shadow-lift ring-4 ring-card transition-transform duration-500 ease-out-quart motion-reduce:transform-none",
                            i === 0 ? "rotate-[-4deg] group-hover:rotate-[-1deg] group-hover:-translate-y-1" : "-ml-[22%] translate-y-4 rotate-[5deg] group-hover:rotate-[2deg]",
                          )}
                        >
                          <SmartImage
                            src={product.image}
                            alt=""
                            fill
                            sizes={big ? "(min-width: 1024px) 260px, 40vw" : "(min-width: 1024px) 176px, 38vw"}
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <span
                    className={cx(
                      "relative z-10 mt-auto flex h-11 w-11 items-center justify-center rounded-full bg-card shadow-soft transition-transform duration-300 group-hover:translate-x-1",
                      style.accent,
                    )}
                  >
                    <Icon name="arrowRight" size={20} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
