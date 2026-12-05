/** Tipos de imagem aceitos nos uploads e a extensão usada no arquivo salvo. */
export const ACCEPTED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

/** Ids gerados por newId("media"): prefixo + UUID. Bloqueia path traversal. */
export const MEDIA_ID = /^media-[0-9a-f-]{36}$/;
