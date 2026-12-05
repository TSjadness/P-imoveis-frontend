import { z } from "zod";

import { PROPERTY_PURPOSES, PROPERTY_TYPES } from "@/lib/data/types";

import { nameField, optionalCount, optionalEmailField, optionalMoney, phoneField, requiredConsent } from "./common";

/** Regras das fotos do formulário "Anuncie". */
export const CAPTURE_PHOTOS = {
  max: 6,
  maxBytes: 8 * 1024 * 1024,
  types: ["image/jpeg", "image/png", "image/webp", "image/avif"] as readonly string[],
  accept: ".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif",
} as const;

/** Campos de texto do formulário "Anuncie" (as fotos seguem à parte, no FormData). */
export const captureSchema = z
  .object({
    owner: z.object({
      name: nameField,
      phone: phoneField,
      email: optionalEmailField,
      relation: z.enum(["proprietario", "representante"], { error: "Escolha uma opção." }),
    }),
    property: z.object({
      purpose: z.enum(PROPERTY_PURPOSES, { error: "Escolha venda ou aluguel." }),
      type: z.enum(PROPERTY_TYPES, { error: "Escolha o tipo do imóvel." }),
      city: z.string().trim().min(2, "Informe a cidade.").max(60, "Nome muito longo."),
      neighborhood: z.string().trim().min(2, "Informe o bairro.").max(60, "Nome muito longo."),
      address: z.string().trim().max(200, "Use no máximo 200 caracteres."),
      areaBuilt: optionalCount(1_000_000, "Área construída"),
      areaLand: optionalCount(100_000_000, "Área do terreno"),
      bedrooms: optionalCount(50, "Quartos"),
      bathrooms: optionalCount(50, "Banheiros"),
      parking: optionalCount(100, "Vagas"),
      priceToBeAgreed: z.boolean(),
      expectedPrice: optionalMoney,
      description: z
        .string()
        .trim()
        .min(20, "Descreva o imóvel em pelo menos 20 caracteres.")
        .max(3000, "Use no máximo 3.000 caracteres."),
    }),
    consents: z.object({
      contact: requiredConsent("Marque para eu poder entrar em contato."),
      dataProcessing: requiredConsent("Marque para concordar com o tratamento dos dados."),
    }),
  })
  .refine((d) => d.property.priceToBeAgreed || d.property.expectedPrice !== undefined, {
    path: ["property", "expectedPrice"],
    message: "Informe o valor pretendido ou marque \"a combinar\".",
  });

export type CaptureFormInput = z.input<typeof captureSchema>;
export type CaptureFormOutput = z.output<typeof captureSchema>;

/** Validação de um arquivo de foto (tipo declarado e tamanho). */
export function photoProblem(file: { type: string; size: number; name: string }): string | null {
  if (!CAPTURE_PHOTOS.types.includes(file.type)) return `"${file.name}" não é JPG, PNG, WEBP ou AVIF.`;
  if (file.size > CAPTURE_PHOTOS.maxBytes) return `"${file.name}" passa de 8 MB.`;
  if (file.size === 0) return `"${file.name}" está vazio.`;
  return null;
}
