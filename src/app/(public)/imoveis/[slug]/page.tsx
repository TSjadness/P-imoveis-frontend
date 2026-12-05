import { ArrowRight, CaretRight, MapPin } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";

import { ContactActions, MobileContactBar, type ContactLinks } from "@/components/property/detail/contact-actions";
import { PropertyAmenities, PropertyFeatures } from "@/components/property/detail/property-features";
import { FinancingSimulator } from "@/components/property/detail/financing-simulator";
import { PropertyGallery } from "@/components/property/detail/property-gallery";
import { VisitScheduler } from "@/components/property/detail/visit-scheduler";
import { PropertyBadges } from "@/components/property/property-badges";
import { PropertyCard } from "@/components/property/property-card";
import { isUnavailable } from "@/components/property/property-media";
import { PropertyPrice } from "@/components/property/property-price";
import { SimilarLink } from "@/components/property/similar-link";
import { PageTransition } from "@/components/ui/page-transition";
import { Skeleton } from "@/components/ui/skeleton";
import { getPublicProperties, getPublicPropertyBySlug, getRelatedProperties, getSiteSettings } from "@/lib/data/queries";
import type { PublicProperty, SiteSettings } from "@/lib/data/types";
import { PURPOSE_BADGES, STATUS_LABELS, TYPE_LABELS, TYPE_LABELS_PLURAL } from "@/lib/labels";
import { catalogHref } from "@/lib/search-params";
import { JsonLd, propertyJsonLd } from "@/lib/seo/json-ld";
import { buildPhoneLink, buildWhatsAppLink, formatCurrency, propertyInterestMessage, siteUrl } from "@/lib/utils";

/** Cache Components exige ao menos um parâmetro; sem imóveis publicados, usa um slug que dá 404. */
export async function generateStaticParams() {
  const properties = await getPublicProperties();
  return properties.length ? properties.map((p) => ({ slug: p.slug })) : [{ slug: "sem-imoveis" }];
}

function excerpt(text: string, max = 155): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

export async function generateMetadata({ params }: PageProps<"/imoveis/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPublicPropertyBySlug(slug);
  if (!property) return { title: "Imóvel não encontrado", robots: { index: false } };
  return {
    title: property.seo.title || `${property.title} — ${property.neighborhood}, ${property.city}`,
    description: property.seo.description || excerpt(property.description),
    alternates: { canonical: `/imoveis/${property.slug}` },
    openGraph: {
      type: "article",
      title: property.title,
      description: excerpt(property.description),
      // Imagem: opengraph-image.tsx deste segmento (capa + título + preço).
    },
  };
}

/**
 * Com Partial Prefetching, `params` de slugs fora do generateStaticParams é dado de runtime:
 * a leitura fica dentro do Suspense para o Next servir o shell na hora e gerar a página em segundo plano
 * (que depois entra no cache/ISR). Slug inexistente → notFound() já em streaming: status 200 + noindex
 * (comportamento documentado do Next 16 com Cache Components).
 */
export default function PropertyPage({ params }: PageProps<"/imoveis/[slug]">) {
  return (
    <PageTransition>
      <Suspense
        fallback={
          <ViewTransition exit="reveal-out" default="none">
            <DetailSkeleton />
          </ViewTransition>
        }
      >
        <PropertyLoader params={params} />
      </Suspense>
    </PageTransition>
  );
}

async function PropertyLoader({ params }: Pick<PageProps<"/imoveis/[slug]">, "params">) {
  const { slug } = await params;
  const property = await getPublicPropertyBySlug(slug);
  if (!property) notFound();
  return <PropertyDetail property={property} />;
}

function contactLinks(p: PublicProperty, settings: SiteSettings): ContactLinks {
  const url = siteUrl(`/imoveis/${p.slug}`);
  return {
    whatsappHref: buildWhatsAppLink(settings.contacts.whatsapp, propertyInterestMessage(p, url)),
    phoneHref: buildPhoneLink(settings.contacts.phone),
    emailHref: `mailto:${settings.contacts.email}?subject=${encodeURIComponent(`Interesse no imóvel ${p.code}`)}&body=${encodeURIComponent(propertyInterestMessage(p, url))}`,
    shareUrl: url,
    shareTitle: p.title,
    propertyId: p.id,
    canSimulate: p.purpose === "venda" && !isUnavailable(p),
  };
}

async function PropertyDetail({ property }: { property: PublicProperty }) {
  const [settings, related] = await Promise.all([getSiteSettings(), getRelatedProperties(property.slug, 3)]);

  const links = contactLinks(property, settings);
  const unavailable = isUnavailable(property);
  const perMonth = property.purpose === "aluguel" ? "/mês" : "";
  const paragraphs = property.description.split(/\n{2,}/).filter(Boolean);

  return (
    <article className="pb-28 lg:pb-0">
      <JsonLd data={propertyJsonLd(property, settings)} />

      <div className="container-editorial pt-6 md:pt-10">
        <nav aria-label="Trilha de navegação" className="text-sm text-surface-700">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-accent-strong">
                Início
              </Link>
            </li>
            <CaretRight size={12} aria-hidden />
            <li>
              <Link href="/imoveis" className="hover:text-accent-strong">
                Imóveis
              </Link>
            </li>
            <CaretRight size={12} aria-hidden />
            <li>
              <Link href={catalogHref({ type: property.type, city: property.city })} className="hover:text-accent-strong">
                {TYPE_LABELS_PLURAL[property.type]} em {property.city}
              </Link>
            </li>
            <CaretRight size={12} aria-hidden />
            <li aria-current="page" className="text-ink">
              {property.code}
            </li>
          </ol>
        </nav>

        <header className="mt-6 flex flex-col gap-4">
          <PropertyBadges property={property} />
          <h1 className="max-w-4xl text-[clamp(2.5rem,6vw,5.5rem)] font-extrabold leading-[0.92] tracking-[-0.045em]">{property.title}</h1>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-surface-700">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={18} aria-hidden className="text-accent-strong" />
              {property.neighborhood}, {property.city}
            </span>
            <span>
              {PURPOSE_BADGES[property.purpose]} · {TYPE_LABELS[property.type]}
            </span>
            <span>
              Código <strong className="font-semibold text-ink">{property.code}</strong>
            </span>
          </p>
        </header>

        <div className="mt-8">
          <PropertyGallery media={property.media} title={property.title} transitionName={`property-${property.id}`} />
        </div>
      </div>

      <div className="container-editorial mt-12 grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="min-w-0 space-y-14 lg:col-span-8">
          <section aria-labelledby="features-title">
            <h2 id="features-title" className="sr-only">
              Características
            </h2>
            <PropertyFeatures property={property} />
          </section>

          <section aria-labelledby="description-title">
            <h2 id="description-title" className="text-4xl font-extrabold tracking-[-0.035em]">
              Sobre o imóvel
            </h2>
            <div className="mt-5 max-w-2xl space-y-4 text-lg leading-relaxed text-surface-800">
              {paragraphs.map((text) => (
                <p key={text.slice(0, 40)}>{text}</p>
              ))}
            </div>
          </section>

          {property.amenities.length > 0 && (
            <section aria-labelledby="amenities-title">
              <h2 id="amenities-title" className="text-4xl font-extrabold tracking-[-0.035em]">
                Diferenciais
              </h2>
              <div className="mt-6">
                <PropertyAmenities amenities={property.amenities} />
              </div>
            </section>
          )}

          {!unavailable && property.purpose === "venda" && (
            <FinancingSimulator
              price={property.price}
              whatsappPhone={settings.contacts.whatsapp}
              brokerFirstName={settings.broker.name.split(" ")[0]}
              propertyCode={property.code}
              propertyTitle={property.title}
              propertyUrl={links.shareUrl}
            />
          )}

          {!unavailable && (
            <VisitScheduler
              whatsappPhone={settings.contacts.whatsapp}
              brokerFirstName={settings.broker.name.split(" ")[0]}
              serviceHours={settings.serviceHours}
              propertyCode={property.code}
              propertyTitle={property.title}
              propertyUrl={links.shareUrl}
            />
          )}

          <section aria-labelledby="location-title" className="grain relative overflow-hidden bg-brand p-8 text-paper md:p-10">
            <h2 id="location-title" className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-paper/70">
              Localização
            </h2>
            <p className="mt-4 font-display text-[clamp(2.5rem,6vw,5rem)] font-extrabold leading-[0.92] tracking-[-0.045em]">{property.neighborhood}</p>
            <p className="mt-2 text-xl text-paper/85">{property.city}</p>
            <p className="mt-6 max-w-md text-paper/80">
              Por segurança do proprietário, o endereço exato é informado ao agendar a visita.
            </p>
            <Link
              href={catalogHref({ city: property.city, neighborhood: property.neighborhood })}
              className="group mt-6 inline-flex items-center gap-2 font-semibold text-accent-light"
            >
              Ver outros imóveis em {property.neighborhood}
              <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-1" />
            </Link>
            <MapPin aria-hidden size={220} weight="thin" className="pointer-events-none absolute -bottom-10 -right-8 text-paper/10" />
          </section>
        </div>

        <aside aria-label="Valores e contato" className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <div className="border border-ink/25 border-t-8 border-t-accent bg-paper p-6">
              {unavailable ? (
                <>
                  <p className="font-display text-3xl font-extrabold">{STATUS_LABELS[property.status]}</p>
                  <p className="mt-3 text-surface-700">
                    Este imóvel já foi {property.status === "vendido" ? "vendido" : "alugado"}, mas posso indicar opções parecidas.
                  </p>
                  <SimilarLink property={property} className="mt-4" />
                </>
              ) : (
                <>
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-color">
                    {property.purpose === "venda" ? "Valor de venda" : "Aluguel"}
                  </p>
                  <PropertyPrice property={property} size="lg" className="mt-1" />
                  {(property.condoFee || property.iptu) && (
                    <dl className="mt-5 space-y-2 border-t hairline pt-4 text-sm">
                      {property.condoFee ? (
                        <div className="flex justify-between">
                          <dt className="text-surface-700">Condomínio</dt>
                          <dd>{formatCurrency(property.condoFee)}/mês</dd>
                        </div>
                      ) : null}
                      {property.iptu ? (
                        <div className="flex justify-between">
                          <dt className="text-surface-700">IPTU</dt>
                          <dd>{formatCurrency(property.iptu)}/ano</dd>
                        </div>
                      ) : null}
                    </dl>
                  )}
                  <div className="mt-6 hidden lg:block">
                    <ContactActions {...links} />
                  </div>
                </>
              )}
            </div>
            <p className="mt-4 text-sm text-surface-700">
              Atendimento direto com {settings.broker.name} · {settings.broker.creci}
            </p>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="container-editorial mt-24 border-t hairline pt-16 md:mt-32">
          <h2 id="related-title" className="text-[clamp(2.25rem,5vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
            Você também pode gostar
          </h2>
          <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <li key={p.id} className="flex">
                <PropertyCard property={p} className="w-full" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {!unavailable && (
        <MobileContactBar links={links} priceLabel={`${formatCurrency(property.price)}${perMonth}`} />
      )}
    </article>
  );
}

function DetailSkeleton() {
  return (
    <div className="container-editorial pt-10" aria-busy="true" aria-label="Carregando imóvel">
      <Skeleton className="h-4 w-64" />
      <Skeleton className="mt-6 h-14 w-3/4 max-w-3xl" />
      <Skeleton className="mt-4 h-5 w-80" />
      <Skeleton className="mt-8 h-[min(62vh,36rem)] w-full" />
      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-5/6" />
        </div>
        <Skeleton className="h-72 w-full lg:col-span-4" />
      </div>
    </div>
  );
}
