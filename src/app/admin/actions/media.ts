"use server";

import { requireSession } from "@/lib/auth/session";
import { getData } from "@/lib/data";
import type { MediaItem } from "@/lib/data/types";
import { detectImageType } from "@/lib/security/image-signature";
import { photoProblem } from "@/lib/validation/capture";

export type UploadResult = { ok: true; media: MediaItem } | { ok: false; message: string };

/**
 * Upload de UMA imagem do admin (o cliente envia uma por vez, para não estourar o limite do corpo).
 * FormData: `file` e `alt` (opcional).
 */
export async function uploadImage(formData: FormData): Promise<UploadResult> {
  await requireSession();

  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false, message: "Nenhum arquivo recebido." };
  const problem = photoProblem(file);
  if (problem) return { ok: false, message: problem };

  const data = new Uint8Array(await file.arrayBuffer());
  const contentType = detectImageType(data);
  if (!contentType) return { ok: false, message: `"${file.name}" não parece ser uma imagem válida.` };

  const altRaw = formData.get("alt");
  const alt = typeof altRaw === "string" ? altRaw.trim().slice(0, 200) : "";
  try {
    const media = await getData().media.save({ fileName: file.name, contentType, data }, alt);
    return { ok: true, media };
  } catch (error) {
    console.error("[admin] falha no upload", error);
    return { ok: false, message: `Não foi possível salvar "${file.name}".` };
  }
}
