import type { MetadataRoute } from "next";

import { getPublicProperties, getSiteSettings } from "@/lib/data/queries";
import { siteUrl } from "@/lib/utils";

/** Páginas públicas + imóveis publicados. O /admin nunca entra. Invalida junto com as tags de dados. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [properties, settings] = await Promise.all([getPublicProperties(), getSiteSettings()]);
  const latest = properties.reduce((max, p) => (p.updatedAt > max ? p.updatedAt : max), settings.updatedAt);

  const pages: MetadataRoute.Sitemap = [
    { url: siteUrl("/"), lastModified: latest, changeFrequency: "daily", priority: 1 },
    { url: siteUrl("/imoveis"), lastModified: latest, changeFrequency: "daily", priority: 0.9 },
    { url: siteUrl("/anuncie"), lastModified: settings.updatedAt, changeFrequency: "monthly", priority: 0.7 },
    { url: siteUrl("/sobre"), lastModified: settings.updatedAt, changeFrequency: "monthly", priority: 0.6 },
    { url: siteUrl("/contato"), lastModified: settings.updatedAt, changeFrequency: "monthly", priority: 0.6 },
    { url: siteUrl("/privacidade"), lastModified: settings.privacyPolicy.updatedAt, changeFrequency: "yearly", priority: 0.2 },
  ];

  const listings: MetadataRoute.Sitemap = properties.map((p) => ({
    url: siteUrl(`/imoveis/${p.slug}`),
    lastModified: p.updatedAt,
    changeFrequency: "weekly",
    priority: p.status === "vendido" || p.status === "alugado" ? 0.3 : 0.8,
    images: p.media.slice(0, 5).map((m) => (m.url.startsWith("http") ? m.url : siteUrl(m.url))),
  }));

  return [...pages, ...listings];
}
