import "server-only";

import { ACCEPTED_IMAGE_TYPES, MEDIA_ID } from "../media-types";
import type { MediaStorage } from "../repositories";
import type { StoredMedia } from "../types";
import { MEDIA_BUCKET, newId, nowIso, supabase, unwrap } from "./client";

interface MediaRow {
  id: string;
  file_name: string;
  content_type: string;
  size: number;
  path: string;
  created_at: string;
}

function toMeta(row: MediaRow): StoredMedia {
  return { id: row.id, fileName: row.file_name, contentType: row.content_type, size: row.size, createdAt: row.created_at };
}

/**
 * Uploads no bucket privado `media` do Supabase Storage, com os metadados na tabela `media`.
 * A URL pública continua sendo `/api/media/<id>` (a rota baixa o arquivo com a service role e o devolve com cache
 * imutável), então nada muda nas telas, no `next/image` nem na limpeza de mídia sem uso.
 */
export const supabaseMediaStorage: MediaStorage = {
  async save(file, alt) {
    const ext = ACCEPTED_IMAGE_TYPES[file.contentType];
    if (!ext) throw new Error(`Tipo de arquivo não aceito: ${file.contentType}`);

    const id = newId("media");
    const path = `${id}.${ext}`;
    const uploaded = await supabase().storage.from(MEDIA_BUCKET).upload(path, file.data, {
      contentType: file.contentType,
      upsert: false,
    });
    if (uploaded.error) throw new Error(`Supabase (storage.upload): ${uploaded.error.message}`);

    const row: MediaRow = {
      id,
      file_name: file.fileName.split(/[\\/]/).pop() ?? "arquivo",
      content_type: file.contentType,
      size: file.data.byteLength,
      path,
      created_at: nowIso(),
    };
    const inserted = await supabase().from("media").insert(row);
    if (inserted.error) {
      await supabase().storage.from(MEDIA_BUCKET).remove([path]);
      throw new Error(`Supabase (media.insert): ${inserted.error.message}`);
    }
    return { id, url: `/api/media/${id}`, alt };
  },

  async get(id) {
    if (!MEDIA_ID.test(id)) return null;
    const row = unwrap(await supabase().from("media").select("*").eq("id", id).maybeSingle(), "media.get") as MediaRow | null;
    if (!row) return null;
    const { data, error } = await supabase().storage.from(MEDIA_BUCKET).download(row.path);
    if (error || !data) return null;
    return { meta: toMeta(row), data: new Uint8Array(await data.arrayBuffer()) };
  },

  async remove(id) {
    if (!MEDIA_ID.test(id)) return;
    const row = unwrap(await supabase().from("media").select("*").eq("id", id).maybeSingle(), "media.get") as MediaRow | null;
    if (!row) return;
    await supabase().storage.from(MEDIA_BUCKET).remove([row.path]);
    unwrap(await supabase().from("media").delete().eq("id", id), "media.delete");
  },
};
