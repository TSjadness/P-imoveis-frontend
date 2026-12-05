import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { requireSession } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/data/queries";
import { isDemoMode } from "@/lib/demo";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s · Painel" },
  robots: { index: false, follow: false },
};

/** Nome do usuário logado (lê o cookie: fica dentro de Suspense). Também confere a sessão. */
async function CurrentUser() {
  const session = await requireSession();
  return (
    <span>
      Olá, <strong className="font-semibold text-ink">{session.name.split(" ")[0]}</strong>
    </span>
  );
}

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const settings = await getSiteSettings();
  return (
    <>
    {/* Aplica o tema salvo antes da pintura do painel (evita piscar claro→escuro). */}
    <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('admin:theme')==='dark')document.body.setAttribute('data-admin-theme','dark')}catch(e){}" }} />
    <AdminShell
      siteName={settings.siteName}
      demo={isDemoMode()}
      user={
        <Suspense fallback={<span className="inline-block h-4 w-20 animate-pulse rounded-sm bg-surface-200" />}>
          <CurrentUser />
        </Suspense>
      }
    >
      {children}
    </AdminShell>
    </>
  );
}
