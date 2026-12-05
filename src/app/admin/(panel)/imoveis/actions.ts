"use server";

import { revalidatePath, updateTag } from "next/cache";

import { removeUnusedMedia, uploadedIds } from "@/lib/admin/media-cleanup";
import { requireSession } from "@/lib/auth/session";
import { CACHE_TAGS, getData } from "@/lib/data";
import type { PropertyInput, PropertyStatus } from "@/lib/data/types";
import { PROPERTY_STATUSES } from "@/lib/data/types";
import { type AdminActionResult, fieldErrorsOf } from "@/lib/validation/common";
import { propertyFormSchema, toPropertyInput } from "@/lib/validation/property";

/** Depois de qualquer mudança: site público (tag) + telas do admin. */
function refresh(id?: string) {
  updateTag(CACHE_TAGS.properties);
  revalidatePath("/admin", "layout");
  if (id) revalidatePath(`/admin/imoveis/${id}`);
}

function failure(error: unknown, fallback: string): AdminActionResult {
  console.error("[admin/imoveis]", error);
  return { ok: false, message: error instanceof Error && error.name === "NotFoundError" ? error.message : fallback };
}

/** Cria (id = null) ou atualiza um imóvel a partir do formulário completo. */
export async function saveProperty(id: string | null, values: unknown): Promise<AdminActionResult> {
  await requireSession();

  const parsed = propertyFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, message: "Confira os campos destacados.", fieldErrors: fieldErrorsOf(parsed.error) };
  }

  const { properties } = getData();
  const input = toPropertyInput(parsed.data);

  if (!(await properties.isSlugAvailable(input.slug, id ?? undefined))) {
    return { ok: false, message: "Já existe um imóvel com este endereço (slug).", fieldErrors: { slug: "Slug já usado por outro imóvel." } };
  }

  try {
    if (!id) {
      const created = await properties.create(input);
      refresh(created.id);
      return { ok: true, id: created.id };
    }

    const current = await properties.getById(id);
    if (!current) return { ok: false, message: "Imóvel não encontrado. Ele pode ter sido excluído." };
    await properties.update(id, input);

    const kept = new Set(uploadedIds(input.media));
    await removeUnusedMedia(uploadedIds(current.media).filter((mediaId) => !kept.has(mediaId)));
    refresh(id);
    return { ok: true, id };
  } catch (error) {
    return failure(error, "Não foi possível salvar o imóvel.");
  }
}

async function patch(id: string, changes: Partial<PropertyInput>, fallback: string): Promise<AdminActionResult> {
  await requireSession();
  try {
    await getData().properties.patch(id, changes);
    refresh(id);
    return { ok: true, id };
  } catch (error) {
    return failure(error, fallback);
  }
}

export async function setPublished(id: string, published: boolean) {
  return patch(id, { published }, "Não foi possível alterar a publicação.");
}

export async function setFeatured(id: string, featured: boolean) {
  return patch(id, { featured }, "Não foi possível alterar o destaque.");
}

export async function setStatus(id: string, status: PropertyStatus) {
  if (!PROPERTY_STATUSES.includes(status)) return { ok: false, message: "Status inválido." } satisfies AdminActionResult;
  return patch(id, { status }, "Não foi possível alterar o status.");
}

export async function duplicateProperty(id: string): Promise<AdminActionResult> {
  await requireSession();
  try {
    const copy = await getData().properties.duplicate(id);
    refresh(copy.id);
    return { ok: true, id: copy.id };
  } catch (error) {
    return failure(error, "Não foi possível duplicar o imóvel.");
  }
}

export async function deleteProperty(id: string): Promise<AdminActionResult> {
  await requireSession();
  const { properties } = getData();
  try {
    const current = await properties.getById(id);
    if (!current) return { ok: false, message: "Imóvel não encontrado." };
    await properties.remove(id);
    await removeUnusedMedia(uploadedIds(current.media));
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error, "Não foi possível excluir o imóvel.");
  }
}
