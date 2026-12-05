import type { Icon } from "@phosphor-icons/react";
import { Bathtub, Bed, Car, Check, Door, Ruler, Selection } from "@phosphor-icons/react/ssr";

import type { PublicProperty } from "@/lib/data/types";
import { formatArea, formatNumber } from "@/lib/utils";

interface Feature {
  icon: Icon;
  label: string;
  value: string;
}

function featuresOf(p: PublicProperty): Feature[] {
  const list: Feature[] = [];
  if (p.bedrooms > 0) list.push({ icon: Bed, label: p.bedrooms === 1 ? "Quarto" : "Quartos", value: formatNumber(p.bedrooms) });
  if (p.suites > 0) list.push({ icon: Door, label: p.suites === 1 ? "Suíte" : "Suítes", value: formatNumber(p.suites) });
  if (p.bathrooms > 0)
    list.push({ icon: Bathtub, label: p.bathrooms === 1 ? "Banheiro" : "Banheiros", value: formatNumber(p.bathrooms) });
  if (p.parking > 0) list.push({ icon: Car, label: p.parking === 1 ? "Vaga" : "Vagas", value: formatNumber(p.parking) });
  if (p.areaBuilt > 0) list.push({ icon: Ruler, label: "Área construída", value: formatArea(p.areaBuilt) });
  if (p.areaLand > 0) list.push({ icon: Selection, label: "Terreno", value: formatArea(p.areaLand) });
  return list;
}

export function PropertyFeatures({ property }: { property: PublicProperty }) {
  const features = featuresOf(property);
  return (
    <dl className="grid grid-cols-2 border-l border-t hairline sm:grid-cols-3">
      {features.map(({ icon: FeatureIcon, label, value }) => (
        <div key={label} className="flex flex-col-reverse gap-1 border-b border-r hairline p-4 md:p-5">
          <dt className="text-sm text-surface-700">{label}</dt>
          <dd className="flex items-center gap-2.5 font-mono text-3xl font-semibold leading-none tabular-nums">
            <FeatureIcon size={26} weight="duotone" aria-hidden className="shrink-0 text-brand" />
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function PropertyAmenities({ amenities }: { amenities: string[] }) {
  if (amenities.length === 0) return null;
  return (
    <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {amenities.map((a) => (
        <li key={a} className="flex items-center gap-3 border-b hairline pb-3">
          <Check size={18} weight="bold" aria-hidden className="shrink-0 text-accent-strong" />
          {a}
        </li>
      ))}
    </ul>
  );
}
