import type { ReactNode } from "react";

import { MotionProvider } from "@/components/fx/motion-provider";
import { Toaster } from "@/components/ui/toast";
import { getSiteSettings } from "@/lib/data/queries";
import { isDemoMode } from "@/lib/demo";
import { buildWhatsAppLink } from "@/lib/utils";

import { BrandMark } from "./brand-mark";
import { DemoBar } from "./demo-bar";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { WhatsAppFab } from "./whatsapp-fab";

/** Moldura do site público (header, footer, FAB e toasts). Usada pelo layout (public) e pelo 404 global. */
export async function PublicShell({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();
  const whatsappHref = buildWhatsAppLink(
    settings.contacts.whatsapp,
    `Olá, ${settings.broker.name.split(" ")[0]}! Vim pelo site e gostaria de ajuda para encontrar um imóvel.`,
  );

  return (
    <MotionProvider>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      {/* Só com DEMO_MODE=true. Fica ACIMA do header e rola junto com a página (o header continua grudado no topo). */}
      {isDemoMode() && <DemoBar />}
      <SiteHeader
        brand={<BrandMark siteName={settings.siteName} logo={settings.logo} tone="paper" />}
        whatsappHref={whatsappHref}
        phone={settings.contacts.phone}
        serviceHours={settings.serviceHours}
      />
      <main id="conteudo" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <WhatsAppFab href={whatsappHref} />
      <Toaster position="bottom-center" />
    </MotionProvider>
  );
}
