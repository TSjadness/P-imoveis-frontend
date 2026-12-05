import { coverOf } from "@/components/property/property-media";
import type { MediaItem, PublicProperty } from "@/lib/data/types";

/** Só o que a página de favoritos precisa (leve para ir ao navegador, sem descrição nem fotos extras). */
export type FavoriteItem = Pick<
  PublicProperty,
  | "id"
  | "slug"
  | "code"
  | "title"
  | "purpose"
  | "type"
  | "status"
  | "featured"
  | "price"
  | "previousPrice"
  | "city"
  | "neighborhood"
  | "bedrooms"
  | "bathrooms"
  | "parking"
  | "suites"
  | "areaBuilt"
  | "areaLand"
> & { cover?: MediaItem };

export function toFavoriteItem(p: PublicProperty): FavoriteItem {
  return {
    id: p.id,
    slug: p.slug,
    code: p.code,
    title: p.title,
    purpose: p.purpose,
    type: p.type,
    status: p.status,
    featured: p.featured,
    price: p.price,
    previousPrice: p.previousPrice,
    city: p.city,
    neighborhood: p.neighborhood,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    parking: p.parking,
    suites: p.suites,
    areaBuilt: p.areaBuilt,
    areaLand: p.areaLand,
    cover: coverOf(p),
  };
}
