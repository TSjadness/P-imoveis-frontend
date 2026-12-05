import type { ReactNode } from "react";

import { computeBrokerStats } from "@/components/public/broker-stats";
import { BrokerSection } from "@/components/public/home/broker-section";
import { CaptureSection } from "@/components/public/home/capture-section";
import { FaqAccordion } from "@/components/public/home/faq-section";
import { FeaturedSection } from "@/components/public/home/featured-section";
import { FinalCta } from "@/components/public/home/final-cta";
import { HeroSection } from "@/components/public/home/hero-section";
import { HowItWorks } from "@/components/public/home/how-it-works";
import { MarqueeBand, type MarqueeEntry } from "@/components/public/home/marquee-band";
import type { NeighborhoodEntry } from "@/components/public/home/neighborhoods-list";
import { NeighborhoodsSection } from "@/components/public/home/neighborhoods-section";
import { OpportunitiesSection } from "@/components/public/home/opportunities-section";
import { SectionHeading } from "@/components/public/home/section-heading";
import { TypesSection } from "@/components/public/home/types-section";
import { coverOf, isUnavailable } from "@/components/property/property-media";
import { isPriceReduced } from "@/lib/data/query/property-query";
import { getPropertyFacets, getPublicProperties, getSiteSettings } from "@/lib/data/queries";
import type { HomeSection, HomeSectionId, PublicProperty, SiteSettings } from "@/lib/data/types";
import { TYPE_LABELS_PLURAL } from "@/lib/labels";
import { catalogHref } from "@/lib/search-params";
import { JsonLd, realEstateAgentJsonLd } from "@/lib/seo/json-ld";
import { buildPhoneLink, buildWhatsAppLink } from "@/lib/utils";
import { PageTransition } from "@/components/ui/page-transition";

// ---------------------------------------------------------------- dados derivados

function pickFeatured(properties: PublicProperty[]): PublicProperty[] {
  const featured = properties.filter((p) => p.featured);
  // Disponíveis primeiro; um vendido em destaque aparece por último, com selo.
  return [...featured.filter((p) => !isUnavailable(p)), ...featured.filter(isUnavailable)].slice(0, 5);
}

function neighborhoodEntries(properties: PublicProperty[]): NeighborhoodEntry[] {
  const map = new Map<string, NeighborhoodEntry>();
  for (const p of properties) {
    const key = `${p.city}|${p.neighborhood}`;
    const entry = map.get(key);
    if (entry) {
      entry.count += 1;
      entry.image ??= coverOf(p);
    } else {
      map.set(key, {
        name: p.neighborhood,
        city: p.city,
        count: 1,
        href: catalogHref({ city: p.city, neighborhood: p.neighborhood }),
        image: coverOf(p),
      });
    }
  }
  return [...map.values()]
    .filter((e) => e.name !== "Zona Rural")
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "pt-BR"))
    .slice(0, 8);
}

function marqueeEntries(settings: SiteSettings, properties: PublicProperty[], hoods: NeighborhoodEntry[]): MarqueeEntry[] {
  const cities = settings.cities.map((city) => ({ label: city, href: catalogHref({ city }) }));
  const neighborhoods = hoods.slice(0, 6).map((h) => ({ label: h.name, href: h.href }));
  const types = [...new Set(properties.map((p) => p.type))].map((type) => ({
    label: TYPE_LABELS_PLURAL[type],
    href: catalogHref({ type }),
  }));
  // Intercala para a faixa não ficar "cidades, depois bairros, depois tipos".
  const lists = [cities, neighborhoods, types];
  const out: MarqueeEntry[] = [];
  for (let i = 0; i < Math.max(...lists.map((l) => l.length)); i++) {
    for (const list of lists) if (list[i]) out.push(list[i]);
  }
  return out;
}

// ---------------------------------------------------------------- página

export default async function HomePage() {
  const [settings, properties, facets] = await Promise.all([getSiteSettings(), getPublicProperties(), getPropertyFacets()]);

  const featured = pickFeatured(properties);
  const reduced = properties.filter((p) => isPriceReduced(p) && !isUnavailable(p));
  const hoods = neighborhoodEntries(properties);
  const captureImage = coverOf(properties.find((p) => p.type === "casa" && p.media.length > 1) ?? properties[0] ?? { media: [] });
  const whatsappHref = buildWhatsAppLink(
    settings.contacts.whatsapp,
    `Olá, ${settings.broker.name.split(" ")[0]}! Vim pelo site e gostaria de ajuda para encontrar um imóvel.`,
  );

  const visible = settings.homeSections.filter((s) => s.visible);
  // Numeração editorial (01, 02…) só para as seções com cabeçalho.
  const numbered: HomeSectionId[] = ["featured", "types", "neighborhoods", "opportunities", "broker", "how-it-works", "capture", "faq"];
  const indexOf = (id: HomeSectionId) => visible.filter((s) => numbered.includes(s.id)).findIndex((s) => s.id === id) + 1;
  const total = visible.filter((s) => numbered.includes(s.id)).length;
  const finalImage = coverOf(properties.find((p) => p.featured && p.media.length > 0) ?? properties[0] ?? { media: [] });

  const render: Record<HomeSectionId, (section: HomeSection) => ReactNode> = {
    hero: (s) => <HeroSection section={s} properties={properties} featured={featured} cities={settings.cities} />,
    marquee: (s) => <MarqueeBand section={s} entries={marqueeEntries(settings, properties, hoods)} />,
    featured: (s) => <FeaturedSection section={s} index={indexOf("featured")} total={total} properties={featured} />,
    types: (s) => <TypesSection section={s} index={indexOf("types")} total={total} types={facets.types} />,
    neighborhoods: (s) => <NeighborhoodsSection section={s} index={indexOf("neighborhoods")} total={total} entries={hoods} />,
    opportunities: (s) => <OpportunitiesSection section={s} index={indexOf("opportunities")} total={total} properties={reduced} />,
    broker: (s) => (
      <BrokerSection section={s} index={indexOf("broker")} total={total} broker={settings.broker} stats={computeBrokerStats(settings, properties)} />
    ),
    "how-it-works": (s) =>
      settings.howItWorks.length > 0 && (
        <section aria-labelledby="how-title" className="bg-ink py-20 text-paper md:py-28">
          <div className="container-editorial">
            <HowItWorks
              steps={settings.howItWorks}
              heading={
                <SectionHeading
                  id="how-title"
                  index={indexOf("how-it-works")}
                  total={total}
                  eyebrow={s.eyebrow}
                  title={s.title}
                  subtitle={s.subtitle}
                  tone="paper"
                />
              }
            />
          </div>
        </section>
      ),
    capture: (s) => <CaptureSection section={s} index={indexOf("capture")} total={total} benefits={settings.captureBenefits} image={captureImage} />,
    faq: (s) =>
      settings.faq.length > 0 && (
        <section aria-labelledby="faq-title" className="container-editorial grid gap-10 py-20 md:grid-cols-12 md:py-28">
          <div className="md:col-span-4">
            <div className="md:sticky md:top-28">
              <SectionHeading id="faq-title" index={indexOf("faq")} total={total} eyebrow={s.eyebrow} title={s.title} subtitle={s.subtitle} />
            </div>
          </div>
          <div className="md:col-span-8">
            <FaqAccordion items={settings.faq} />
          </div>
        </section>
      ),
    "final-cta": (s) => (
      <FinalCta
        section={s}
        whatsappHref={whatsappHref}
        phone={settings.contacts.phone}
        phoneHref={buildPhoneLink(settings.contacts.phone)}
        serviceHours={settings.serviceHours}
        image={finalImage}
      />
    ),
  };

  return (
    <PageTransition>
      <JsonLd data={realEstateAgentJsonLd(settings)} />
      {visible.map((section) => (
        <div key={section.id} data-section={section.id}>
          {render[section.id](section)}
        </div>
      ))}
    </PageTransition>
  );
}
