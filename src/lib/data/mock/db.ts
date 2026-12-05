import "server-only";

import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { BlobPreconditionFailedError, get, put } from "@vercel/blob";

import { createSeedDatabase, DB_VERSION, type MockDatabase } from "./seed";

/*
 * Armazenamento do provedor Mock. Os repositórios só falam com `readDb`/`mutateDb` (e `mockMediaStorage`); aqui se escolhe ONDE
 * os dados ficam, automaticamente:
 *   1. "blob"  → BLOB_READ_WRITE_TOKEN definido (Vercel Blob): permanente e compartilhado entre instâncias (preview na Vercel).
 *   2. "tmp"   → rodando na Vercel SEM Blob: pasta temporária (só dura enquanto a instância viver; plano B).
 *   3. "file"  → local: `.data/` no projeto (permanente).
 * O formato do documento (MockDatabase) é o mesmo nos três, então migrar para o Supabase não muda nada nas telas.
 */

export type StorageDriver = "blob" | "tmp" | "file";

export function storageDriver(): StorageDriver {
  if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) return "blob";
  if (process.env.VERCEL) return "tmp";
  return "file";
}

const DRIVER = storageDriver();

export const DATA_DIR = DRIVER === "tmp" ? path.join(tmpdir(), "corretor-demo") : path.join(process.cwd(), ".data");
export const DB_FILE = path.join(DATA_DIR, "db.json");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

/* ------------------------------ Vercel Blob ------------------------------ */

const BLOB_DB_PATH = "corretor-demo/db.json";
export const BLOB_MEDIA_PREFIX = "corretor-demo/uploads/";

let accessPromise: Promise<"private" | "public"> | undefined;

/** O tipo de acesso é definido na criação do store. BLOB_ACCESS força; sem ele, tenta privado e cai para público. */
export function blobAccess(): Promise<"private" | "public"> {
  accessPromise ??= (async () => {
    const forced = process.env.BLOB_ACCESS?.trim().toLowerCase();
    if (forced === "private" || forced === "public") return forced;
    try {
      await put("corretor-demo/.probe", "ok", { access: "private", allowOverwrite: true, addRandomSuffix: false });
      return "private";
    } catch {
      return "public";
    }
  })();
  return accessPromise;
}

interface BlobDoc {
  db: MockDatabase;
  etag: string;
}

async function blobFetchDoc(): Promise<BlobDoc | null> {
  const access = await blobAccess();
  const res = await get(BLOB_DB_PATH, { access, useCache: false });
  if (!res || res.statusCode !== 200) return null;
  const db = JSON.parse(await new Response(res.stream).text()) as MockDatabase;
  return { db, etag: res.blob.etag };
}

async function blobReadDoc(): Promise<BlobDoc> {
  const found = await blobFetchDoc();
  if (found) return found;
  // Primeira vez: cria a partir do seed. Sem sobrescrever (outra instância pode ter criado ao mesmo tempo).
  try {
    await put(BLOB_DB_PATH, JSON.stringify(createSeedDatabase()), {
      access: await blobAccess(),
      allowOverwrite: false,
      addRandomSuffix: false,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
  } catch {
    /* já existe: lê abaixo */
  }
  const created = await blobFetchDoc();
  if (!created) throw new Error("Não foi possível ler o banco de demonstração no Vercel Blob.");
  return created;
}

async function blobWriteDoc(db: MockDatabase, etag: string): Promise<void> {
  await put(BLOB_DB_PATH, JSON.stringify(db), {
    access: await blobAccess(),
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 60,
    ifMatch: etag, // escrita otimista: se outra instância gravou antes, falha e tentamos de novo
  });
}

/** Cache curto na instância: uma página lê o banco várias vezes e cada leitura seria uma ida ao Blob. */
const BLOB_READ_TTL_MS = 1500;
let blobCache: { doc: BlobDoc; at: number } | undefined;

/* --------------------------------- Arquivo -------------------------------- */

async function ensureDatabase(): Promise<void> {
  if (existsSync(DB_FILE)) return;
  await mkdir(UPLOADS_DIR, { recursive: true });
  await writeAtomic(createSeedDatabase());
}

async function writeAtomic(db: MockDatabase): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const tmp = path.join(DATA_DIR, `db.${randomUUID()}.tmp`);
  await writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await rename(tmp, DB_FILE);
}

function checkVersion(db: MockDatabase): MockDatabase {
  if (db.version !== DB_VERSION) {
    throw new Error(
      `O banco de demonstração está na versão ${db.version}, mas o código espera a ${DB_VERSION}. Rode "npm run db:reset" (local) ou apague o arquivo corretor-demo/db.json do Blob.`,
    );
  }
  return db;
}

/* ---------------------------------- API ---------------------------------- */

export async function readDb(): Promise<MockDatabase> {
  if (DRIVER === "blob") {
    if (blobCache && Date.now() - blobCache.at < BLOB_READ_TTL_MS) return structuredClone(blobCache.doc.db);
    const doc = await blobReadDoc();
    blobCache = { doc, at: Date.now() };
    return structuredClone(checkVersion(doc.db));
  }
  await ensureDatabase();
  return checkVersion(JSON.parse(await readFile(DB_FILE, "utf8")) as MockDatabase);
}

/** Fila simples: garante que duas escritas nunca se intercalem dentro do mesmo processo. */
let queue: Promise<unknown> = Promise.resolve();

const MAX_BLOB_ATTEMPTS = 6;

/**
 * Lê o banco, aplica `fn` (que pode alterar `db` diretamente) e grava o resultado.
 * Retorna o valor devolvido por `fn`. No Blob, se outra instância gravou no meio, relê e reaplica `fn` (por isso `fn`
 * deve só transformar o `db` recebido, sem efeitos externos).
 */
export function mutateDb<T>(fn: (db: MockDatabase) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    if (DRIVER !== "blob") {
      const db = await readDb();
      const result = await fn(db);
      await writeAtomic(db);
      return result;
    }
    for (let attempt = 1; ; attempt++) {
      blobCache = undefined; // sempre parte do estado mais recente
      const doc = await blobReadDoc();
      const db = checkVersion(doc.db);
      const result = await fn(db);
      try {
        await blobWriteDoc(db, doc.etag);
        blobCache = undefined;
        return result;
      } catch (error) {
        if (!(error instanceof BlobPreconditionFailedError) || attempt >= MAX_BLOB_ATTEMPTS) throw error;
      }
    }
  });
  queue = run.catch(() => undefined);
  return run;
}

export function newId(prefix: string): string {
  return `${prefix}-${randomUUID()}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export { NotFoundError } from "../errors";
