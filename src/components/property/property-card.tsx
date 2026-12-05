import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { ViewTransition } from "react";

import type { PublicProperty } from "@/lib/data/types";
import { TYPE_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

import { FavoriteButton } from "@/components/favorites/favorite-button";

import { PropertyBadges } from "./property-badges";
import { PropertyImage } from "./property-image";
import { coverOf, isUnavailable, propertyHref } from "./property-media";
import { PropertyPrice } from "./property-price";
import { PropertySpecs } from "./property-specs";
import { SimilarLink } from "./similar-link";

/** Card padrão (grades, carrosséis, relacionados). O link cobre o card inteiro. */
export function PropertyCard({
  property,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  className,
  priority = false,
}: {
  property: PublicProperty;
  sizes?: string;
  className?: string;
  /** Só para o primeiro card visível (LCP). */
  priority?: boolean;
}) {
  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-200">
        {/* Mesmo nome da capa no detalhe: a foto "voa" do card até a galeria (regra .morph em globals.css). */}
        <ViewTransition name={`property-${property.id}`} share="morph" default="none">
          <PropertyImage
            media={coverOf(property)}
            sizes={sizes}
            priority={priority}
            quality={priority ? 60 : 75}
            className={cn(
              "transition-transform duration-700 ease-editorial group-hover:scale-[1.04]",
              isUnavailable(property) && "grayscale-[0.6]",
            )}
          />
        </ViewTransition>
        <div aria-hidden className="absolute inset-0 bg-accent opacity-0 mix-blend-multiply transition-opacity duration-500 group-hover:opacity-25" />
        <PropertyBadges property={property} className="absolute left-3 top-3" />
        <FavoriteButton propertyId={property.id} title={property.title} className="absolute right-3 top-3 z-10" />
        {/* Seta que sobe ao passar o mouse ou focar com o teclado (só reforço visual; o link é o título). */}
        <span
          aria-hidden
          className="absolute bottom-3 right-3 grid size-10 translate-y-2 place-items-center bg-accent text-ink opacity-0 transition-[opacity,translate] duration-500 ease-editorial group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
        >
          <ArrowUpRight size={18} weight="bold" />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 pt-4">
        <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.08em] text-surface-700">
          {TYPE_LABELS[property.type]} · {property.neighborhood}, {property.city}
        </p>
        <h3 className="text-xl font-extrabold leading-[1.05] tracking-[-0.025em]">
          <Link
            href={propertyHref(property)}
            className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-editorial after:absolute after:inset-0 after:content-[''] group-hover:bg-[length:100%_2px] focus-visible:bg-[length:100%_2px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent-strong"
          >
            {property.title}
          </Link>
        </h3>
        <PropertySpecs property={property} className="text-surface-700" />
        <PropertyPrice property={property} className={cn("mt-auto border-t border-ink/15 pt-3", isUnavailable(property) && "text-surface-600")} />
        {isUnavailable(property) && <SimilarLink property={property} />}
      </div>
    </article>
  );
}
