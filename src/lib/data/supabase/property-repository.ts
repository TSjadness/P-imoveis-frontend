import "server-only";

import { NotFoundError } from "../errors";
import { buildFacets, relatedProperties, searchProperties, sortProperties } from "../query/property-query";
import type { PropertyRepository } from "../repositories";
import type { Property, PropertyInput, PublicProperty } from "../types";
import { newId, nowIso, supabase, unwrap } from "./client";

/**
 * Tabela `properties`: o imóvel público inteiro em `data` (jsonb) + colunas para filtrar/ordenar.
 * O endereço privado fica em `address_private`, FORA do jsonb: as leituras públicas só selecionam `data`.
 */
interface PropertyRow {
  id: string;
  slug: string;
  code: string;
  published: boolean;
  address_private: string | null;
  data: PublicProperty;
  created_at: string;
  updated_at: string;
}

function toPublic(property: Property): PublicProperty {
  const { addressPrivate, ...rest } = property;
  void addressPrivate;
  return rest;
}

function toRow(property: Property): PropertyRow {
  return {
    id: property.id,
    slug: property.slug,
    code: property.code,
    published: property.published,
    address_private: property.addressPrivate?.trim() || null,
    data: toPublic(property),
    created_at: property.createdAt,
    updated_at: property.updatedAt,
  };
}

function fromRow(row: PropertyRow): Property {
  return row.address_private ? { ...row.data, addressPrivate: row.address_private } : { ...row.data };
}

async function publishedProperties(): Promise<PublicProperty[]> {
  const rows = unwrap(await supabase().from("properties").select("data").eq("published", true), "properties.published");
  return rows.map((row: { data: PublicProperty }) => row.data);
}

async function allRows(): Promise<PropertyRow[]> {
  return unwrap(await supabase().from("properties").select("*"), "properties.all") as PropertyRow[];
}

function codeNumber(code: string): number {
  const match = /(\d+)$/.exec(code);
  return match ? Number(match[1]) : 0;
}

function nextCodeFrom(rows: Pick<PropertyRow, "code">[]): string {
  const next = rows.reduce((max, r) => Math.max(max, codeNumber(r.code)), 0) + 1;
  return `LF-${String(next).padStart(4, "0")}`;
}

async function requireProperty(id: string): Promise<Property> {
  const row = unwrap(await supabase().from("properties").select("*").eq("id", id).maybeSingle(), "properties.get") as
    | PropertyRow
    | null;
  if (!row) throw new NotFoundError("Imóvel", id);
  return fromRow(row);
}

async function save(property: Property): Promise<Property> {
  unwrap(await supabase().from("properties").upsert(toRow(property)), "properties.save");
  return property;
}

export const supabasePropertyRepository: PropertyRepository = {
  async searchPublic(filters) {
    return searchProperties(await publishedProperties(), filters);
  },

  async listPublic() {
    return sortProperties(await publishedProperties(), "recentes");
  },

  async getPublicBySlug(slug) {
    const row = unwrap(
      await supabase().from("properties").select("data").eq("slug", slug).eq("published", true).maybeSingle(),
      "properties.slug",
    ) as { data: PublicProperty } | null;
    return row?.data ?? null;
  },

  async getFacets(filters) {
    return buildFacets(await publishedProperties(), filters);
  },

  async listRelated(property, limit) {
    return relatedProperties(await publishedProperties(), property, limit);
  },

  async listAll() {
    const rows = await allRows();
    return rows.map(fromRow).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async getById(id) {
    const row = unwrap(await supabase().from("properties").select("*").eq("id", id).maybeSingle(), "properties.get") as
      | PropertyRow
      | null;
    return row ? fromRow(row) : null;
  },

  async isSlugAvailable(slug, ignoreId) {
    let query = supabase().from("properties").select("id").eq("slug", slug);
    if (ignoreId) query = query.neq("id", ignoreId);
    return unwrap(await query.limit(1), "properties.slug-available").length === 0;
  },

  async nextCode() {
    const rows = unwrap(await supabase().from("properties").select("code"), "properties.codes") as { code: string }[];
    return nextCodeFrom(rows);
  },

  create(input: PropertyInput) {
    const now = nowIso();
    return save({ ...input, id: newId("prop"), createdAt: now, updatedAt: now });
  },

  async update(id, input) {
    const current = await requireProperty(id);
    return save({ ...input, id, createdAt: current.createdAt, updatedAt: nowIso() });
  },

  async patch(id, changes) {
    const current = await requireProperty(id);
    return save({ ...current, ...changes, id, updatedAt: nowIso() });
  },

  async duplicate(id) {
    const source = await requireProperty(id);
    const rows = await allRows();
    const taken = new Set(rows.map((r) => r.slug));
    const base = `${source.slug}-copia`;
    let slug = base;
    for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
    const now = nowIso();
    return save({
      ...structuredClone(source),
      id: newId("prop"),
      code: nextCodeFrom(rows),
      slug,
      title: `${source.title} (cópia)`,
      featured: false,
      published: false,
      createdAt: now,
      updatedAt: now,
    });
  },

  async remove(id) {
    await requireProperty(id);
    unwrap(await supabase().from("properties").delete().eq("id", id), "properties.delete");
  },
};
