"use server";

import { requireSession } from "@/lib/auth/session";
import { getData } from "@/lib/data";
import { normalizeText } from "@/lib/data/query/property-query";

export interface AdminSearchHit {
  id: string;
  kind: "imovel" | "mensagem" | "captacao";
  title: string;
  subtitle: string;
  href: string;
}

const PER_KIND = 4;

/** Busca para a paleta de comandos: imóveis, mensagens e captações. Só com sessão válida. */
export async function searchAdmin(query: string): Promise<AdminSearchHit[]> {
  await requireSession();
  const terms = normalizeText(String(query).slice(0, 80)).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  const matches = (...fields: (string | undefined)[]) => {
    const haystack = normalizeText(fields.filter(Boolean).join(" "));
    return terms.every((term) => haystack.includes(term));
  };

  const { properties, leads, captures } = getData();
  const [allProperties, allLeads, allCaptures] = await Promise.all([properties.listAll(), leads.list(), captures.list()]);

  const hits: AdminSearchHit[] = [];
  for (const p of allProperties.filter((p) => matches(p.title, p.code, p.neighborhood, p.city)).slice(0, PER_KIND)) {
    hits.push({ id: p.id, kind: "imovel", title: p.title, subtitle: `${p.code} · ${p.neighborhood}, ${p.city}`, href: `/admin/imoveis/${p.id}` });
  }
  for (const l of allLeads.filter((l) => matches(l.name, l.message, l.email, l.phone)).slice(0, PER_KIND)) {
    hits.push({ id: l.id, kind: "mensagem", title: l.name, subtitle: l.message.slice(0, 70), href: `/admin/mensagens?abrir=${encodeURIComponent(l.id)}` });
  }
  for (const c of allCaptures.filter((c) => matches(c.owner.name, c.property.neighborhood, c.property.city, c.property.description)).slice(0, PER_KIND)) {
    hits.push({
      id: c.id,
      kind: "captacao",
      title: c.owner.name,
      subtitle: `${c.property.neighborhood}, ${c.property.city}`,
      href: `/admin/captacoes?abrir=${encodeURIComponent(c.id)}`,
    });
  }
  return hits;
}
