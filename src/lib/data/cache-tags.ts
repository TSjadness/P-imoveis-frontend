/** Tags de cache das leituras públicas. Invalide com updateTag() nas Server Actions. */
export const CACHE_TAGS = {
  settings: "settings",
  properties: "properties",
  testimonials: "testimonials",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];
