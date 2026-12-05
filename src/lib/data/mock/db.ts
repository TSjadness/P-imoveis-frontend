import "server-only";

import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { createSeedDatabase, DB_VERSION, type MockDatabase } from "./seed";

export const DATA_DIR = path.join(process.cwd(), ".data");
export const DB_FILE = path.join(DATA_DIR, "db.json");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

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

export async function readDb(): Promise<MockDatabase> {
  await ensureDatabase();
  const raw = await readFile(DB_FILE, "utf8");
  const db = JSON.parse(raw) as MockDatabase;
  if (db.version !== DB_VERSION) {
    throw new Error(
      `.data/db.json está na versão ${db.version}, mas o código espera a ${DB_VERSION}. Rode "npm run db:reset".`,
    );
  }
  return db;
}

/** Fila simples: garante que duas escritas nunca se intercalem dentro do mesmo processo. */
let queue: Promise<unknown> = Promise.resolve();

/**
 * Lê o banco, aplica `fn` (que pode alterar `db` diretamente) e grava o resultado.
 * Retorna o valor devolvido por `fn`.
 */
export function mutateDb<T>(fn: (db: MockDatabase) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await readDb();
    const result = await fn(db);
    await writeAtomic(db);
    return result;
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
