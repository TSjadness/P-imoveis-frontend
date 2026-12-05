import "server-only";

import { redirect } from "next/navigation";

import { getData } from "@/lib/data";
import type { Session } from "@/lib/data/types";

/**
 * Garante uma sessão válida no servidor (segunda barreira, além do proxy).
 * Use em layouts/páginas do admin (dentro de <Suspense>) e no início de TODA Server Action do admin.
 */
export async function requireSession(): Promise<Session> {
  const session = await getData().auth.getSession();
  if (!session) redirect("/admin/login");
  return session;
}
