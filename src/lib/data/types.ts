/**
 * Tipos de domínio. Independentes do provedor (mock ou Supabase).
 * Datas sempre como string ISO 8601 (serializáveis entre servidor, cache e cliente).
 */

// ---------------------------------------------------------------- comuns

export type ISODateString = string;

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

/** Imagem de um imóvel, do corretor, do site ou de uma captação. */
export interface MediaItem {
  id: string;
  /** URL remota (Unsplash) ou interna (`/api/media/<id>`). */
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

/** Metadados de um arquivo enviado (o binário fica no storage do provedor). */
export interface StoredMedia {
  id: string;
  fileName: string;
  contentType: string;
  size: number;
  createdAt: ISODateString;
}

// ---------------------------------------------------------------- imóveis

export const PROPERTY_PURPOSES = ["venda", "aluguel"] as const;
export type PropertyPurpose = (typeof PROPERTY_PURPOSES)[number];

export const PROPERTY_TYPES = ["casa", "apartamento", "terreno", "comercial", "chacara", "rural"] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const PROPERTY_STATUSES = ["disponivel", "reservado", "vendido", "alugado"] as const;
export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];

export interface PropertySeo {
  title?: string;
  description?: string;
}

export interface Property {
  id: string;
  slug: string;
  /** Código de referência exibido ao cliente (ex.: "LF-0012"). */
  code: string;
  title: string;
  description: string;
  purpose: PropertyPurpose;
  type: PropertyType;
  status: PropertyStatus;
  featured: boolean;
  price: number;
  /** Preço anterior; quando maior que `price`, o imóvel está com preço reduzido. */
  previousPrice?: number;
  condoFee?: number;
  iptu?: number;
  city: string;
  neighborhood: string;
  /** Endereço completo. NUNCA sai do servidor nas rotas públicas. */
  addressPrivate?: string;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking: number;
  /** m² construídos. */
  areaBuilt: number;
  /** m² do terreno. */
  areaLand: number;
  amenities: string[];
  /** A ordem é a ordem da galeria; o primeiro item é a capa. */
  media: MediaItem[];
  seo: PropertySeo;
  published: boolean;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

/** Projeção segura para as rotas públicas. */
export type PublicProperty = Omit<Property, "addressPrivate">;

/** Dados de criação/edição vindos do admin. */
export type PropertyInput = Omit<Property, "id" | "createdAt" | "updatedAt">;

export const PROPERTY_SORTS = ["recentes", "menor-preco", "maior-preco", "maior-area"] as const;
export type PropertySort = (typeof PROPERTY_SORTS)[number];

export interface PropertyFilters {
  q?: string;
  purpose?: PropertyPurpose;
  type?: PropertyType;
  city?: string;
  neighborhood?: string;
  minBedrooms?: number;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  featured?: boolean;
  reduced?: boolean;
  sort?: PropertySort;
  page?: number;
  pageSize?: number;
}

export interface FacetCount<T extends string = string> {
  value: T;
  count: number;
}

export interface NumericRange {
  min: number;
  max: number;
}

/** Contagens por opção e limites numéricos (para filtros e o console de busca). */
export interface PropertyFacets {
  total: number;
  purposes: FacetCount<PropertyPurpose>[];
  types: FacetCount<PropertyType>[];
  cities: FacetCount[];
  /** Bairros agrupados por cidade. */
  neighborhoods: Record<string, FacetCount[]>;
  bedrooms: FacetCount[];
  price: NumericRange;
  area: NumericRange;
}

// ---------------------------------------------------------------- site

export const HOME_SECTION_IDS = [
  "hero",
  "marquee",
  "featured",
  "types",
  "neighborhoods",
  "opportunities",
  "broker",
  "how-it-works",
  "capture",
  "faq",
  "final-cta",
] as const;
export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

export interface HomeSection {
  id: HomeSectionId;
  visible: boolean;
  /** Rótulo pequeno acima do título. */
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Texto do botão principal da seção, quando houver. */
  ctaLabel?: string;
}

export interface HowItWorksStep {
  id: string;
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface Testimonial {
  id: string;
  name: string;
  /** Ex.: "Comprou um apartamento no Universitário". */
  context?: string;
  text: string;
  visible: boolean;
  /** Conteúdo de exemplo (seed). Nunca deve ser exibido como real. */
  isExample: boolean;
}

export interface BrokerProfile {
  name: string;
  photo?: MediaItem;
  creci: string;
  bio: string;
  quote: string;
  yearsOfExperience: number;
  /** Se vazio, o site calcula a partir dos imóveis publicados. */
  propertiesAnnounced?: number;
  /** Se vazio, o site calcula a partir dos bairros dos imóveis publicados. */
  neighborhoodsServed?: number;
}

export interface SiteContacts {
  /** Somente dígitos, com DDI e DDD (ex.: "5581999990000"). */
  whatsapp: string;
  phone: string;
  email: string;
  /** Usuário sem @. */
  instagram?: string;
}

export interface SiteTheme {
  primary: string;
  accent: string;
  background: string;
}

export interface SiteSeo {
  title: string;
  description: string;
  ogImage?: MediaItem;
}

export interface PrivacyPolicy {
  /** Markdown simples (títulos ##, parágrafos, listas e links). */
  content: string;
  updatedAt: ISODateString;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  logo?: MediaItem;
  favicon?: MediaItem;
  theme: SiteTheme;
  broker: BrokerProfile;
  contacts: SiteContacts;
  serviceHours: string;
  serviceRegion: string;
  cities: string[];
  /** A ordem do array é a ordem de exibição na home. */
  homeSections: HomeSection[];
  howItWorks: HowItWorksStep[];
  captureBenefits: string[];
  faq: FaqItem[];
  seo: SiteSeo;
  privacyPolicy: PrivacyPolicy;
  updatedAt: ISODateString;
}

// ---------------------------------------------------------------- leads e captações

export const LEAD_STATUSES = ["novo", "em-atendimento", "concluido"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface LeadSource {
  /** Caminho da página onde o contato foi feito. */
  page: string;
  propertyId?: string;
  propertyCode?: string;
}

export interface Lead {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  message: string;
  source: LeadSource;
  status: LeadStatus;
  notes: string;
  consent: boolean;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export type LeadInput = Pick<Lead, "name" | "email" | "phone" | "message" | "source" | "consent">;

export const CAPTURE_STATUSES = ["nova", "em-analise", "aprovada", "recusada", "convertida"] as const;
export type CaptureStatus = (typeof CAPTURE_STATUSES)[number];

export interface CaptureOwner {
  name: string;
  phone: string;
  email?: string;
  /** "proprietario" ou "representante". */
  relation: "proprietario" | "representante";
}

export interface CapturePropertyData {
  type: PropertyType;
  purpose: PropertyPurpose;
  city: string;
  neighborhood: string;
  /** Opcional e privado: visível só no admin. */
  address?: string;
  areaBuilt?: number;
  areaLand?: number;
  bedrooms?: number;
  bathrooms?: number;
  parking?: number;
  /** `null` = "a combinar". */
  expectedPrice: number | null;
  description: string;
}

export interface CaptureConsents {
  contact: boolean;
  dataProcessing: boolean;
}

export interface CaptureProposal {
  id: string;
  owner: CaptureOwner;
  property: CapturePropertyData;
  photos: MediaItem[];
  consents: CaptureConsents;
  status: CaptureStatus;
  notes: string;
  convertedPropertyId?: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export type CaptureInput = Pick<CaptureProposal, "owner" | "property" | "photos" | "consents">;

// ---------------------------------------------------------------- auth

export interface Session {
  email: string;
  name: string;
  expiresAt: ISODateString;
}
