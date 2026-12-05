import type { Icon } from "@phosphor-icons/react";
import { ArrowUpRight, Buildings, Cactus, Factory, House, Storefront, Tree } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { InView } from "@/components/fx/in-view";
import type { FacetCount, HomeSection, PropertyType } from "@/lib/data/types";
import { TYPE_LABELS_PLURAL } from "@/lib/labels";
import { catalogHref } from "@/lib/search-params";

import { SectionHeading } from "./section-heading";

const pad = (n: number) => String(n).padStart(2, "0");

const TYPE_ICONS: Record<PropertyType, Icon> = {
  casa: House,
  apartamento: Buildings,
  terreno: Tree,
  comercial: Storefront,
  chacara: Cactus,
  rural: Factory,
};

/**
 * Tipos de imóvel em grade compacta sobre Tinta: blocos de altura contida com ícone, nome e contagem em mono, fios de
 * 1px entre eles e, no hover, o bloco vira Sol (texto Tinta, 6,1:1) com a seta subindo.
 */
export function TypesSection({
  section,
  index,
  total,
  types,
}: {
  section: HomeSection;
  index: number;
  total: number;
  types: FacetCount<PropertyType>[];
}) {
  const available = types.filter((t) => t.count > 0);
  if (available.length === 0) return null;

  return (
    <section aria-labelledby="types-title" className="bg-ink py-16 text-paper md:py-20">
      <div className="container-editorial">
        <SectionHeading id="types-title" index={index} total={total} eyebrow={section.eyebrow} title={section.title} subtitle={section.subtitle} tone="paper" />
        <ul aria-label="Tipos de imóvel" className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-paper/20 md:grid-cols-3 lg:grid-cols-6">
          {available.map(({ value, count }, i) => {
            const TypeIcon = TYPE_ICONS[value] ?? House;
            return (
              <li key={value} className="bg-ink">
                <InView delay={i * 0.04} className="h-full">
                  <Link
                    href={catalogHref({ type: value })}
                    className="group flex h-full min-h-[9.5rem] flex-col justify-between gap-6 p-4 transition-colors duration-300 hover:bg-accent hover:text-ink focus-visible:bg-accent focus-visible:text-ink focus-visible:outline-none sm:p-5"
                  >
                    <span className="flex items-start justify-between">
                      <span className="font-mono text-xs tabular-nums text-paper/65 group-hover:text-ink group-focus-visible:text-ink">{pad(i + 1)}</span>
                      <TypeIcon size={26} weight="light" aria-hidden className="text-accent-light transition-colors group-hover:text-ink group-focus-visible:text-ink" />
                    </span>
                    <span>
                      <span className="block font-display text-[clamp(1.25rem,2vw,1.6rem)] font-extrabold leading-none tracking-[-0.03em]">
                        {TYPE_LABELS_PLURAL[value]}
                      </span>
                      <span className="mt-2 flex items-center justify-between font-mono text-xs uppercase tracking-[0.06em] text-paper/75 group-hover:text-ink group-focus-visible:text-ink">
                        <span>
                          <span className="sr-only">{count} imóveis</span>
                          <span aria-hidden>
                            {pad(count)} {count === 1 ? "imóvel" : "imóveis"}
                          </span>
                        </span>
                        <ArrowUpRight
                          size={16}
                          weight="bold"
                          aria-hidden
                          className="translate-y-1 opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                        />
                      </span>
                    </span>
                  </Link>
                </InView>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
