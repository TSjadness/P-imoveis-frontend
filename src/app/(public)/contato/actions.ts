"use server";

import { getData } from "@/lib/data";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { fieldErrorsOf, type FormActionResult } from "@/lib/validation/common";
import { CONTACT_SUBJECT_LABELS, contactSchema } from "@/lib/validation/contact";

/** Formulário de /contato → Lead. `website` é o honeypot (campo invisível para pessoas). */
export async function submitContact(values: unknown, website: string): Promise<FormActionResult> {
  // Robôs preenchem o honeypot: respondemos "ok" sem gravar nada, para não dar pista.
  if (website.trim() !== "") return { ok: true };

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, message: "Confira os campos destacados.", fieldErrors: fieldErrorsOf(parsed.error) };
  }

  const limit = await consumeRateLimit("contact");
  if (!limit.allowed) {
    return {
      ok: false,
      message: `Recebi várias mensagens seguidas daqui. Tente de novo em ${limit.retryAfterMinutes} min ou chame no WhatsApp.`,
    };
  }

  const { name, phone, email, subject, message, consent } = parsed.data;
  try {
    await getData().leads.create({
      name,
      phone: phone || undefined,
      email: email || undefined,
      message: `${CONTACT_SUBJECT_LABELS[subject]}\n\n${message}`,
      source: { page: "/contato" },
      consent,
    });
  } catch (error) {
    console.error("[contato] falha ao gravar o lead", error);
    return { ok: false, message: "Não consegui enviar agora. Tente de novo ou chame no WhatsApp." };
  }
  return { ok: true };
}
