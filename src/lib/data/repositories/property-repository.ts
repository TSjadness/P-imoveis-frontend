import type {
  Paginated,
  Property,
  PropertyFacets,
  PropertyFilters,
  PropertyInput,
  PublicProperty,
} from "../types";

/**
 * Imóveis. Métodos `*Public*` só enxergam imóveis publicados e NUNCA retornam `addressPrivate`
 * (a projeção é feita aqui, não na tela).
 */
export interface PropertyRepository {
  // ---- público
  searchPublic(filters: PropertyFilters): Promise<Paginated<PublicProperty>>;
  listPublic(): Promise<PublicProperty[]>;
  getPublicBySlug(slug: string): Promise<PublicProperty | null>;
  getFacets(filters?: PropertyFilters): Promise<PropertyFacets>;
  listRelated(property: PublicProperty, limit: number): Promise<PublicProperty[]>;

  // ---- admin
  listAll(): Promise<Property[]>;
  getById(id: string): Promise<Property | null>;
  isSlugAvailable(slug: string, ignoreId?: string): Promise<boolean>;
  nextCode(): Promise<string>;
  create(input: PropertyInput): Promise<Property>;
  update(id: string, input: PropertyInput): Promise<Property>;
  patch(id: string, changes: Partial<PropertyInput>): Promise<Property>;
  duplicate(id: string): Promise<Property>;
  remove(id: string): Promise<void>;
}
