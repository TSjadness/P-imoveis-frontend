import { Plus } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { PropertyTable } from "@/components/admin/properties/property-table";
import { Skeleton } from "@/components/ui/skeleton";
import { requireSession } from "@/lib/auth/session";
import { getData } from "@/lib/data";
import { PageTransition } from "@/components/ui/page-transition";

export const metadata: Metadata = { title: "Imóveis" };

export default function PropertiesPage() {
  return (
    <PageTransition className="mx-auto max-w-7xl">
      <AdminPageHeader
        eyebrow="Catálogo"
        title="Imóveis"
        description="Publique, destaque, marque como vendido ou edite os imóveis do site."
        action={
          <Link
            href="/admin/imoveis/novo"
            className="inline-flex items-center gap-2 bg-brand px-5 py-3 font-semibold text-paper transition-colors hover:bg-primary-emphasis"
          >
            <Plus size={20} weight="bold" aria-hidden />
            Novo imóvel
          </Link>
        }
      />
      <div className="mt-8">
        <Suspense fallback={<TableSkeleton />}>
          <PropertiesData />
        </Suspense>
      </div>
    </PageTransition>
  );
}

async function PropertiesData() {
  await requireSession();
  const properties = await getData().properties.listAll();
  return <PropertyTable properties={properties} />;
}

function TableSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando imóveis" className="space-y-4">
      <Skeleton className="h-24 w-full" />
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}
