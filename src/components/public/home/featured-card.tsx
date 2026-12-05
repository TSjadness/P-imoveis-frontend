import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { PropertyBadges } from "@/components/property/property-badges";
import { PropertyImage } from "@/components/property/property-image";
import { coverOf, isUnavailable, propertyHref, secondaryOf } from "@/components/property/property-media";
import { PropertyPrice } from "@/components/property/property-price";
import { PropertySpecs } from "@/components/property/property-specs";
import type { PublicProperty } from "@/lib/data/types";
import { TYPE_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

/**
 * Card do bento de destaques: foto full-bleed. No hover (ou foco) a foto dá um zoom lento, ganha um véu Sol e troca para
 * a segunda foto, e um painel Papel sobe com os dados. No celular o painel fica sempre visível (não existe hover).
 */
export function FeaturedCard({
  property,
  size,
  sizes,
  className,
}: {
  property: PublicProperty;
  size: "large" | "small";
  sizes: string;
  className?: string;
}) {
  const second = secondaryOf(property);
  const unavailable = isUnavailable(property);

  return (
    <article className={cn("group relative isolate overflow-hidden rounded-xl bg-ink text-paper", className)}>
      <PropertyImage
        media={coverOf(property)}
        sizes={sizes}
        className={cn(
          "transition-[opacity,transform] duration-[1400ms] ease-editorial group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
          second && "group-hover:opacity-0 group-focus-within:opacity-0",
          unavailable && "grayscale-[0.7]",
        )}
      />
      {second && (
        <PropertyImage
          media={second}
          sizes={sizes}
          quality={60}
          className="scale-[1.08] opacity-0 transition-[opacity,transform] duration-[1400ms] ease-editorial motion-reduce:scale-100 motion-reduce:transition-none group-hover:scale-100 group-hover:opacity-100 group-focus-within:opacity-100"
        />
      )}
      {/* Véu de cor no hover (multiplica a foto com o Sol) + escurecimento embaixo para o texto Papel. */}
      <div aria-hidden className="absolute inset-0 bg-accent opacity-0 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-30" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/45 to-ink/10" />

      <div className="absolute left-4 top-4 z-10 flex flex-wrap items-start gap-2">
        <span className="bg-ipe px-2 py-1 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-ink">{property.code}</span>
        <PropertyBadges property={property} />
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 p-5 md:p-6">
        <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.08em] text-paper/85">
          {TYPE_LABELS[property.type]} · {property.neighborhood}, {property.city}
        </p>
        <h3 className={cn("mt-2 font-extrabold leading-[0.98] tracking-[-0.03em]", size === "large" ? "text-3xl md:text-[3.25rem]" : "text-2xl md:text-3xl")}>
          <Link href={propertyHref(property)} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {property.title}
          </Link>
        </h3>
        <div className="grid transition-[grid-template-rows] duration-500 ease-editorial md:grid-rows-[0fr] md:group-hover:grid-rows-[1fr] md:group-focus-within:grid-rows-[1fr]">
          <div className="overflow-hidden">
            <div className="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-l-4 border-accent bg-paper px-4 py-3 text-ink">
              <PropertySpecs property={property} className="text-ink" />
              <PropertyPrice property={property} />
            </div>
          </div>
        </div>
      </div>
      <span
        aria-hidden
        className="absolute right-4 top-4 z-10 grid size-10 place-items-center bg-paper text-ink opacity-0 transition-[opacity,transform] duration-500 group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:opacity-100 max-md:hidden md:translate-x-2"
      >
        <ArrowUpRight size={22} weight="bold" />
      </span>
    </article>
  );
}
