import Link from "next/link";

import { PropertyImage } from "@/components/property/property-image";
import { coverOf, propertyHref } from "@/components/property/property-media";
import { PropertySpecs } from "@/components/property/property-specs";
import type { HomeSection, PublicProperty } from "@/lib/data/types";
import { TYPE_LABELS } from "@/lib/labels";
import { discountPercent, formatCurrency } from "@/lib/utils";

import { OpportunitiesCarousel } from "./opportunities-carousel";
import { SectionHeading } from "./section-heading";

function OpportunityCard({ property }: { property: PublicProperty }) {
  const percent = discountPercent(property.price, property.previousPrice);
  const perMonth = property.purpose === "aluguel" ? "/mês" : "";
  const saving = Math.max(0, (property.previousPrice ?? property.price) - property.price);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-paper text-ink transition-transform duration-500 ease-editorial hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[4/3] overflow-hidden">
        <PropertyImage
          media={coverOf(property)}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 82vw"
          className="transition-transform duration-[1400ms] ease-editorial group-hover:scale-[1.06]"
        />
        <span className="absolute left-0 top-0 bg-accent px-3 py-2 font-mono text-sm font-semibold tabular-nums text-ink">-{percent}%</span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.08em] text-surface-700">
          {TYPE_LABELS[property.type]} · {property.neighborhood}
        </p>
        <h3 className="text-xl font-extrabold leading-[1.08] tracking-[-0.025em]">
          <Link href={propertyHref(property)} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {property.title}
          </Link>
        </h3>
        <PropertySpecs property={property} className="text-surface-700" />
        <div className="mt-auto border-t border-ink/20 pt-4">
          <p className="font-mono text-xs text-surface-700">
            de <s>{formatCurrency(property.previousPrice ?? property.price)}</s>
            {perMonth}
          </p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2 font-mono text-2xl font-semibold leading-none tracking-[-0.03em] tabular-nums">
            {formatCurrency(property.price)}
            <span className="text-sm font-normal text-surface-700">{perMonth}</span>
          </p>
          {saving > 0 && (
            <p className="mt-3 inline-block bg-ipe px-2 py-1 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.04em] text-ink">
              Economia de {formatCurrency(saving)}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export function OpportunitiesSection({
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
  return (
    <section aria-labelledby="opportunities-title" className="bg-ink py-20 text-paper md:py-28">
      <div className="container-editorial">
        <SectionHeading
          id="opportunities-title"
          index={index}
          total={total}
          eyebrow={section.eyebrow}
          title={section.title}
          subtitle={section.subtitle}
          tone="paper"
        />
        <OpportunitiesCarousel
          label={section.title}
          slides={properties.map((p) => ({ id: p.id, node: <OpportunityCard property={p} /> }))}
        />
      </div>
    </section>
  );
}
