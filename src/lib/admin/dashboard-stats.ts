/** Números do dashboard. Puro (só `import type`): roda no servidor e nos testes com Node. */
import type { Property } from "../data/types";

export interface DayActivity {
  /** YYYY-MM-DD no fuso do corretor. */
  date: string;
  /** dd/MM */
  label: string;
  leads: number;
  captures: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function dayKey(date: Date, timeZone: string): string {
  // en-CA formata como YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/** Contatos recebidos por dia nos últimos `days` dias (o último é hoje). Dias sem contato aparecem com zero. */
export function buildActivity(
  leads: readonly { createdAt: string }[],
  captures: readonly { createdAt: string }[],
  days = 30,
  now: Date = new Date(),
  timeZone = "America/Recife",
): DayActivity[] {
  const list: DayActivity[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = dayKey(new Date(now.getTime() - i * DAY_MS), timeZone);
    list.push({ date, label: `${date.slice(8, 10)}/${date.slice(5, 7)}`, leads: 0, captures: 0 });
  }
  const index = new Map(list.map((d, i) => [d.date, i]));
  for (const lead of leads) {
    const i = index.get(dayKey(new Date(lead.createdAt), timeZone));
    if (i !== undefined) list[i].leads++;
  }
  for (const capture of captures) {
    const i = index.get(dayKey(new Date(capture.createdAt), timeZone));
    if (i !== undefined) list[i].captures++;
  }
  return list;
}

export interface StatusCount {
  key: "disponivel" | "reservado" | "vendido" | "alugado" | "rascunho";
  label: string;
  count: number;
}

/** Imóveis por situação. "Rascunho" = não publicado (independente do status). Ordem: maior primeiro. */
export function countByStatus(properties: readonly Pick<Property, "published" | "status">[]): StatusCount[] {
  const published = properties.filter((p) => p.published);
  const rows: StatusCount[] = [
    { key: "disponivel", label: "Disponíveis", count: published.filter((p) => p.status === "disponivel").length },
    { key: "reservado", label: "Reservados", count: published.filter((p) => p.status === "reservado").length },
    { key: "vendido", label: "Vendidos", count: published.filter((p) => p.status === "vendido").length },
    { key: "alugado", label: "Alugados", count: published.filter((p) => p.status === "alugado").length },
    { key: "rascunho", label: "Em rascunho", count: properties.length - published.length },
  ];
  return rows.sort((a, b) => b.count - a.count);
}
