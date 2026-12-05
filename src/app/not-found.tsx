import type { Metadata } from "next";

import { NotFoundContent } from "@/components/public/not-found-content";
import { PublicShell } from "@/components/public/public-shell";

export const metadata: Metadata = { title: "Página não encontrada" };

/** 404 de URLs que não casam com nenhuma rota: fica fora do grupo (public), então monta a moldura do site. */
export default function NotFound() {
  return (
    <PublicShell>
      <NotFoundContent />
    </PublicShell>
  );
}
