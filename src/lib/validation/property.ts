import { z } from "zod";

import { PROPERTY_PURPOSES, PROPERTY_STATUSES, PROPERTY_TYPES, type PropertyInput } from "@/lib/data/types";

import { mediaItemSchema } from "./common";

const money = z.number().min(0, "Valor inválido.").max(1_000_000_000, "Valor alto demais.");
const count = z.number().int("Use um número inteiro.").min(0, "Valor inválido.").max(99, "Valor alto demais.");
const area = z.number().min(0, "Valor inválido.").max(100_000_000, "Valor alto demais.");

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const MAX_PROPERTY_PHOTOS = 30;

/** Formulário de imóvel do admin (Fase 6). Campos numéricos vêm do InputNumber (number | null). */
export const propertyFormSchema = z
  .object({
    title: z.string().trim().min(5, "Use pelo menos 5 caracteres.").max(120, "Use no máximo 120 caracteres."),
    slug: z
      .string()
      .trim()
      .min(3, "Use pelo menos 3 caracteres.")
      .max(96, "Use no máximo 96 caracteres.")
      .regex(SLUG_PATTERN, "Use só letras minúsculas sem acento, números e hífens."),
    code: z.string().trim().min(2, "Informe o código.").max(20, "Código muito longo."),
    description: z.string().trim().min(20, "Descreva o imóvel (mínimo de 20 caracteres).").max(5000, "Use no máximo 5.000 caracteres."),
    purpose: z.enum(PROPERTY_PURPOSES),
    type: z.enum(PROPERTY_TYPES),
    status: z.enum(PROPERTY_STATUSES),
    featured: z.boolean(),
    published: z.boolean(),
    price: z.number({ error: "Informe o preço." }).positive("Informe o preço.").max(1_000_000_000, "Valor alto demais."),
    previousPrice: money.nullable(),
    condoFee: money.nullable(),
    iptu: money.nullable(),
    city: z.string().trim().min(2, "Informe a cidade.").max(60, "Nome muito longo."),
    neighborhood: z.string().trim().min(2, "Informe o bairro.").max(60, "Nome muito longo."),
    addressPrivate: z.string().trim().max(200, "Use no máximo 200 caracteres."),
    bedrooms: count,
    suites: count,
    bathrooms: count,
    parking: count,
    areaBuilt: area,
    areaLand: area,
    amenities: z.array(z.string().trim().min(1).max(60, "Diferencial muito longo.")).max(40, "No máximo 40 diferenciais."),
    media: z.array(mediaItemSchema).max(MAX_PROPERTY_PHOTOS, `No máximo ${MAX_PROPERTY_PHOTOS} fotos.`),
    seoTitle: z.string().trim().max(70, "Use no máximo 70 caracteres."),
    seoDescription: z.string().trim().max(160, "Use no máximo 160 caracteres."),
  })
  .refine((d) => d.previousPrice === null || d.previousPrice > d.price, {
    path: ["previousPrice"],
    message: "O preço anterior precisa ser maior que o atual (ou deixe vazio).",
  })
  .refine((d) => d.suites <= d.bedrooms, { path: ["suites"], message: "Não pode haver mais suítes que quartos." });

export type PropertyFormValues = z.input<typeof propertyFormSchema>;
export type PropertyFormOutput = z.output<typeof propertyFormSchema>;

/** Campos de cada aba (para marcar a aba com erro e abrir a primeira inválida). */
export const PROPERTY_TABS = [
  { id: "basico", label: "Básico", fields: ["title", "slug", "code", "purpose", "type", "status", "description"] },
  { id: "valores", label: "Valores", fields: ["price", "previousPrice", "condoFee", "iptu"] },
  {
    id: "caracteristicas",
    label: "Características",
    fields: ["bedrooms", "suites", "bathrooms", "parking", "areaBuilt", "areaLand", "amenities"],
  },
  { id: "localizacao", label: "Localização", fields: ["city", "neighborhood", "addressPrivate"] },
  { id: "fotos", label: "Fotos", fields: ["media"] },
  { id: "seo", label: "SEO", fields: ["seoTitle", "seoDescription"] },
] as const satisfies readonly { id: string; label: string; fields: readonly (keyof PropertyFormValues)[] }[];

/** Formulário → dados do repositório. */
export function toPropertyInput(v: PropertyFormOutput): PropertyInput {
  return {
    title: v.title,
    slug: v.slug,
    code: v.code,
    description: v.description,
    purpose: v.purpose,
    type: v.type,
    status: v.status,
    featured: v.featured,
    published: v.published,
    price: v.price,
    previousPrice: v.previousPrice ?? undefined,
    condoFee: v.condoFee ?? undefined,
    iptu: v.iptu ?? undefined,
    city: v.city,
    neighborhood: v.neighborhood,
    addressPrivate: v.addressPrivate || undefined,
    bedrooms: v.bedrooms,
    suites: v.suites,
    bathrooms: v.bathrooms,
    parking: v.parking,
    areaBuilt: v.areaBuilt,
    areaLand: v.areaLand,
    amenities: [...new Set(v.amenities)],
    media: v.media,
    seo: { title: v.seoTitle || undefined, description: v.seoDescription || undefined },
  };
}

/** Imóvel (ou rascunho) → valores do formulário. */
export function toPropertyFormValues(p: PropertyInput): PropertyFormValues {
  return {
    title: p.title,
    slug: p.slug,
    code: p.code,
    description: p.description,
    purpose: p.purpose,
    type: p.type,
    status: p.status,
    featured: p.featured,
    published: p.published,
    price: p.price,
    previousPrice: p.previousPrice ?? null,
    condoFee: p.condoFee ?? null,
    iptu: p.iptu ?? null,
    city: p.city,
    neighborhood: p.neighborhood,
    addressPrivate: p.addressPrivate ?? "",
    bedrooms: p.bedrooms,
    suites: p.suites,
    bathrooms: p.bathrooms,
    parking: p.parking,
    areaBuilt: p.areaBuilt,
    areaLand: p.areaLand,
    amenities: p.amenities,
    media: p.media,
    seoTitle: p.seo.title ?? "",
    seoDescription: p.seo.description ?? "",
  };
}
