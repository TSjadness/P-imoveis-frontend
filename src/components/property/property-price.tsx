import { isPriceReduced } from "@/lib/data/query/property-query";
import type { PublicProperty } from "@/lib/data/types";
import { cn, formatCurrency } from "@/lib/utils";

type PriceProperty = Pick<PublicProperty, "price" | "previousPrice" | "purpose">;

/** Preço com "/mês" no aluguel e "de / por" quando houve redução. */
export function PropertyPrice({
  property,
  className,
  size = "md",
}: {
  property: PriceProperty;
  className?: string;
  size?: "md" | "lg";
}) {
  const reduced = isPriceReduced(property);
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2", className)}>
      {reduced && (
        <span className="font-mono text-xs opacity-80">
          de <s>{formatCurrency(property.previousPrice ?? 0)}</s> por
        </span>
      )}
      <span className={cn("font-mono font-semibold tracking-[-0.03em] tabular-nums", size === "lg" ? "text-4xl" : "text-2xl")}>
        {formatCurrency(property.price)}
      </span>
      {property.purpose === "aluguel" && <span className="font-mono text-xs opacity-80">/mês</span>}
    </p>
  );
}
