import "server-only";

import { mockProvider } from "./mock";
import type { DataProvider } from "./repositories";
import { createSupabaseProvider } from "./supabase";

export type { DataProvider } from "./repositories";
export * from "./types";
export { CACHE_TAGS } from "./cache-tags";

type ProviderName = "mock" | "supabase";

function providerName(): ProviderName {
  const value = process.env.DATA_PROVIDER ?? "mock";
  if (value === "mock" || value === "supabase") return value;
  throw new Error(`DATA_PROVIDER inválido: "${value}". Use "mock" ou "supabase".`);
}

let instance: DataProvider | undefined;

/**
 * Repositórios ativos. Use nas Server Actions e no admin.
 * Para leituras públicas, prefira as funções com cache de `@/lib/data/queries`.
 */
export function getData(): DataProvider {
  instance ??= providerName() === "supabase" ? createSupabaseProvider() : mockProvider;
  return instance;
}
