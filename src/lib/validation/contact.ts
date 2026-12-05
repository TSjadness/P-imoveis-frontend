import { z } from "zod";

import { nameField, optionalEmailField, optionalPhoneField, requiredConsent } from "./common";

export const CONTACT_SUBJECTS = ["comprar", "alugar", "anunciar", "outro"] as const;
export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export const CONTACT_SUBJECT_LABELS: Record<ContactSubject, string> = {
  comprar: "Quero comprar",
  alugar: "Quero alugar",
  anunciar: "Quero vender ou alugar meu imóvel",
  outro: "Outro assunto",
};

/** Formulário de /contato → Lead. Telefone OU e-mail é obrigatório. */
export const contactSchema = z
  .object({
    name: nameField,
    phone: optionalPhoneField,
    email: optionalEmailField,
    subject: z.enum(CONTACT_SUBJECTS, { error: "Escolha um assunto." }),
    message: z
      .string()
      .trim()
      .min(10, "Conte um pouco mais (mínimo de 10 caracteres).")
      .max(2000, "Use no máximo 2.000 caracteres."),
    consent: requiredConsent("Precisamos do seu consentimento para responder."),
  })
  .refine((d) => d.phone !== "" || d.email !== "", {
    path: ["phone"],
    message: "Informe um telefone ou um e-mail para eu responder.",
  });

export type ContactFormInput = z.input<typeof contactSchema>;
export type ContactFormOutput = z.output<typeof contactSchema>;
