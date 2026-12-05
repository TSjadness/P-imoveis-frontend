import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { LeadsInbox } from "@/components/admin/inbox/leads-inbox";
import { Skeleton } from "@/components/ui/skeleton";
import { requireSession } from "@/lib/auth/session";
import { getData } from "@/lib/data";
import { PageTransition } from "@/components/ui/page-transition";

export const metadata: Metadata = { title: "Mensagens" };

export default function LeadsPage({ searchParams }: PageProps<"/admin/mensagens">) {
  return (
    <PageTransition className="mx-auto max-w-7xl">
      <AdminPageHeader eyebrow="Contatos" title="Mensagens" description="Contatos recebidos pelo formulário do site. Atualize o status para acompanhar cada atendimento." />
      <div className="mt-8">
        <Suspense fallback={<Skeleton className="h-[32rem] w-full" />}>
          <LeadsData searchParams={searchParams} />
        </Suspense>
      </div>
    </PageTransition>
  );
}

async function LeadsData({ searchParams }: Pick<PageProps<"/admin/mensagens">, "searchParams">) {
  await requireSession();
  const open = (await searchParams).abrir;
  const initialSelectedId = typeof open === "string" ? open : null;
  const { leads, properties, settings } = getData();
  const [all, props, site] = await Promise.all([leads.list(), properties.listAll(), settings.get()]);
  const propertyLinks = Object.fromEntries(props.map((p) => [p.id, `/admin/imoveis/${p.id}`]));
  return <LeadsInbox leads={all} brokerName={site.broker.name} propertyLinks={propertyLinks} initialSelectedId={initialSelectedId} />;
}
