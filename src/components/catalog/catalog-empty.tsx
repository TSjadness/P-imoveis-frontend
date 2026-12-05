import { WhatsappLogo } from "@phosphor-icons/react/ssr";

import type { PropertyFilters } from "@/lib/data/types";
import { TYPE_LABELS } from "@/lib/labels";
import { buildWhatsAppLink, formatCurrency } from "@/lib/utils";

/** Monta uma descrição legível da busca para levar ao WhatsApp. */
function describe(f: PropertyFilters): string {
  const parts: string[] = [];
  if (f.purpose) parts.push(f.purpose === "venda" ? "para comprar" : "para alugar");
  if (f.type) parts.push(`tipo ${TYPE_LABELS[f.type].toLowerCase()}`);
  if (f.minBedrooms) parts.push(`com ${f.minBedrooms}+ quartos`);
  if (f.neighborhood) parts.push(`no bairro ${f.neighborhood}`);
  if (f.city) parts.push(`em ${f.city}`);
  if (f.maxPrice) parts.push(`até ${formatCurrency(f.maxPrice)}`);
  if (f.q) parts.push(`(busca: "${f.q}")`);
  return parts.join(", ");
}

export function CatalogEmpty({ filters, whatsapp, brokerFirstName }: { filters: PropertyFilters; whatsapp: string; brokerFirstName: string }) {
  const summary = describe(filters);
  const message = `Olá, ${brokerFirstName}! Procurei no site e não encontrei. Estou buscando um imóvel${summary ? ` ${summary}` : ""}. Pode me ajudar?`;

  return (
    <div className="grain relative overflow-hidden border border-dashed border-surface-300 px-6 py-16 text-center md:px-12 md:py-24">
      <p aria-hidden className="font-mono text-[7rem] font-semibold leading-none text-accent md:text-[10rem]">
        0
      </p>
      <h2 className="mx-auto mt-2 max-w-xl text-3xl md:text-4xl">Não encontrou? Me conte o que procura.</h2>
      <p className="mx-auto mt-4 max-w-lg text-lg text-surface-700">
        Nem todo imóvel chega ao site. Muitos negócios acontecem antes do anúncio — me diga o que você precisa e eu procuro por
        você.
      </p>
      <a
        href={buildWhatsAppLink(whatsapp, message)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-flex items-center gap-2 bg-brand px-6 py-3.5 font-semibold text-paper transition-colors hover:bg-primary-emphasis"
      >
        <WhatsappLogo size={22} weight="fill" aria-hidden />
        Falar no WhatsApp
      </a>
    </div>
  );
}
