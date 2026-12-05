"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import { removeUnusedMedia, uploadedIds } from "@/lib/admin/media-cleanup";
import { requireSession } from "@/lib/auth/session";
import { CACHE_TAGS, getData } from "@/lib/data";
import { CAPTURE_STATUSES, type PropertyInput } from "@/lib/data/types";
import { TYPE_LABELS } from "@/lib/labels";
import { slugify } from "@/lib/utils";
import type { AdminActionResult } from "@/lib/validation/common";

const updateSchema = z.object({
  status: z.enum(CAPTURE_STATUSES).optional(),
  notes: z.string().max(4000, "Notas: máximo de 4.000 caracteres.").optional(),
});

export async function updateCapture(id: string, changes: unknown): Promise<AdminActionResult> {
  await requireSession();
  const parsed = updateSchema.safeParse(changes);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  try {
    await getData().captures.update(id, parsed.data);
    revalidatePath("/admin", "layout");
    return { ok: true, id };
  } catch (error) {
    console.error("[admin/captacoes]", error);
    return { ok: false, message: "Não foi possível atualizar a captação." };
  }
}

export async function deleteCapture(id: string): Promise<AdminActionResult> {
  await requireSession();
  const { captures } = getData();
  try {
    const current = await captures.getById(id);
    if (!current) return { ok: false, message: "Captação não encontrada." };
    await captures.remove(id);
    // Fotos compartilhadas com um imóvel convertido continuam (removeUnusedMedia confere o uso).
    await removeUnusedMedia(uploadedIds(current.photos));
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (error) {
    console.error("[admin/captacoes]", error);
    return { ok: false, message: "Não foi possível excluir a captação." };
  }
}

/**
 * Cria um RASCUNHO de imóvel (não publicado) com os dados e as fotos da captação
 * e marca a captação como convertida. O corretor revisa e publica no editor.
 */
export async function convertCaptureToProperty(id: string): Promise<AdminActionResult> {
  await requireSession();
  const { captures, properties } = getData();
  const capture = await captures.getById(id);
  if (!capture) return { ok: false, message: "Captação não encontrada." };

  if (capture.convertedPropertyId && (await properties.getById(capture.convertedPropertyId))) {
    return { ok: true, id: capture.convertedPropertyId };
  }

  const p = capture.property;
  const title = `${TYPE_LABELS[p.type]} ${p.purpose === "aluguel" ? "para alugar" : "à venda"} em ${p.neighborhood}, ${p.city}`;
  let slug = slugify(title);
  for (let i = 2; !(await properties.isSlugAvailable(slug)); i++) slug = `${slugify(title)}-${i}`;

  const input: PropertyInput = {
    title,
    slug,
    code: await properties.nextCode(),
    description: p.description,
    purpose: p.purpose,
    type: p.type,
    status: "disponivel",
    featured: false,
    published: false,
    price: p.expectedPrice ?? 0,
    city: p.city,
    neighborhood: p.neighborhood,
    addressPrivate: p.address,
    bedrooms: p.bedrooms ?? 0,
    suites: 0,
    bathrooms: p.bathrooms ?? 0,
    parking: p.parking ?? 0,
    areaBuilt: p.areaBuilt ?? 0,
    areaLand: p.areaLand ?? 0,
    amenities: [],
    media: capture.photos.map((m, i) => ({ ...m, alt: `${title} — foto ${i + 1}` })),
    seo: {},
  };

  try {
    const created = await properties.create(input);
    await captures.update(id, { status: "convertida", convertedPropertyId: created.id });
    updateTag(CACHE_TAGS.properties);
    revalidatePath("/admin", "layout");
    return { ok: true, id: created.id };
  } catch (error) {
    console.error("[admin/captacoes] conversão", error);
    return { ok: false, message: "Não foi possível criar o imóvel a partir da captação." };
  }
}
