import { z } from "zod";

import { HOME_SECTION_IDS } from "@/lib/data/types";

import { mediaItemSchema, onlyDigits } from "./common";

/*
 * Configurações do site (Fase 7): um schema por aba do /admin/site.
 * Cada aba salva só a sua parte de SiteSettings.
 */

const text = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .min(min, min <= 1 ? `Informe ${label}.` : `${label}: mínimo de ${min} caracteres.`)
    .max(max, `${label}: máximo de ${max} caracteres.`);
const optionalText = (max: number, label: string) => z.string().trim().max(max, `${label}: máximo de ${max} caracteres.`);
const hexColor = z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, "Use uma cor no formato #RRGGBB.");
const nullableMedia = mediaItemSchema.nullable();

export const identitySchema = z.object({
  siteName: text(2, 60, "o nome do site"),
  tagline: optionalText(140, "Frase de apresentação"),
  logo: nullableMedia,
  favicon: nullableMedia,
  theme: z.object({ primary: hexColor, accent: hexColor, background: hexColor }),
});

export const brokerSchema = z.object({
  name: text(2, 80, "o nome"),
  photo: nullableMedia,
  creci: text(3, 40, "o CRECI"),
  bio: optionalText(2000, "Biografia"),
  quote: optionalText(200, "Frase"),
  yearsOfExperience: z.number().int("Use um número inteiro.").min(0, "Valor inválido.").max(80, "Valor alto demais."),
  propertiesAnnounced: z.number().int().min(0).max(100_000).nullable(),
  neighborhoodsServed: z.number().int().min(0).max(10_000).nullable(),
});

export const contactsSchema = z.object({
  whatsapp: z
    .string()
    .trim()
    .refine((v) => onlyDigits(v).length >= 10 && onlyDigits(v).length <= 13, "Informe o WhatsApp com DDD (ex.: 81 90000-0000)."),
  phone: text(8, 24, "o telefone"),
  email: z.string().trim().pipe(z.email("Informe um e-mail válido.")),
  instagram: z
    .string()
    .trim()
    .transform((v) => v.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, ""))
    .refine((v) => v === "" || /^[A-Za-z0-9._]{1,30}$/.test(v), "Use só o nome de usuário (letras, números, ponto e _)."),
  serviceHours: text(3, 140, "o horário"),
  serviceRegion: text(3, 200, "a região"),
  cities: z
    .array(z.string().trim().min(2).max(60))
    .min(1, "Informe ao menos uma cidade.")
    .max(20, "No máximo 20 cidades."),
});

export const homeSectionSchema = z.object({
  id: z.enum(HOME_SECTION_IDS),
  visible: z.boolean(),
  eyebrow: optionalText(60, "Rótulo"),
  title: text(2, 140, "o título"),
  subtitle: optionalText(300, "Subtítulo"),
  ctaLabel: optionalText(40, "Texto do botão"),
});

export const homeSchema = z.object({
  homeSections: z
    .array(homeSectionSchema)
    .refine(
      (list) => list.length === HOME_SECTION_IDS.length && HOME_SECTION_IDS.every((id) => list.some((s) => s.id === id)),
      "A lista de seções está incompleta. Recarregue a página.",
    ),
  howItWorks: z
    .array(z.object({ id: z.string().min(1).max(60), title: text(2, 60, "o título da etapa"), description: text(5, 240, "a descrição da etapa") }))
    .max(6, "No máximo 6 etapas."),
  captureBenefits: z.array(z.object({ value: text(3, 120, "o benefício") })).max(8, "No máximo 8 benefícios."),
});

export const faqSchema = z.object({
  faq: z
    .array(z.object({ id: z.string().min(1).max(60), question: text(5, 160, "a pergunta"), answer: text(5, 1200, "a resposta") }))
    .max(30, "No máximo 30 perguntas."),
});

export const seoSchema = z.object({
  title: text(5, 70, "o título"),
  description: text(20, 160, "a descrição"),
  ogImage: nullableMedia,
});

export const privacySchema = z.object({
  content: text(50, 30_000, "o texto da política"),
});

export const testimonialSchema = z
  .object({
    id: z.string().max(80).optional(),
    name: text(2, 80, "o nome"),
    context: optionalText(120, "Contexto"),
    text: text(10, 800, "o depoimento"),
    /** O corretor confirma que é real e autorizado (desmarca o "exemplo"). */
    authorized: z.boolean(),
    visible: z.boolean(),
  })
  .refine((t) => !t.visible || t.authorized, {
    path: ["visible"],
    message: "Só depoimentos reais e autorizados podem aparecer no site.",
  });

export type IdentityValues = z.input<typeof identitySchema>;
export type BrokerValues = z.input<typeof brokerSchema>;
export type ContactsValues = z.input<typeof contactsSchema>;
export type HomeValues = z.input<typeof homeSchema>;
export type FaqValues = z.input<typeof faqSchema>;
export type SeoValues = z.input<typeof seoSchema>;
export type PrivacyValues = z.input<typeof privacySchema>;
export type TestimonialValues = z.input<typeof testimonialSchema>;

export const SETTINGS_SECTIONS = ["identity", "broker", "contacts", "home", "faq", "seo", "privacy"] as const;
export type SettingsSection = (typeof SETTINGS_SECTIONS)[number];
