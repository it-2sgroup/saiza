import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SmartImage } from "@/components/ui/SmartImage";
import { VideoFacade } from "@/components/shared/VideoFacade";
import type { Kol } from "@/lib/data/kol";
import type { Dictionary } from "@/lib/i18n/types";

export function VideosAndKol({ t, videoIds, kols }: { t: Dictionary; videoIds: string[]; kols: Kol[] }) {
  const videos = t.home.videos;
  const kol = t.home.kol;
  const namedKols = kols.filter((k) => k.image);
  if (videoIds.length === 0 && namedKols.length === 0) return null;

  return (
    <section aria-labelledby="videos-title" className="bg-sunken py-section">
      <Container>
        {videoIds.length > 0 && (
          <>
            <SectionHeading
              id="videos-title"
              eyebrow={videos.eyebrow}
              title={videos.title}
              subtitle={videos.subtitle}
              className="reveal mb-10"
            />
            <ul className="-mx-gutter flex snap-x snap-mandatory scroll-px-gutter gap-4 overflow-x-auto px-gutter pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0">
              {videoIds.map((id, i) => (
                <li key={id} className="reveal w-[72vw] max-w-[20rem] shrink-0 snap-start sm:w-auto sm:max-w-none">
                  <div className="relative aspect-[9/16] overflow-hidden rounded-card bg-ink shadow-soft">
                    <VideoFacade id={id} title={`${videos.title} — ${i + 1}`} playLabel={videos.playLabel} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        {namedKols.length > 0 && (
          <div className={videoIds.length > 0 ? "mt-section" : ""}>
            <SectionHeading
              id={videoIds.length > 0 ? undefined : "videos-title"}
              eyebrow={kol.eyebrow}
              title={kol.title}
              subtitle={kol.subtitle}
              className="reveal mb-8"
            />
            <ul className="-mx-gutter flex snap-x snap-mandatory scroll-px-gutter gap-4 overflow-x-auto px-gutter pb-4 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
              {namedKols.map((person) => (
                <li key={`${person.name}-${person.image}`} className="w-[58vw] max-w-[15rem] shrink-0 snap-start lg:w-auto lg:max-w-none">
                  <figure className="group relative aspect-[3/4] overflow-hidden rounded-card bg-ink">
                    <SmartImage
                      src={person.image}
                      alt={person.name ? `${person.name} — KOL hợp tác cùng SAIZA` : "KOL hợp tác cùng SAIZA"}
                      fill
                      sizes="(min-width: 1024px) 240px, 58vw"
                      className="object-cover transition-transform duration-500 ease-out-quart group-hover:scale-[1.04] motion-reduce:transform-none"
                    />
                    {person.name && (
                      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-4 pt-12 font-semibold text-white">
                        {person.name}
                      </figcaption>
                    )}
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  );
}
