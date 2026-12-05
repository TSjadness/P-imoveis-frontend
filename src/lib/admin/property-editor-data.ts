import "server-only";

import { getData } from "@/lib/data";

/** Sugestões do editor de imóveis: cidades, bairros e diferenciais já usados (mais frequentes primeiro). */
export async function propertyEditorSuggestions() {
  const { properties, settings } = getData();
  const [all, site] = await Promise.all([properties.listAll(), settings.get()]);
  const byFrequency = (values: string[]) => {
    const counts = new Map<string, number>();
    for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR")).map(([v]) => v);
  };
  return {
    cities: [...new Set([...site.cities, ...all.map((p) => p.city)])],
    neighborhoods: byFrequency(all.map((p) => p.neighborhood)),
    amenitySuggestions: byFrequency(all.flatMap((p) => p.amenities)),
  };
}
