import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "./cache-tags";
import { getData } from "./index";
import type { PropertyFilters } from "./types";

/*
 * Leituras públicas com cache (Cache Components do Next 16).
 * Entram no shell estático e são invalidadas por tag após cada mutação no admin.
 * Os resultados são objetos simples (serializáveis), como o "use cache" exige.
 */

export async function getSiteSettings() {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.settings);
  return getData().settings.get();
}

export async function getPublicProperties() {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.properties);
  return getData().properties.listPublic();
}

export async function getPublicPropertyBySlug(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.properties);
  return getData().properties.getPublicBySlug(slug);
}

export async function searchPublicProperties(filters: PropertyFilters) {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.properties);
  return getData().properties.searchPublic(filters);
}

export async function getPropertyFacets(filters: PropertyFilters = {}) {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.properties);
  return getData().properties.getFacets(filters);
}

export async function getRelatedProperties(slug: string, limit = 4) {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.properties);
  const { properties } = getData();
  const base = await properties.getPublicBySlug(slug);
  return base ? properties.listRelated(base, limit) : [];
}

export async function getPublicTestimonials() {
  "use cache";
  cacheLife("max");
  cacheTag(CACHE_TAGS.testimonials);
  return getData().settings.listPublicTestimonials();
}
