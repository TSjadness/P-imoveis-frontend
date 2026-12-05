import "server-only";

import {
  buildFacets,
  relatedProperties,
  searchProperties,
  sortProperties,
} from "../query/property-query";
import type { PropertyRepository } from "../repositories";
import type { Property, PropertyInput, PublicProperty } from "../types";
import { mutateDb, newId, NotFoundError, nowIso, readDb } from "./db";

/** Projeção pública: remove o endereço privado. */
function toPublic(property: Property): PublicProperty {
  const { addressPrivate, ...rest } = property;
  void addressPrivate;
  return rest;
}

async function publishedProperties(): Promise<PublicProperty[]> {
  const db = await readDb();
  return db.properties.filter((p) => p.published).map(toPublic);
}

function findIndexOrThrow(properties: Property[], id: string): number {
  const index = properties.findIndex((p) => p.id === id);
  if (index === -1) throw new NotFoundError("Imóvel", id);
  return index;
}

function codeNumber(code: string): number {
  const match = /(\d+)$/.exec(code);
  return match ? Number(match[1]) : 0;
}

function formatCode(n: number): string {
  return `LF-${String(n).padStart(4, "0")}`;
}

function uniqueSlug(properties: Property[], base: string): string {
  const taken = new Set(properties.map((p) => p.slug));
  if (!taken.has(base)) return base;
  let i = 2;
  while (taken.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}

export const mockPropertyRepository: PropertyRepository = {
  async searchPublic(filters) {
    return searchProperties(await publishedProperties(), filters);
  },

  async listPublic() {
    return sortProperties(await publishedProperties(), "recentes");
  },

  async getPublicBySlug(slug) {
    const items = await publishedProperties();
    return items.find((p) => p.slug === slug) ?? null;
  },

  async getFacets(filters) {
    return buildFacets(await publishedProperties(), filters);
  },

  async listRelated(property, limit) {
    return relatedProperties(await publishedProperties(), property, limit);
  },

  async listAll() {
    const db = await readDb();
    return [...db.properties].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async getById(id) {
    const db = await readDb();
    return db.properties.find((p) => p.id === id) ?? null;
  },

  async isSlugAvailable(slug, ignoreId) {
    const db = await readDb();
    return !db.properties.some((p) => p.slug === slug && p.id !== ignoreId);
  },

  async nextCode() {
    const db = await readDb();
    const max = db.properties.reduce((acc, p) => Math.max(acc, codeNumber(p.code)), 0);
    return formatCode(max + 1);
  },

  create(input: PropertyInput) {
    return mutateDb((db) => {
      const now = nowIso();
      const property: Property = { ...input, id: newId("prop"), createdAt: now, updatedAt: now };
      db.properties.push(property);
      return property;
    });
  },

  update(id, input) {
    return mutateDb((db) => {
      const index = findIndexOrThrow(db.properties, id);
      const current = db.properties[index];
      const updated: Property = { ...input, id, createdAt: current.createdAt, updatedAt: nowIso() };
      db.properties[index] = updated;
      return updated;
    });
  },

  patch(id, changes) {
    return mutateDb((db) => {
      const index = findIndexOrThrow(db.properties, id);
      const updated: Property = { ...db.properties[index], ...changes, id, updatedAt: nowIso() };
      db.properties[index] = updated;
      return updated;
    });
  },

  duplicate(id) {
    return mutateDb((db) => {
      const source = db.properties[findIndexOrThrow(db.properties, id)];
      const max = db.properties.reduce((acc, p) => Math.max(acc, codeNumber(p.code)), 0);
      const now = nowIso();
      const copy: Property = {
        ...structuredClone(source),
        id: newId("prop"),
        code: formatCode(max + 1),
        slug: uniqueSlug(db.properties, `${source.slug}-copia`),
        title: `${source.title} (cópia)`,
        featured: false,
        published: false,
        createdAt: now,
        updatedAt: now,
      };
      db.properties.push(copy);
      return copy;
    });
  },

  async remove(id) {
    await mutateDb((db) => {
      db.properties.splice(findIndexOrThrow(db.properties, id), 1);
    });
  },
};
