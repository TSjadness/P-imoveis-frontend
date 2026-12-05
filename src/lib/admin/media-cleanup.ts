import "server-only";

import { getData } from "@/lib/data";
import type { MediaItem } from "@/lib/data/types";

/** Ids de uploads (`/api/media/<id>`) de uma lista de imagens. Fotos remotas (Unsplash) são ignoradas. */
export function uploadedIds(media: (MediaItem | undefined)[]): string[] {
  return media.flatMap((m) => (m && m.url.startsWith("/api/media/") ? [m.id] : []));
}

/**
 * Apaga do storage os uploads que não são mais usados por nenhum imóvel, captação ou configuração.
 * (Uma captação convertida compartilha as fotos com o imóvel criado: nunca apagar às cegas.)
 */
export async function removeUnusedMedia(candidateIds: string[]): Promise<void> {
  if (candidateIds.length === 0) return;
  const { properties, captures, settings, media } = getData();
  const [allProperties, allCaptures, site] = await Promise.all([properties.listAll(), captures.list(), settings.get()]);

  const inUse = new Set([
    ...allProperties.flatMap((p) => uploadedIds(p.media)),
    ...allCaptures.flatMap((c) => uploadedIds(c.photos)),
    ...uploadedIds([site.logo, site.favicon, site.broker.photo, site.seo.ogImage]),
  ]);

  await Promise.allSettled([...new Set(candidateIds)].filter((id) => !inUse.has(id)).map((id) => media.remove(id)));
}
