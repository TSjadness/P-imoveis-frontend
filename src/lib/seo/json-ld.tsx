import type { PublicProperty, SiteSettings } from "@/lib/data/types";
import { TYPE_LABELS } from "@/lib/labels";
import { siteUrl } from "@/lib/utils";

type JsonLdObject = Record<string, unknown>;

/** Renderiza JSON-LD com escape de "<" (evita fechar a tag <script> por conteúdo). */
export function JsonLd({ data }: { data: JsonLdObject | JsonLdObject[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

function absolute(url: string): string {
  return url.startsWith("http") ? url : siteUrl(url);
}

const AVAILABILITY: Record<PublicProperty["status"], string> = {
  disponivel: "https://schema.org/InStock",
  reservado: "https://schema.org/LimitedAvailability",
  vendido: "https://schema.org/SoldOut",
  alugado: "https://schema.org/SoldOut",
};

/** schema.org RealEstateListing + Offer. Endereço só com bairro e cidade. */
export function propertyJsonLd(p: PublicProperty, settings: SiteSettings): JsonLdObject {
  const url = siteUrl(`/imoveis/${p.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "@id": url,
    url,
    name: p.title,
    description: p.description,
    datePosted: p.createdAt,
    dateModified: p.updatedAt,
    image: p.media.map((m) => absolute(m.url)),
    identifier: p.code,
    about: {
      "@type": p.type === "apartamento" ? "Apartment" : p.type === "casa" ? "SingleFamilyResidence" : "Place",
      name: `${TYPE_LABELS[p.type]} em ${p.neighborhood}, ${p.city}`,
      address: { "@type": "PostalAddress", addressLocality: p.city, streetAddress: p.neighborhood, addressCountry: "BR" },
      ...(p.bedrooms > 0 && { numberOfRooms: p.bedrooms }),
      ...(p.bathrooms > 0 && { numberOfBathroomsTotal: p.bathrooms }),
      ...(p.areaBuilt > 0 && { floorSize: { "@type": "QuantitativeValue", value: p.areaBuilt, unitCode: "MTK" } }),
    },
    offers: {
      "@type": "Offer",
      price: p.price,
      priceCurrency: "BRL",
      availability: AVAILABILITY[p.status],
      businessFunction: p.purpose === "venda" ? "https://purl.org/goodrelations/v1#Sell" : "https://purl.org/goodrelations/v1#LeaseOut",
      ...(p.purpose === "aluguel" && {
        priceSpecification: { "@type": "UnitPriceSpecification", price: p.price, priceCurrency: "BRL", unitCode: "MON" },
      }),
      seller: { "@type": "RealEstateAgent", name: settings.broker.name, telephone: settings.contacts.phone, url: siteUrl() },
    },
  };
}

/** schema.org RealEstateAgent (home). Só dados reais do admin: nada de avaliações ou números inventados. */
export function realEstateAgentJsonLd(settings: SiteSettings): JsonLdObject {
  const { broker, contacts } = settings;
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": `${url}/#corretor`,
    name: settings.siteName,
    description: settings.seo.description,
    slogan: settings.tagline,
    url,
    telephone: contacts.phone,
    email: contacts.email,
    ...(settings.logo && { logo: absolute(settings.logo.url) }),
    ...(broker.photo && { image: absolute(broker.photo.url) }),
    address: { "@type": "PostalAddress", addressLocality: settings.cities[0], addressRegion: "PE", addressCountry: "BR" },
    areaServed: settings.cities.map((name) => ({ "@type": "City", name })),
    founder: { "@type": "Person", name: broker.name, jobTitle: "Corretor de imóveis", identifier: broker.creci },
    ...(contacts.instagram && { sameAs: [`https://instagram.com/${contacts.instagram}`] }),
  };
}
