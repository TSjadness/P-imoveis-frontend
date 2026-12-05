"use client";

import { MagnifyingGlass, Sparkle } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";

import { FieldSelect, type FieldOption } from "@/components/forms/field-select";
import { RangeSlider } from "@/components/ui/range-slider";
import type { PropertyPurpose, PropertyType } from "@/lib/data/types";
import { PROPERTY_TYPES } from "@/lib/data/types";
import { TYPE_LABELS } from "@/lib/labels";
import { parseNaturalQuery } from "@/lib/search/nl-query";
import { catalogHref } from "@/lib/search-params";
import { cn, formatCurrencyCompact, plural, sliderBounds } from "@/lib/utils";

/** Versão enxuta de um imóvel publicado, só com o que a busca precisa. */
export interface SearchItem {
  purpose: PropertyPurpose;
  type: PropertyType;
  city: string;
  neighborhood: string;
  price: number;
}

type PurposeTab = "" | PropertyPurpose;

const TABS: { value: PurposeTab; label: string }[] = [
  { value: "", label: "Todas" },
  { value: "venda", label: "Comprar" },
  { value: "aluguel", label: "Alugar" },
];

function countOptions(values: string[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const v of values) map.set(v, (map.get(v) ?? 0) + 1);
  return map;
}

export function SearchConsole({ items, cities }: { items: SearchItem[]; cities: string[] }) {
  const router = useRouter();
  const [purpose, setPurpose] = useState<PurposeTab>("");
  const [type, setType] = useState("");
  const [city, setCity] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [range, setRange] = useState<[number, number] | null>(null);
  const [phrase, setPhrase] = useState("");

  // Busca por frase: entende tipo, finalidade, quartos, preço e local; o resto vira texto livre.
  const vocabulary = useMemo(
    () => ({
      cities,
      neighborhoods: [...new Map(items.map((i) => [`${i.city}|${i.neighborhood}`, { name: i.neighborhood, city: i.city }])).values()],
    }),
    [items, cities],
  );
  const understood = useMemo(() => parseNaturalQuery(phrase, vocabulary), [phrase, vocabulary]);
  const hasPhrase = understood.chips.length > 0;

  const byPurpose = useMemo(() => items.filter((i) => !purpose || i.purpose === purpose), [items, purpose]);

  const bounds = useMemo(() => {
    const prices = byPurpose.map((i) => i.price);
    return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : { min: 0, max: 0 };
  }, [byPurpose]);

  const { step, min: sliderMin, max: sliderMax } = sliderBounds(bounds.min, bounds.max);
  const [low, high] = range ?? [sliderMin, sliderMax];

  const matchType = (i: SearchItem) => !type || i.type === type;
  const matchCity = (i: SearchItem) => !city || i.city === city;
  const matchHood = (i: SearchItem) => !neighborhood || i.neighborhood === neighborhood;
  const matchPrice = (i: SearchItem) => i.price >= low && i.price <= high;

  const typeCounts = countOptions(byPurpose.filter((i) => matchCity(i) && matchHood(i) && matchPrice(i)).map((i) => i.type));
  const cityCounts = countOptions(byPurpose.filter((i) => matchType(i) && matchPrice(i)).map((i) => i.city));
  const hoodCounts = countOptions(
    byPurpose.filter((i) => i.city === city && matchType(i) && matchPrice(i)).map((i) => i.neighborhood),
  );
  const total = byPurpose.filter((i) => matchType(i) && matchCity(i) && matchHood(i) && matchPrice(i)).length;

  const typeOptions: FieldOption[] = PROPERTY_TYPES.filter((t) => items.some((i) => i.type === t)).map((t) => ({
    value: t,
    label: TYPE_LABELS[t],
    count: typeCounts.get(t) ?? 0,
  }));
  const cityOptions: FieldOption[] = cities.map((c) => ({ value: c, label: c, count: cityCounts.get(c) ?? 0 }));
  const hoodOptions: FieldOption[] = [...new Set(items.filter((i) => i.city === city).map((i) => i.neighborhood))]
    .sort((a, b) => a.localeCompare(b, "pt-BR"))
    .map((n) => ({ value: n, label: n, count: hoodCounts.get(n) ?? 0 }));

  function changePurpose(value: PurposeTab) {
    setPurpose(value);
    setRange(null);
  }

  function changeCity(value: string) {
    setCity(value);
    setNeighborhood("");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (hasPhrase) {
      router.push(catalogHref(understood.filters));
      return;
    }
    router.push(
      catalogHref({
        purpose: purpose || undefined,
        type: (type || undefined) as PropertyType | undefined,
        city: city || undefined,
        neighborhood: neighborhood || undefined,
        minPrice: range && low > sliderMin ? low : undefined,
        maxPrice: range && high < sliderMax ? high : undefined,
      }),
    );
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label="Buscar imóveis"
      className="relative border border-paper/25 border-t-4 border-t-accent bg-ink/85 p-4 text-paper sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div role="radiogroup" aria-label="Finalidade" className="flex gap-6">
          {TABS.map((tab) => (
            <button
              key={tab.label}
              type="button"
              role="radio"
              aria-checked={purpose === tab.value}
              onClick={() => changePurpose(tab.value)}
              className={cn(
                "relative pb-2 font-mono text-xs font-medium uppercase tracking-[0.08em] transition-colors",
                "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-accent after:transition-transform after:duration-300",
                purpose === tab.value ? "text-paper after:scale-x-100" : "text-paper/65 after:scale-x-0 hover:text-paper hover:after:scale-x-50",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-paper/75" aria-live="polite">
          <strong className="mr-1.5 text-lg font-semibold tabular-nums text-accent">{total}</strong>
          {total === 1 ? "imóvel" : "imóveis"}
        </p>
      </div>

      <div className="group/phrase mt-4">
        <label htmlFor="hero-phrase" className="sr-only">
          Descreva o que procura
        </label>
        <div className="flex items-center gap-3 border-b border-paper/40 transition-colors focus-within:border-accent">
          <Sparkle size={22} weight="fill" aria-hidden className="shrink-0 text-accent" />
          <input
            id="hero-phrase"
            type="text"
            value={phrase}
            onChange={(event) => setPhrase(event.target.value)}
            maxLength={120}
            autoComplete="off"
            placeholder="Descreva o que procura"
            aria-describedby="hero-phrase-chips"
            className="min-w-0 flex-1 bg-transparent py-3 text-base text-paper outline-none placeholder:text-paper/70 sm:text-lg"
          />
        </div>
        <ul id="hero-phrase-chips" aria-live="polite" className="mt-2 flex min-h-7 flex-wrap items-center gap-1.5">
          {hasPhrase ? (
            <>
              <li className="sr-only">Entendi:</li>
              {understood.chips.map((chip) => (
                <li key={chip} className="bg-ipe px-2 py-1 font-mono text-xs font-medium uppercase tracking-[0.04em] text-ink">
                  {chip}
                </li>
              ))}
            </>
          ) : (
            <li className="text-sm text-paper/70">Ex.: casa 3 quartos na Boa Vista até 500 mil. Ou use os filtros.</li>
          )}
        </ul>
      </div>

      <div className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.25fr)_auto] lg:items-end">
        <FieldSelect tone="dark" size="normal" label="Tipo" placeholder="Todos os tipos" options={typeOptions} value={type} onChange={setType} />
        <FieldSelect tone="dark" size="normal" label="Cidade" placeholder="Todas as cidades" options={cityOptions} value={city} onChange={changeCity} />
        <FieldSelect
          tone="dark"
          size="normal"
          label="Bairro"
          placeholder={city ? "Todos os bairros" : "Escolha a cidade"}
          options={hoodOptions}
          value={neighborhood}
          onChange={setNeighborhood}
          disabled={!city}
        />
        <div className="min-w-0 sm:col-span-2 lg:col-span-1">
          <div className="flex items-baseline justify-between gap-3">
            <span id="hero-price-label" className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.08em] text-paper/75">
              Valor{purpose === "aluguel" ? " (mês)" : ""}
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums" aria-live="polite">
              {formatCurrencyCompact(low)} – {formatCurrencyCompact(high)}
            </span>
          </div>
          <RangeSlider
            tone="dark"
            className="-my-0.5"
            value={[low, high]}
            min={sliderMin}
            max={sliderMax}
            step={step}
            disabled={sliderMin === sliderMax}
            labelledBy="hero-price-label"
            onChange={setRange}
          />
        </div>
        <button
          type="submit"
          className="group/submit inline-flex h-[2.9rem] items-center justify-center gap-2 bg-accent px-6 font-semibold text-ink transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper sm:col-span-2 lg:col-span-1"
        >
          <MagnifyingGlass size={20} weight="bold" aria-hidden />
          {hasPhrase ? "Buscar" : total > 0 ? `Ver ${plural(total, "imóvel", "imóveis")}` : "Buscar"}
        </button>
      </div>
    </form>
  );
}
