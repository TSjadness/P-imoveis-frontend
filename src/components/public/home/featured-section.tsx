import { ArrowRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { InView } from "@/components/fx/in-view";
import type { HomeSection, PublicProperty } from "@/lib/data/types";
import { cn } from "@/lib/utils";

import { FeaturedCard } from "./featured-card";
import { SectionHeading } from "./section-heading";

/**
 * Bento assimétrico (desktop, 6 colunas) com alturas diferentes, nunca três cards iguais:
 * [ grande 4x2 ][ 2x1 ]
 * [            ][ 2x1 ]
 * [   3x1   ][   3x1   ]
 */
const LAYOUT = [
  { className: "md:col-span-4 md:row-span-2 min-h-[30rem] md:min-h-0", size: "large", sizes: "(min-width: 768px) 66vw, 100vw" },
  { className: "md:col-span-2 min-h-[22rem]", size: "small", sizes: "(min-width: 768px) 33vw, 100vw" },
  { className: "md:col-span-2 min-h-[22rem]", size: "small", sizes: "(min-width: 768px) 33vw, 100vw" },
  { className: "md:col-span-3 min-h-[22rem]", size: "small", sizes: "(min-width: 768px) 50vw, 100vw" },
  { className: "md:col-span-3 min-h-[22rem]", size: "small", sizes: "(min-width: 768px) 50vw, 100vw" },
] as const;

export function FeaturedSection({
  section,
  index,
  total,
  properties,
}: {
  section: HomeSection;
  index: number;
  total: number;
  properties: PublicProperty[];
}) {
  if (properties.length === 0) return null;
  const items = properties.slice(0, LAYOUT.length);
  // Com 4 itens, o último ocupa a linha toda.
  const lastFull = items.length === 4;

  return (
    <section aria-labelledby="featured-title" className="container-editorial py-20 md:py-28">
      <SectionHeading
        id="featured-title"
        index={index}
        total={total}
        eyebrow={section.eyebrow}
        title={section.title}
        subtitle={section.subtitle}
        action={
          <Link
            href="/imoveis"
            className="group inline-flex items-center gap-2 border-b-2 border-ink/25 pb-1 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors hover:border-accent hover:text-accent-strong"
          >
            {section.ctaLabel ?? "Ver todos os imóveis"}
            <ArrowRight size={16} weight="bold" aria-hidden className="transition-transform group-hover:translate-x-1" />
          </Link>
        }
      />
      <div className="mt-14 grid gap-3 md:auto-rows-[20rem] md:grid-cols-6 md:gap-4">
        {items.map((property, i) => {
          const layout = LAYOUT[i];
          return (
            <InView key={property.id} delay={i * 0.06} className={cn(layout.className, lastFull && i === 3 && "md:col-span-6")}>
              <FeaturedCard property={property} size={layout.size} sizes={layout.sizes} className="h-full min-h-[inherit]" />
            </InView>
          );
        })}
      </div>
    </section>
  );
}
