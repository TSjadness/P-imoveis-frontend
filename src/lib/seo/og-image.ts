import "server-only";

import { cacheLife } from "next/cache";

import { getData } from "@/lib/data";

/** Tamanho padrão das imagens Open Graph. */
export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Baixa a foto e devolve um data URL para o ImageResponse (cacheado: cada foto é lida uma vez).
 * - Unsplash: força JPG em 1200px (o renderizador de OG não lê AVIF/WEBP).
 * - Uploads: lidos direto do MediaStorage.
 * Retorna null se a imagem não puder ser carregada: a arte é montada sem foto.
 */
export async function imageAsDataUrl(url: string): Promise<string | null> {
  "use cache";
  cacheLife("max");

  try {
    const uploaded = /^\/api\/media\/([^/?#]+)$/.exec(url);
    if (uploaded) {
      const file = await getData().media.get(uploaded[1]);
      if (!file || !["image/jpeg", "image/png"].includes(file.meta.contentType)) return null;
      return `data:${file.meta.contentType};base64,${Buffer.from(file.data).toString("base64")}`;
    }

    if (!url.startsWith("https://")) return null;
    const remote = new URL(url);
    if (remote.hostname === "images.unsplash.com") {
      remote.searchParams.set("fm", "jpg");
      remote.searchParams.set("w", "1200");
      remote.searchParams.set("q", "75");
    }
    const response = await fetch(remote, { signal: AbortSignal.timeout(8000) });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !/^image\/(jpeg|png)/.test(type)) return null;
    return `data:${type.split(";")[0]};base64,${Buffer.from(await response.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}
