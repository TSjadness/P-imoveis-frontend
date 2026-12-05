"use client";

import { Heart, WhatsappLogo, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { PropertyBadges } from "@/components/property/property-badges";
import { PropertyImage } from "@/components/property/property-image";
import { isUnavailable, propertyHref } from "@/components/property/property-media";
import { PropertyPrice } from "@/components/property/property-price";
import { PropertySpecs } from "@/components/property/property-specs";
import { Skeleton } from "@/components/ui/skeleton";
import { useFavorites } from "@/lib/favorites";
import { PURPOSE_BADGES, TYPE_LABELS } from "@/lib/labels";
import { buildWhatsAppLink, formatArea, formatCurrency, siteUrl } from "@/lib/utils";

import type { FavoriteItem } from "./favorite-item";

interface FavoritesViewProps {
  items: FavoriteItem[];
  whatsappPhone: string;
  brokerFirstName: string;
  emptyWhatsappHref: string;
}

/** No máximo estes imóveis vão na mensagem do WhatsApp (links longos demais são cortados pelo app). */
const MAX_IN_MESSAGE = 10;

function shareMessage(saved: FavoriteItem[], brokerFirstName: string): string {
  const listed = saved.slice(0, MAX_IN_MESSAGE).map((p) => {
    const price = `${formatCurrency(p.price)}${p.purpose === "aluguel" ? "/mês" : ""}`;
    return `• ${p.code} — ${p.title} (${price})\n  ${siteUrl(propertyHref(p))}`;
  });
  const more = saved.length > MAX_IN_MESSAGE ? `\n…e mais ${saved.length - MAX_IN_MESSAGE} imóvel(is) salvo(s).` : "";
  return `Olá, ${brokerFirstName}! Salvei estes imóveis no seu site e gostaria de conversar sobre eles:\n\n${listed.join("\n")}${more}`;
}

export function FavoritesView({ items, whatsappPhone, brokerFirstName, emptyWhatsappHref }: FavoritesViewProps) {
  const { ids, ready, remove, removeMany, clear } = useFavorites();
  const [confirmingClear, setConfirmingClear] = useState(false);

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const saved = useMemo(() => ids.map((id) => byId.get(id)).filter((i): i is FavoriteItem => Boolean(i)), [ids, byId]);
  const missing = ids.filter((id) => !byId.has(id));

  if (!ready) return <FavoritesSkeleton />;

  if (ids.length === 0) {
    return (
      <div className="mx-auto min-h-[34rem] max-w-xl py-12 text-center md:py-16">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-primary-50 text-brand">
          <Heart size={36} weight="thin" aria-hidden />
        </span>
        <h2 className="mt-8 text-[clamp(1.75rem,4vw,2.75rem)] font-normal leading-tight">Nenhum imóvel salvo ainda</h2>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/imoveis" className="inline-flex items-center justify-center rounded-sm bg-brand px-6 py-3.5 font-semibold text-paper hover:bg-primary-emphasis">
            Ver os imóveis
          </Link>
          <a
            href={emptyWhatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-sm border border-surface-300 px-6 py-3.5 font-semibold hover:border-ink"
          >
            <WhatsappLogo size={20} weight="fill" aria-hidden />
            Pedir indicações
          </a>
        </div>
      </div>
    );
  }

  const shareHref = buildWhatsAppLink(whatsappPhone, shareMessage(saved, brokerFirstName));

  return (
    <>
      <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <p className="text-surface-700" aria-live="polite">
          {saved.length} {saved.length === 1 ? "imóvel" : "imóveis"} · guardados só neste aparelho
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {saved.length > 0 && (
            <a
              href={shareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm bg-brand px-5 py-3.5 font-semibold text-paper hover:bg-primary-emphasis"
            >
              <WhatsappLogo size={22} weight="fill" aria-hidden />
              Enviar minha lista a {brokerFirstName}
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              if (!confirmingClear) return setConfirmingClear(true);
              clear();
              setConfirmingClear(false);
            }}
            onBlur={() => setConfirmingClear(false)}
            className="rounded-sm px-3 py-3.5 text-sm font-semibold text-surface-700 underline-offset-4 hover:text-accent-strong hover:underline"
          >
            {confirmingClear ? "Confirmar: limpar tudo" : "Limpar lista"}
          </button>
        </div>
      </div>

      {missing.length > 0 && (
        <p role="status" className="mt-8 flex flex-wrap items-center gap-3 border border-dashed border-surface-400 bg-paper p-4 text-sm text-surface-700">
          {missing.length === 1 ? "Um imóvel que você salvou saiu do site." : `${missing.length} imóveis que você salvou saíram do site.`}
          <button type="button" onClick={() => removeMany(missing)} className="font-semibold text-accent-strong underline-offset-4 hover:underline">
            Remover da lista
          </button>
        </p>
      )}

      <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
        {saved.map((p, index) => (
          <li key={p.id}>
            <article className="group relative flex flex-col">
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-surface-200">
                <PropertyImage
                  media={p.cover}
                  priority={index < 3}
                  sizes="(min-width: 1280px) 26vw, (min-width: 640px) 45vw, 100vw"
                  className={isUnavailable(p) ? "grayscale-[0.6]" : "transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"}
                />
                <PropertyBadges property={p} className="absolute left-3 top-3" />
                <button
                  type="button"
                  onClick={() => remove(p.id)}
                  aria-label={`Remover ${p.title} dos favoritos`}
                  className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-paper text-ink shadow-sm transition-colors hover:text-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-strong"
                >
                  <X size={18} weight="bold" aria-hidden />
                </button>
              </div>
              <div className="flex flex-col gap-2 pt-4">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-color">
                  {TYPE_LABELS[p.type]} · {p.neighborhood}, {p.city}
                </p>
                <h2 className="font-display text-xl leading-snug">
                  <Link
                    href={propertyHref(p)}
                    className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent-strong"
                  >
                    {p.title}
                  </Link>
                </h2>
                <PropertySpecs property={p} className="text-surface-700" />
                <PropertyPrice property={p} className="pt-1" />
              </div>
            </article>
          </li>
        ))}
      </ul>

      {saved.length >= 2 && <CompareTable saved={saved} />}
    </>
  );
}

function FavoritesSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando favoritos" className="min-h-[34rem]">
      <Skeleton className="mt-6 h-5 w-64" />
      <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-[4/3] w-full" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-6 w-4/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

type Row = { label: string; cell: (p: FavoriteItem) => string; best?: "min" | "max"; value?: (p: FavoriteItem) => number };

const ROWS: Row[] = [
  { label: "Preço", cell: (p) => `${formatCurrency(p.price)}${p.purpose === "aluguel" ? "/mês" : ""}`, best: "min", value: (p) => p.price },
  { label: "Finalidade", cell: (p) => PURPOSE_BADGES[p.purpose] },
  { label: "Tipo", cell: (p) => TYPE_LABELS[p.type] },
  { label: "Local", cell: (p) => `${p.neighborhood}, ${p.city}` },
  { label: "Quartos", cell: (p) => (p.bedrooms ? String(p.bedrooms) : "—"), best: "max", value: (p) => p.bedrooms },
  { label: "Suítes", cell: (p) => (p.suites ? String(p.suites) : "—") },
  { label: "Banheiros", cell: (p) => (p.bathrooms ? String(p.bathrooms) : "—"), best: "max", value: (p) => p.bathrooms },
  { label: "Vagas", cell: (p) => (p.parking ? String(p.parking) : "—"), best: "max", value: (p) => p.parking },
  { label: "Área construída", cell: (p) => (p.areaBuilt ? formatArea(p.areaBuilt) : "—"), best: "max", value: (p) => p.areaBuilt },
  { label: "Terreno", cell: (p) => (p.areaLand ? formatArea(p.areaLand) : "—"), best: "max", value: (p) => p.areaLand },
];

/** Comparação lado a lado. O melhor valor de cada linha (menor preço, maior área…) ganha destaque. */
function CompareTable({ saved }: { saved: FavoriteItem[] }) {
  const sameKind = new Set(saved.map((p) => p.purpose)).size === 1;
  return (
    <section aria-labelledby="compare-title" className="mt-20">
      <h2 id="compare-title" className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-normal leading-tight">
        Comparar lado a lado
      </h2>
      <p className="mt-2 max-w-xl text-surface-700">
        Em destaque, o melhor valor de cada linha{sameKind ? "" : " (preços de venda e de aluguel não são comparáveis entre si)"}.
      </p>
      {/* `relative`: os textos sr-only da tabela são position:absolute e, sem um ancestral posicionado, escapam do overflow e alargam a página. */}
      <div className="relative mt-8 overflow-x-auto border border-ink/10 bg-paper [scrollbar-width:thin]">
        <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
          <caption className="sr-only">Comparação dos imóveis salvos</caption>
          <thead>
            <tr className="border-b hairline align-bottom">
              <td className="w-36 p-4" />
              {saved.map((p) => (
                <th key={p.id} scope="col" className="min-w-44 p-4 font-display text-base font-normal leading-snug">
                  <Link href={propertyHref(p)} className="hover:text-accent-strong hover:underline underline-offset-4">
                    {p.title}
                  </Link>
                  <span className="mt-1 block font-sans text-xs uppercase tracking-[0.08em] text-muted-color">{p.code}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => {
              const values = row.value ? saved.map(row.value) : [];
              const target = row.best === "min" ? Math.min(...values) : Math.max(...values);
              const worthHighlighting = row.value && values.some((v) => v !== values[0]) && (row.best !== "min" || sameKind) && target > 0;
              return (
                <tr key={row.label} className="border-b hairline last:border-b-0">
                  <th scope="row" className="p-4 text-xs font-semibold uppercase tracking-[0.08em] text-muted-color">
                    {row.label}
                  </th>
                  {saved.map((p) => {
                    const isBest = worthHighlighting && row.value?.(p) === target;
                    return (
                      <td key={p.id} className={isBest ? "p-4 font-semibold text-accent-strong" : "p-4"}>
                        {row.cell(p)}
                        {isBest && <span className="sr-only"> (melhor valor desta linha)</span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
