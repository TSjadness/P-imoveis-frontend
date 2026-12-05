import type { Metadata } from "next";
import { Suspense, ViewTransition } from "react";

import { ActiveFilterChips } from "@/components/catalog/active-filter-chips";
import { CatalogEmpty } from "@/components/catalog/catalog-empty";
import { CatalogQuickBar } from "@/components/catalog/catalog-quickbar";
import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import { CatalogPendingArea, CatalogStateProvider, type CatalogView } from "@/components/catalog/catalog-state";
import { CatalogToolbar } from "@/components/catalog/catalog-toolbar";
import { PropertyCard } from "@/components/property/property-card";
import { PropertyListItem } from "@/components/property/property-list-item";
import { PageTransition } from "@/components/ui/page-transition";
import { Skeleton } from "@/components/ui/skeleton";
import { DEFAULT_PAGE_SIZE } from "@/lib/data/query/property-query";
import { getPropertyFacets, getSiteSettings, searchPublicProperties } from "@/lib/data/queries";
import type { PropertyFilters } from "@/lib/data/types";
import { TYPE_LABELS_PLURAL } from "@/lib/labels";
import { parseSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Imóveis à venda e para alugar",
  description: "Casas, apartamentos, terrenos, chácaras e imóveis comerciais à venda e para alugar em Caruaru e região.",
  alternates: { canonical: "/imoveis" },
};

/** "Casas para comprar em Caruaru", "Imóveis para alugar", "Imóveis"… */
function headingFor(f: PropertyFilters): string {
  const subject = f.type ? TYPE_LABELS_PLURAL[f.type] : "Imóveis";
  const purpose = f.purpose === "venda" ? " para comprar" : f.purpose === "aluguel" ? " para alugar" : "";
  const place = f.neighborhood ? ` no ${f.neighborhood}` : f.city ? ` em ${f.city}` : "";
  return `${subject}${purpose}${place}`;
}

export default function CatalogPage({ searchParams }: PageProps<"/imoveis">) {
  return (
    <PageTransition className="pb-24">
      <Suspense
        fallback={
          <ViewTransition exit="reveal-out" default="none">
            <CatalogSkeleton />
          </ViewTransition>
        }
      >
        <CatalogContent searchParams={searchParams} />
      </Suspense>
    </PageTransition>
  );
}

async function CatalogContent({ searchParams }: Pick<PageProps<"/imoveis">, "searchParams">) {
  const raw = await searchParams;
  const filters = parseSearchParams(raw);
  const view: CatalogView = raw.visao === "lista" ? "lista" : "grade";

  const [result, facets, settings] = await Promise.all([
    searchPublicProperties({ ...filters, pageSize: DEFAULT_PAGE_SIZE }),
    getPropertyFacets(filters),
    getSiteSettings(),
  ]);

  return (
    <CatalogStateProvider filters={filters} view={view}>
      <ViewTransition enter="reveal-in" default="none">
      <div>
      <header className="bg-ink pb-14 pt-8 text-paper md:pb-20 md:pt-20">
        <div className="container-editorial">
          <p className="flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-light">
            <span aria-hidden className="h-px w-10 bg-current" />
            Catálogo
          </p>
          <h1 className="mt-3 max-w-5xl md:mt-5 text-[clamp(2.5rem,7vw,6.5rem)] font-extrabold leading-[0.92] tracking-[-0.045em]">{headingFor(filters)}</h1>
        </div>
      </header>

      <div className="container-editorial -mt-8 md:-mt-10">
        <div role="search" aria-label="Filtros do catálogo" className="relative z-10">
          <CatalogQuickBar facets={facets} total={result.total} />
        </div>
      </div>

      <div className="container-editorial mt-6 md:mt-10">
        <section id="resultados" aria-labelledby="resultados-title" className="min-w-0 scroll-mt-24">
          {/* Mantém a hierarquia h1 → h2 → h3 (títulos dos cards). */}
          <h2 id="resultados-title" className="sr-only">
            Resultados
          </h2>
          <CatalogToolbar total={result.total} />
          <ActiveFilterChips />

          <CatalogPendingArea className="mt-5 md:mt-8">
            {result.total === 0 ? (
              <CatalogEmpty
                filters={filters}
                whatsapp={settings.contacts.whatsapp}
                brokerFirstName={settings.broker.name.split(" ")[0]}
              />
            ) : view === "lista" ? (
              <div className="border-t hairline">
                {result.items.map((p) => (
                  <ViewTransition key={p.id} enter="card-in" exit="card-out" update="card-move" default="none">
                    <PropertyListItem property={p} />
                  </ViewTransition>
                ))}
              </div>
            ) : (
              <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {result.items.map((p, i) => (
                  <ViewTransition key={p.id} enter="card-in" exit="card-out" update="card-move" default="none">
                    <li className="flex">
                      <PropertyCard
                        property={p}
                        className="w-full"
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                        priority={i === 0}
                      />
                    </li>
                  </ViewTransition>
                ))}
              </ul>
            )}
          </CatalogPendingArea>

          <CatalogPagination total={result.total} pageSize={result.pageSize} page={result.page} />
        </section>
      </div>
      </div>
      </ViewTransition>
    </CatalogStateProvider>
  );
}

function CatalogSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando imóveis">
      <div className="bg-ink pb-14 pt-8 md:pb-20 md:pt-20">
        {/* Texto real (não barras): o título estático é o que o navegador pinta primeiro (LCP) enquanto os filtros da URL carregam. */}
        <div className="container-editorial">
          <p className="flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-light">
            <span aria-hidden className="h-px w-10 bg-current" />
            Catálogo
          </p>
          <p className="mt-3 max-w-5xl font-display md:mt-5 text-[clamp(2.5rem,7vw,6.5rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-paper">Imóveis</p>
        </div>
      </div>
      <div className="container-editorial mt-10">
        <div>
          <Skeleton className="h-10 w-full" />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[4/3] w-full" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-6 w-4/5" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
