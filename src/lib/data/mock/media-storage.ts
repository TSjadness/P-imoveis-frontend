import "server-only";

import { existsSync } from "node:fs";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import type { MediaStorage } from "../repositories";
import { ACCEPTED_IMAGE_TYPES, MEDIA_ID } from "../media-types";
import type { StoredMedia } from "../types";
import { mutateDb, newId, nowIso, readDb, UPLOADS_DIR } from "./db";

function filePath(meta: Pick<StoredMedia, "id" | "contentType">): string {
  const ext = ACCEPTED_IMAGE_TYPES[meta.contentType] ?? "bin";
  // Caminho escrito de forma estática para o file tracing do Next não incluir o projeto inteiro.
  return path.join(process.cwd(), ".data", "uploads", `${meta.id}.${ext}`);
}

export const mockMediaStorage: MediaStorage = {
  async save(file, alt) {
    if (!ACCEPTED_IMAGE_TYPES[file.contentType]) {
      throw new Error(`Tipo de arquivo não aceito: ${file.contentType}`);
    }
    const meta: StoredMedia = {
      id: newId("media"),
      fileName: path.basename(file.fileName),
      contentType: file.contentType,
      size: file.data.byteLength,
      createdAt: nowIso(),
    };
    await mkdir(UPLOADS_DIR, { recursive: true });
    await writeFile(filePath(meta), file.data);
    await mutateDb((db) => {
      db.media.push(meta);
    });
    return { id: meta.id, url: `/api/media/${meta.id}`, alt };
  },

  async get(id) {
    if (!MEDIA_ID.test(id)) return null;
    const db = await readDb();
    const meta = db.media.find((m) => m.id === id);
    if (!meta) return null;
    const target = filePath(meta);
    if (!existsSync(target)) return null;
    const data = new Uint8Array(await readFile(target));
    return { meta, data };
  },

  async remove(id) {
    if (!MEDIA_ID.test(id)) return;
    const meta = await mutateDb((db) => {
      const found = db.media.find((m) => m.id === id);
      db.media = db.media.filter((m) => m.id !== id);
      return found;
    });
    if (meta && existsSync(filePath(meta))) await unlink(filePath(meta));
  },
};
