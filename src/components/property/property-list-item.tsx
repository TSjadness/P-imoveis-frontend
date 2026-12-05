import Link from "next/link";
import { ViewTransition } from "react";

import type { PublicProperty } from "@/lib/data/types";
import { PURPOSE_BADGES, TYPE_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

import { FavoriteButton } from "@/components/favorites/favorite-button";

import { PropertyBadges } from "./property-badges";
import { PropertyImage } from "./property-image";
import { coverOf, isUnavailable, propertyHref } from "./property-media";
import { PropertyPrice } from "./property-price";
import { PropertySpecs } from "./property-specs";
import { SimilarLink } from "./similar-link";

/** Item da visualização em lista: foto à esquerda, texto e preço à direita. */
export function PropertyListItem({ property }: { property: PublicProperty }) {
  const unavailable = isUnavailable(property);
  const excerpt = property.description.split(/\n/)[0];

  return (
    <article className="group relative grid gap-5 border-b hairline py-6 sm:grid-cols-[minmax(0,18rem)_1fr] md:gap-8">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-200">
        <ViewTransition name={`property-${property.id}`} share="morph" default="none">
          <PropertyImage
            media={coverOf(property)}
            sizes="(min-width: 640px) 18rem, 100vw"
            className={cn("transition-transform duration-700 ease-editorial group-hover:scale-[1.04]", unavailable && "grayscale-[0.6]")}
          />
        </ViewTransition>
        <PropertyBadges property={property} className="absolute left-3 top-3" />
        <FavoriteButton propertyId={property.id} title={property.title} className="absolute right-3 top-3 z-10" />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-surface-700">
          {PURPOSE_BADGES[property.purpose]} · {TYPE_LABELS[property.type]} · {property.neighborhood}, {property.city} ·{" "}
          <span className="normal-case tracking-normal">{property.code}</span>
        </p>
        <h3 className="text-2xl font-extrabold leading-[1.05] tracking-[-0.025em]">
          <Link href={propertyHref(property)} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {property.title}
          </Link>
        </h3>
        <p className="line-clamp-2 max-w-2xl text-surface-700">{excerpt}</p>
        <PropertySpecs property={property} className="text-surface-700" />
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
          <PropertyPrice property={property} className={cn(unavailable && "text-surface-600")} />
          {unavailable && <SimilarLink property={property} />}
        </div>
      </div>
    </article>
  );
}
