import "server-only";

import { NotFoundError } from "../errors";
import { supabase, unwrap } from "./client";

interface DocRow<T> {
  id: string;
  status: string;
  created_at: string;
  data: T;
}

interface Doc {
  id: string;
  status: string;
  createdAt: string;
}

/**
 * Tabela de documentos (leads e captações): colunas `id`, `status`, `created_at` + o objeto inteiro em `data` (jsonb).
 * `status` e `created_at` ficam fora do jsonb só para filtrar e ordenar com índice.
 */
export function createDocStore<T extends Doc>(table: string, label: string) {
  return {
    async list(status?: string): Promise<T[]> {
      let query = supabase().from(table).select("data").order("created_at", { ascending: false });
      if (status) query = query.eq("status", status);
      return unwrap(await query, `${table}.list`).map((row: { data: T }) => row.data);
    },

    async get(id: string): Promise<T | null> {
      const row = unwrap(await supabase().from(table).select("data").eq("id", id).maybeSingle(), `${table}.get`) as
        | { data: T }
        | null;
      return row?.data ?? null;
    },

    async insert(doc: T): Promise<T> {
      const row: DocRow<T> = { id: doc.id, status: doc.status, created_at: doc.createdAt, data: doc };
      unwrap(await supabase().from(table).insert(row), `${table}.insert`);
      return doc;
    },

    async patch(id: string, changes: Partial<T>): Promise<T> {
      const current = await this.get(id);
      if (!current) throw new NotFoundError(label, id);
      const next: T = { ...current, ...changes };
      unwrap(await supabase().from(table).update({ status: next.status, data: next }).eq("id", id), `${table}.update`);
      return next;
    },

    async remove(id: string): Promise<void> {
      unwrap(await supabase().from(table).delete().eq("id", id), `${table}.delete`);
    },

    async count(status: string): Promise<number> {
      const { count, error } = await supabase().from(table).select("id", { count: "exact", head: true }).eq("status", status);
      if (error) throw new Error(`Supabase (${table}.count): ${error.message}`);
      return count ?? 0;
    },
  };
}
