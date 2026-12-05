import { isPriceReduced } from "@/lib/data/query/property-query";
import type { PublicProperty } from "@/lib/data/types";
import { STATUS_LABELS } from "@/lib/labels";
import { cn, discountPercent } from "@/lib/utils";

const base =
  "inline-flex items-center gap-1 px-2 py-1 text-[0.68rem] font-semibold uppercase leading-none tracking-[0.06em]";

type BadgeProperty = Pick<PublicProperty, "featured" | "status" | "price" | "previousPrice">;

/** Selos: Vendido/Alugado/Reservado, Preço reduzido e Destaque. */
export function PropertyBadges({
  property,
  showFeatured = true,
  className,
}: {
  property: BadgeProperty;
  showFeatured?: boolean;
  className?: string;
}) {
  const unavailable = property.status === "vendido" || property.status === "alugado";
  const reduced = !unavailable && isPriceReduced(property);
  const featured = showFeatured && property.featured && !unavailable;

  if (property.status === "disponivel" && !reduced && !featured) return null;

  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)} aria-label="Selos do imóvel">
      {property.status !== "disponivel" && (
        <li className={cn(base, unavailable ? "bg-ink text-paper" : "bg-paper text-ink")}>
          {STATUS_LABELS[property.status]}
        </li>
      )}
      {reduced && (
        <li className={cn(base, "bg-accent text-ink")}>
          Preço reduzido · −{discountPercent(property.price, property.previousPrice)}%
        </li>
      )}
      {featured && <li className={cn(base, "bg-ipe text-ink")}>Destaque</li>}
    </ul>
  );
}
