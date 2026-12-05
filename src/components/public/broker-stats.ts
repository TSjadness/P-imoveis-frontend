import type { PublicProperty, SiteSettings } from "@/lib/data/types";

export interface BrokerStats {
  yearsOfExperience: number;
  propertiesAnnounced: number;
  neighborhoodsServed: number;
}

/** Números do corretor: os do admin, ou calculados a partir dos imóveis publicados (nunca inventados). */
export function computeBrokerStats(settings: SiteSettings, properties: PublicProperty[]): BrokerStats {
  const { broker } = settings;
  return {
    yearsOfExperience: broker.yearsOfExperience,
    propertiesAnnounced: broker.propertiesAnnounced ?? properties.length,
    neighborhoodsServed:
      broker.neighborhoodsServed ??
      new Set(properties.filter((p) => p.neighborhood !== "Zona Rural").map((p) => `${p.city}|${p.neighborhood}`)).size,
  };
}
