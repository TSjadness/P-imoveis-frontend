"use client";

import {
  Browsers,
  Fingerprint,
  Lock,
  MagnifyingGlass,
  Question,
  Quotes,
  UserCircle,
  Phone,
  type Icon,
} from "@phosphor-icons/react";
import { useState } from "react";

import { AppTabs } from "@/components/ui/tabs";
import type { SiteSettings, Testimonial } from "@/lib/data/types";

import { BrokerTab } from "./broker-tab";
import { ContactsTab } from "./contacts-tab";
import { FaqTab } from "./faq-tab";
import { HomeTab } from "./home-tab";
import { IdentityTab } from "./identity-tab";
import { PrivacyTab, SeoTab } from "./seo-privacy-tabs";
import { TestimonialsTab } from "./testimonials-tab";

function NavLabel({ icon: IconCmp, title, hint }: { icon: Icon; title: string; hint: string }) {
  return (
    <span className="flex items-center gap-3">
      <IconCmp size={22} aria-hidden className="shrink-0" />
      <span className="flex flex-col">
        <span>{title}</span>
        <span className="hidden font-mono text-[0.68rem] font-normal uppercase tracking-[0.04em] text-surface-600 lg:block">{hint}</span>
      </span>
    </span>
  );
}

/** Abas do /admin/site. Todas ficam montadas para não perder edições ao trocar de aba (ver AppTabs). */
export function SiteSettingsTabs({
  settings,
  testimonials,
  computed,
}: {
  settings: SiteSettings;
  testimonials: Testimonial[];
  computed: { properties: number; neighborhoods: number };
}) {
  const [active, setActive] = useState(0);
  return (
    <div className="min-w-0 border border-ink/25 bg-paper">
      <AppTabs
        variant="rail"
        activeIndex={active}
        onActiveIndexChange={setActive}
        tabs={[
          { id: "identidade", label: <NavLabel icon={Fingerprint} title="Identidade" hint="Nome, logo e cores" />, content: <IdentityTab settings={settings} /> },
          { id: "corretor", label: <NavLabel icon={UserCircle} title="Corretor" hint="Foto, bio e CRECI" />, content: <BrokerTab settings={settings} computed={computed} /> },
          { id: "contatos", label: <NavLabel icon={Phone} title="Contatos" hint="Telefone e redes" />, content: <ContactsTab settings={settings} /> },
          { id: "home", label: <NavLabel icon={Browsers} title="Home" hint="Seções e textos" />, content: <HomeTab settings={settings} /> },
          { id: "faq", label: <NavLabel icon={Question} title="FAQ" hint="Perguntas frequentes" />, content: <FaqTab settings={settings} /> },
          { id: "depoimentos", label: <NavLabel icon={Quotes} title="Depoimentos" hint="Clientes atendidos" />, content: <TestimonialsTab testimonials={testimonials} /> },
          { id: "seo", label: <NavLabel icon={MagnifyingGlass} title="SEO" hint="Google e compartilhamento" />, content: <SeoTab settings={settings} /> },
          { id: "privacidade", label: <NavLabel icon={Lock} title="Privacidade" hint="Política LGPD" />, content: <PrivacyTab settings={settings} /> },
        ]}
      />
    </div>
  );
}
