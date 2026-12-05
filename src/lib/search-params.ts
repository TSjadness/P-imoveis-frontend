import {
  PROPERTY_PURPOSES,
  PROPERTY_SORTS,
  PROPERTY_TYPES,
  type PropertyFilters,
  type PropertyPurpose,
  type PropertySort,
  type PropertyType,
} from "@/lib/data/types";

/**
 * Contrato da URL do catálogo (/imoveis). Nomes em português porque aparecem para o usuário
 * em links compartilhados: /imoveis?finalidade=venda&tipo=casa&cidade=Caruaru&precoMax=500000
 */
export const SEARCH_PARAM_KEYS = {
  q: "q",
  purpose: "finalidade",
  type: "tipo",
  city: "cidade",
  neighborhood: "bairro",
  minBedrooms: "quartos",
  minPrice: "precoMin",
  maxPrice: "precoMax",
  minArea: "areaMin",
  maxArea: "areaMax",
  sort: "ordem",
  page: "pagina",
} as const satisfies Partial<Record<keyof PropertyFilters, string>>;

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  return v?.trim() ? v.trim() : undefined;
}

function positiveNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

function oneOf<T extends string>(list: readonly T[], value: string | undefined): T | undefined {
  return list.find((item) => item === value);
}

/** Lê os filtros da URL, descartando valores inválidos. */
export function parseSearchParams(params: RawParams | URLSearchParams): PropertyFilters {
  const get = (key: string) =>
    params instanceof URLSearchParams ? (params.get(key) ?? undefined) : first(params[key]);
  const k = SEARCH_PARAM_KEYS;

  const filters: PropertyFilters = {
    q: get(k.q)?.slice(0, 80),
    purpose: oneOf<PropertyPurpose>(PROPERTY_PURPOSES, get(k.purpose)),
    type: oneOf<PropertyType>(PROPERTY_TYPES, get(k.type)),
    city: get(k.city)?.slice(0, 80),
    neighborhood: get(k.neighborhood)?.slice(0, 80),
    minBedrooms: positiveNumber(get(k.minBedrooms)),
    minPrice: positiveNumber(get(k.minPrice)),
    maxPrice: positiveNumber(get(k.maxPrice)),
    minArea: positiveNumber(get(k.minArea)),
    maxArea: positiveNumber(get(k.maxArea)),
    sort: oneOf<PropertySort>(PROPERTY_SORTS, get(k.sort)),
    page: positiveNumber(get(k.page)),
  };

  return Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined)) as PropertyFilters;
}

/** Monta a query string (sem "?") a partir dos filtros; omite valores vazios e padrões. */
export function toSearchParams(filters: PropertyFilters): URLSearchParams {
  const params = new URLSearchParams();
  for (const [field, key] of Object.entries(SEARCH_PARAM_KEYS) as [keyof typeof SEARCH_PARAM_KEYS, string][]) {
    const value = filters[field];
    if (value === undefined || value === "") continue;
    if (field === "sort" && value === "recentes") continue;
    if (field === "page" && value === 1) continue;
    params.set(key, String(value));
  }
  return params;
}

export function catalogHref(filters: PropertyFilters = {}): string {
  const qs = toSearchParams(filters).toString();
  return qs ? `/imoveis?${qs}` : "/imoveis";
}
