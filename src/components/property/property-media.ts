import type { MediaItem, PublicProperty } from "@/lib/data/types";

export function coverOf(property: Pick<PublicProperty, "media">): MediaItem | undefined {
  return property.media[0];
}

export function secondaryOf(property: Pick<PublicProperty, "media">): MediaItem | undefined {
  return property.media[1];
}

export function propertyHref(property: Pick<PublicProperty, "slug">): string {
  return `/imoveis/${property.slug}`;
}

export function isUnavailable(property: Pick<PublicProperty, "status">): boolean {
  return property.status === "vendido" || property.status === "alugado";
}
