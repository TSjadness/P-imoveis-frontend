import type { Icon } from "@phosphor-icons/react";
import { Bathtub, Bed, Car, Ruler } from "@phosphor-icons/react/ssr";

import { effectiveArea } from "@/lib/data/query/property-query";
import type { PublicProperty } from "@/lib/data/types";
import { cn, formatArea, formatNumber } from "@/lib/utils";

type SpecsProperty = Pick<PublicProperty, "bedrooms" | "bathrooms" | "parking" | "areaBuilt" | "areaLand">;

interface Spec {
  key: string;
  icon: Icon;
  value: string;
  label: string;
}

/** Linha compacta: quartos, banheiros, vagas e área (omite o que for zero). */
export function PropertySpecs({ property, className }: { property: SpecsProperty; className?: string }) {
  const specs: Spec[] = [];
  const add = (key: string, icon: Icon, count: number, one: string, many: string) => {
    if (count > 0) specs.push({ key, icon, value: formatNumber(count), label: count === 1 ? one : many });
  };
  add("bed", Bed, property.bedrooms, "quarto", "quartos");
  add("bath", Bathtub, property.bathrooms, "banheiro", "banheiros");
  add("car", Car, property.parking, "vaga", "vagas");
  const area = effectiveArea(property);
  if (area > 0) specs.push({ key: "area", icon: Ruler, value: formatArea(area), label: "de área" });

  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1 text-sm", className)}>
      {specs.map(({ key, icon: SpecIcon, value, label }) => (
        <li key={key} className="inline-flex items-center gap-1.5">
          <SpecIcon size={16} aria-hidden />
          <span>
            {value} <span className="sr-only">{label}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
