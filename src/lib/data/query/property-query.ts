/**
 * Filtro, ordenação, paginação e facetas de imóveis em memória.
 * Puro (sem I/O): usado pelo provedor mock. No Supabase, a mesma semântica vira SQL.
 */
import type {
  FacetCount,
  Paginated,
  PropertyFacets,
  PropertyFilters,
  PropertyPurpose,
  PropertyType,
  PublicProperty,
} from "../types";
import { PROPERTY_PURPOSES, PROPERTY_TYPES } from "../types";

export const DEFAULT_PAGE_SIZE = 10;

/** Remove acentos e caixa para busca textual. */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export function isPriceReduced(p: Pick<PublicProperty, "price" | "previousPrice">): boolean {
  return typeof p.previousPrice === "number" && p.previousPrice > p.price;
}

/** Área usada em filtros e ordenação: construída, ou do terreno quando não há construção. */
export function effectiveArea(p: Pick<PublicProperty, "areaBuilt" | "areaLand">): number {
  return p.areaBuilt > 0 ? p.areaBuilt : p.areaLand;
}

type FilterKey = keyof Omit<PropertyFilters, "sort" | "page" | "pageSize">;

function matches(p: PublicProperty, f: PropertyFilters, ignore?: FilterKey): boolean {
  const skip = (key: FilterKey) => key === ignore;

  if (!skip("q") && f.q) {
    const terms = normalizeText(f.q).split(/\s+/).filter(Boolean);
    const haystack = normalizeText(
      [p.title, p.code, p.neighborhood, p.city, p.type, p.description, ...p.amenities].join(" "),
    );
    if (!terms.every((t) => haystack.includes(t))) return false;
  }
  if (!skip("purpose") && f.purpose && p.purpose !== f.purpose) return false;
  if (!skip("type") && f.type && p.type !== f.type) return false;
  if (!skip("city") && f.city && p.city !== f.city) return false;
  if (!skip("neighborhood") && f.neighborhood && p.neighborhood !== f.neighborhood) return false;
  if (!skip("minBedrooms") && f.minBedrooms && p.bedrooms < f.minBedrooms) return false;
  if (!skip("minPrice") && f.minPrice !== undefined && p.price < f.minPrice) return false;
  if (!skip("maxPrice") && f.maxPrice !== undefined && p.price > f.maxPrice) return false;
  const area = effectiveArea(p);
  if (!skip("minArea") && f.minArea !== undefined && area < f.minArea) return false;
  if (!skip("maxArea") && f.maxArea !== undefined && area > f.maxArea) return false;
  if (!skip("featured") && f.featured && !p.featured) return false;
  if (!skip("reduced") && f.reduced && !isPriceReduced(p)) return false;
  return true;
}

/** Vendidos/alugados vão para o fim, mas continuam no catálogo (com selo). */
function availabilityRank(p: PublicProperty): number {
  return p.status === "vendido" || p.status === "alugado" ? 1 : 0;
}

export function sortProperties(items: PublicProperty[], sort: PropertyFilters["sort"]): PublicProperty[] {
  const sorted = [...items];
  sorted.sort((a, b) => {
    const rank = availabilityRank(a) - availabilityRank(b);
    if (rank !== 0) return rank;
    switch (sort) {
      case "menor-preco":
        return a.price - b.price;
      case "maior-preco":
        return b.price - a.price;
      case "maior-area":
        return effectiveArea(b) - effectiveArea(a);
      case "recentes":
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });
  return sorted;
}

export function filterProperties(items: PublicProperty[], filters: PropertyFilters): PublicProperty[] {
  return items.filter((p) => matches(p, filters));
}

export function paginate<T>(items: T[], page = 1, pageSize = DEFAULT_PAGE_SIZE): Paginated<T> {
  const size = Math.max(1, Math.min(pageSize, 60));
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, Math.trunc(page)), pageCount);
  const start = (current - 1) * size;
  return {
    items: items.slice(start, start + size),
    total: items.length,
    page: current,
    pageSize: size,
    pageCount,
  };
}

export function searchProperties(items: PublicProperty[], filters: PropertyFilters): Paginated<PublicProperty> {
  const filtered = sortProperties(filterProperties(items, filters), filters.sort);
  return paginate(filtered, filters.page, filters.pageSize);
}

function countBy<T extends string>(items: PublicProperty[], pick: (p: PublicProperty) => T): FacetCount<T>[] {
  const counts = new Map<T, number>();
  for (const item of items) {
    const key = pick(item);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].map(([value, count]) => ({ value, count }));
}

function withAll<T extends string>(all: readonly T[], counts: FacetCount<T>[]): FacetCount<T>[] {
  return all.map((value) => ({ value, count: counts.find((c) => c.value === value)?.count ?? 0 }));
}

function range(values: number[]): { min: number; max: number } {
  if (values.length === 0) return { min: 0, max: 0 };
  return { min: Math.min(...values), max: Math.max(...values) };
}

/**
 * Facetas "disjuntivas": a contagem de cada opção considera todos os outros filtros ativos,
 * menos o da própria dimensão (assim o usuário vê quantos resultados teria ao trocar a opção).
 * Os limites de preço (por finalidade) e de área vêm de todos os publicados, para o slider não "encolher".
 */
export function buildFacets(items: PublicProperty[], filters: PropertyFilters = {}): PropertyFacets {
  const without = (key: FilterKey) => items.filter((p) => matches(p, filters, key));

  const purposes = withAll<PropertyPurpose>(PROPERTY_PURPOSES, countBy(without("purpose"), (p) => p.purpose));
  const types = withAll<PropertyType>(PROPERTY_TYPES, countBy(without("type"), (p) => p.type));

  const forCity = without("city");
  const cities = countBy(forCity, (p) => p.city).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));

  const neighborhoods: Record<string, FacetCount[]> = {};
  for (const city of new Set(items.map((p) => p.city))) {
    const inCity = without("neighborhood").filter((p) => p.city === city);
    neighborhoods[city] = countBy(inCity, (p) => p.neighborhood).sort((a, b) => a.value.localeCompare(b.value, "pt-BR"));
  }

  const forBedrooms = without("minBedrooms");
  const bedrooms = [1, 2, 3, 4].map((n) => ({
    value: String(n),
    count: forBedrooms.filter((p) => p.bedrooms >= n).length,
  }));

  return {
    total: filterProperties(items, filters).length,
    purposes,
    types,
    cities,
    neighborhoods,
    bedrooms,
    // Limites do slider: só dependem da finalidade (aluguel e venda têm escalas muito diferentes).
    price: range(items.filter((p) => !filters.purpose || p.purpose === filters.purpose).map((p) => p.price)),
    area: range(items.map(effectiveArea).filter((a) => a > 0)),
  };
}

/** Relacionados: mesmo tipo e/ou bairro, priorizando quem bate nos dois. */
export function relatedProperties(items: PublicProperty[], base: PublicProperty, limit: number): PublicProperty[] {
  return items
    .filter((p) => p.id !== base.id && (p.type === base.type || p.neighborhood === base.neighborhood))
    .map((p) => ({
      p,
      score:
        (p.type === base.type ? 2 : 0) +
        (p.neighborhood === base.neighborhood ? 2 : 0) +
        (p.purpose === base.purpose ? 1 : 0) +
        (availabilityRank(p) === 0 ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ p }) => p);
}
