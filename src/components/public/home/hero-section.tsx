import { BlurText } from "@/components/fx/blur-text";
import { coverOf, propertyHref } from "@/components/property/property-media";
import type { HomeSection, PublicProperty } from "@/lib/data/types";

import { HeroVisual, type HeroSlide } from "./hero-visual";
import { SearchConsole, type SearchItem } from "./search-console";

interface HeroSectionProps {
  section: HomeSection;
  properties: PublicProperty[];
  featured: PublicProperty[];
  cities: string[];
}

/**
 * Hero cinematográfico: tela cheia (100svh), foto dos destaques ao fundo, título gigante e o console de busca em bloco
 * sólido Sol. Tudo escuro por baixo: o texto Papel sobre a foto escurecida passa AA.
 */
export function HeroSection({ section, properties, featured, cities }: HeroSectionProps) {
  const items: SearchItem[] = properties.map(({ purpose, type, city, neighborhood, price }) => ({
    purpose,
    type,
    city,
    neighborhood,
    price,
  }));

  const slides: HeroSlide[] = (featured.length ? featured : properties)
    .filter((p) => coverOf(p))
    .slice(0, 5)
    .map((p) => ({
      media: coverOf(p)!,
      href: propertyHref(p),
      code: p.code,
      place: `${p.neighborhood}, ${p.city}`,
    }));

  const words = section.title.split(" ");

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ink text-paper">
      <HeroVisual slides={slides} />

      <div className="container-editorial relative flex min-h-[calc(100svh-4.5rem)] flex-col justify-end gap-8 pb-8 pt-40 md:gap-10 md:pb-12 md:pt-32">
        <div>
          {section.eyebrow && (
            <p className="flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-light">
              <span aria-hidden className="h-px w-10 bg-current" />
              {section.eyebrow}
            </p>
          )}
          <BlurText
            as="h1"
            id="hero-title"
            text={section.title}
            emphasize={[words.length - 1]}
            emphasisClassName="text-accent"
            className="mt-5 max-w-6xl font-display text-[clamp(3.25rem,10.5vw,10rem)] font-extrabold leading-[0.88] tracking-[-0.045em]"
          />
          {section.subtitle && <p className="mt-6 max-w-xl text-lg leading-relaxed text-paper/85">{section.subtitle}</p>}
        </div>

        <div className="w-full max-w-6xl">
          <SearchConsole items={items} cities={cities} />
        </div>
      </div>
    </section>
  );
}
