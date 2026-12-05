"use server";

import { redirect } from "next/navigation";

import { getData } from "@/lib/data";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { fieldErrorsOf, type FormActionResult } from "@/lib/validation/common";
import { loginSchema, safeAdminPath } from "@/lib/validation/login";

export async function login(values: unknown, next: unknown): Promise<FormActionResult> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, message: "Confira os campos destacados.", fieldErrors: fieldErrorsOf(parsed.error) };
  }

  const limit = await consumeRateLimit("login");
  if (!limit.allowed) {
    return { ok: false, message: `Muitas tentativas. Aguarde ${limit.retryAfterMinutes} min e tente de novo.` };
  }

  const result = await getData().auth.signIn(parsed.data.email, parsed.data.password);
  if ("error" in result) return { ok: false, message: result.error };

  redirect(safeAdminPath(next));
}

export async function logout(): Promise<void> {
  await getData().auth.signOut();
  redirect("/admin/login");
}
