import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CapturesInbox } from "@/components/admin/inbox/captures-inbox";
import { Skeleton } from "@/components/ui/skeleton";
import { requireSession } from "@/lib/auth/session";
import { getData } from "@/lib/data";
import { PageTransition } from "@/components/ui/page-transition";

export const metadata: Metadata = { title: "Captações" };

export default function CapturesPage({ searchParams }: PageProps<"/admin/captacoes">) {
  return (
    <PageTransition className="mx-auto max-w-7xl">
      <AdminPageHeader
        eyebrow="Proprietários"
        title="Captações"
        description="Propostas enviadas pelo formulário Anuncie. O endereço informado aparece só aqui."
      />
      <div className="mt-8">
        <Suspense fallback={<Skeleton className="h-[32rem] w-full" />}>
          <CapturesData searchParams={searchParams} />
        </Suspense>
      </div>
    </PageTransition>
  );
}

async function CapturesData({ searchParams }: Pick<PageProps<"/admin/captacoes">, "searchParams">) {
  await requireSession();
  const open = (await searchParams).abrir;
  const initialSelectedId = typeof open === "string" ? open : null;
  const { captures, properties, settings } = getData();
  const [all, props, site] = await Promise.all([captures.list(), properties.listAll(), settings.get()]);
  return (
    <CapturesInbox
      captures={all}
      brokerName={site.broker.name}
      existingProperties={props.map((p) => p.id)}
      initialSelectedId={initialSelectedId}
    />
  );
}
