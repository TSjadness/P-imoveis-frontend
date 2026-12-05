import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { SiteSettingsTabs } from "@/components/admin/site/site-settings-tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { requireSession } from "@/lib/auth/session";
import { getData } from "@/lib/data";
import { PageTransition } from "@/components/ui/page-transition";

export const metadata: Metadata = { title: "Configurações do site" };

export default function SiteSettingsPage() {
  return (
    <PageTransition className="mx-auto max-w-7xl">
      <AdminPageHeader
        eyebrow="Conteúdo"
        title="Configurações do site"
        description="Cada aba salva separadamente. As mudanças aparecem no site assim que você salva."
      />
      <div className="mt-8">
        <Suspense fallback={<Skeleton className="h-[40rem] w-full" />}>
          <SettingsData />
        </Suspense>
      </div>
    </PageTransition>
  );
}

async function SettingsData() {
  await requireSession();
  const { settings, properties } = getData();
  const [site, testimonials, all] = await Promise.all([settings.get(), settings.listTestimonials(), properties.listAll()]);
  const published = all.filter((p) => p.published);
  const computed = {
    properties: published.length,
    neighborhoods: new Set(published.filter((p) => p.neighborhood !== "Zona Rural").map((p) => `${p.city}|${p.neighborhood}`)).size,
  };
  return <SiteSettingsTabs settings={site} testimonials={testimonials} computed={computed} />;
}
