"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireSession } from "@/lib/auth/session";
import { getData } from "@/lib/data";
import { LEAD_STATUSES } from "@/lib/data/types";
import type { AdminActionResult } from "@/lib/validation/common";

const updateSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  notes: z.string().max(4000, "Notas: máximo de 4.000 caracteres.").optional(),
});

/** Atualiza status e/ou notas de uma mensagem. */
export async function updateLead(id: string, changes: unknown): Promise<AdminActionResult> {
  await requireSession();
  const parsed = updateSchema.safeParse(changes);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  try {
    await getData().leads.update(id, parsed.data);
    revalidatePath("/admin", "layout");
    return { ok: true, id };
  } catch (error) {
    console.error("[admin/mensagens]", error);
    return { ok: false, message: "Não foi possível atualizar a mensagem." };
  }
}

export async function deleteLead(id: string): Promise<AdminActionResult> {
  await requireSession();
  try {
    await getData().leads.remove(id);
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (error) {
    console.error("[admin/mensagens]", error);
    return { ok: false, message: "Não foi possível excluir a mensagem." };
  }
}
