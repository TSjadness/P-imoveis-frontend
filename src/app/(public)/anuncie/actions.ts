"use server";

import { getData } from "@/lib/data";
import type { MediaItem } from "@/lib/data/types";
import { detectImageType } from "@/lib/security/image-signature";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { CAPTURE_PHOTOS, captureSchema, photoProblem } from "@/lib/validation/capture";
import { fieldErrorsOf, type FormActionResult } from "@/lib/validation/common";
import { TYPE_LABELS } from "@/lib/labels";

/**
 * Formulário "Anuncie seu imóvel" → CaptureProposal.
 * FormData: `data` (JSON dos campos), `photos` (até 6 arquivos) e `website` (honeypot).
 */
export async function submitCapture(formData: FormData): Promise<FormActionResult> {
  const honeypot = formData.get("website");
  if (typeof honeypot === "string" && honeypot.trim() !== "") return { ok: true };

  const raw = formData.get("data");
  let json: unknown;
  try {
    json = JSON.parse(typeof raw === "string" ? raw : "");
  } catch {
    return { ok: false, message: "Não consegui ler o formulário. Recarregue a página e tente de novo." };
  }

  const parsed = captureSchema.safeParse(json);
  if (!parsed.success) {
    return { ok: false, message: "Confira os campos destacados.", fieldErrors: fieldErrorsOf(parsed.error) };
  }

  const files = formData.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > CAPTURE_PHOTOS.max) return { ok: false, message: `Envie no máximo ${CAPTURE_PHOTOS.max} fotos.` };
  for (const file of files) {
    const problem = photoProblem(file);
    if (problem) return { ok: false, message: problem };
  }

  const limit = await consumeRateLimit("capture");
  if (!limit.allowed) {
    return {
      ok: false,
      message: `Já recebi propostas recentes daqui. Tente de novo em ${limit.retryAfterMinutes} min ou chame no WhatsApp.`,
    };
  }

  const { owner, property, consents } = parsed.data;
  const { media, captures } = getData();
  const saved: MediaItem[] = [];

  try {
    for (const [index, file] of files.entries()) {
      const data = new Uint8Array(await file.arrayBuffer());
      const realType = detectImageType(data);
      if (!realType) {
        await Promise.all(saved.map((m) => media.remove(m.id)));
        return { ok: false, message: `"${file.name}" não parece ser uma imagem válida.` };
      }
      const alt = `${TYPE_LABELS[property.type]} em ${property.neighborhood}, ${property.city} — foto ${index + 1}`;
      saved.push(await media.save({ fileName: file.name, contentType: realType, data }, alt));
    }

    await captures.create({
      owner: { name: owner.name, phone: owner.phone, email: owner.email || undefined, relation: owner.relation },
      property: {
        type: property.type,
        purpose: property.purpose,
        city: property.city,
        neighborhood: property.neighborhood,
        address: property.address || undefined,
        areaBuilt: property.areaBuilt,
        areaLand: property.areaLand,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        parking: property.parking,
        expectedPrice: property.priceToBeAgreed ? null : (property.expectedPrice ?? null),
        description: property.description,
      },
      photos: saved,
      consents,
    });
  } catch (error) {
    console.error("[anuncie] falha ao gravar a captação", error);
    await Promise.allSettled(saved.map((m) => media.remove(m.id)));
    return { ok: false, message: "Não consegui enviar agora. Tente de novo ou chame no WhatsApp." };
  }

  return { ok: true };
}
