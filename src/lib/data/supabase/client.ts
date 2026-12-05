import "server-only";

import { createClient, type PostgrestError, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

/**
 * Cliente do Supabase com a service role key (só no servidor; ela ignora o RLS).
 * Todo acesso a dados passa por aqui, depois de `requireSession()` (admin) ou pelas leituras públicas com projeção
 * (`addressPrivate` nunca sai). As tabelas têm RLS ligado e nenhuma política, então a chave anônima não lê nada.
 */
export function supabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    throw new Error("Supabase não configurado: defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local.");
  }
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

/** Lança um erro legível quando a consulta falha; devolve os dados quando deu certo. */
export function unwrap<T>(result: { data: T | null; error: PostgrestError | null }, context: string): T {
  if (result.error) throw new Error(`Supabase (${context}): ${result.error.message}`);
  return result.data as T;
}

export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

/** Bucket privado dos uploads (fotos de imóveis, corretor, logo e captações). */
export const MEDIA_BUCKET = "media";
