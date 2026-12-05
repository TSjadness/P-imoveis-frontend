import "server-only";

import { existsSync } from "node:fs";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { del, get, put } from "@vercel/blob";

import type { MediaStorage } from "../repositories";
import { ACCEPTED_IMAGE_TYPES, MEDIA_ID } from "../media-types";
import type { StoredMedia } from "../types";
import { BLOB_MEDIA_PREFIX, blobAccess, mutateDb, newId, nowIso, readDb, storageDriver, UPLOADS_DIR } from "./db";

type MediaRef = Pick<StoredMedia, "id" | "contentType">;

function fileName(meta: MediaRef): string {
  return `${meta.id}.${ACCEPTED_IMAGE_TYPES[meta.contentType] ?? "bin"}`;
}

function filePath(meta: MediaRef): string {
  return path.join(UPLOADS_DIR, fileName(meta));
}

/** Com o Vercel Blob ligado, as fotos vão para o Blob; senão, para a pasta de uploads (local ou /tmp). */
const isBlobStorage = () => storageDriver() === "blob";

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
    if (isBlobStorage()) {
      await put(BLOB_MEDIA_PREFIX + fileName(meta), Buffer.from(file.data), {
        access: await blobAccess(),
        addRandomSuffix: false,
        allowOverwrite: false,
        contentType: meta.contentType,
      });
    } else {
      await mkdir(UPLOADS_DIR, { recursive: true });
      await writeFile(filePath(meta), file.data);
    }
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
    if (isBlobStorage()) {
      const res = await get(BLOB_MEDIA_PREFIX + fileName(meta), { access: await blobAccess() });
      if (!res || res.statusCode !== 200) return null;
      return { meta, data: new Uint8Array(await new Response(res.stream).arrayBuffer()) };
    }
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
    if (!meta) return;
    if (isBlobStorage()) {
      try {
        await del(BLOB_MEDIA_PREFIX + fileName(meta));
      } catch {
        /* já removido */
      }
    } else if (existsSync(filePath(meta))) {
      await unlink(filePath(meta));
    }
  },
};
