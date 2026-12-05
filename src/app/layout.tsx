import type { Metadata, Viewport } from "next";

import { PrimeProvider } from "@/components/providers/prime-provider";
import { getSiteSettings } from "@/lib/data/queries";
import { brandCssVars } from "@/lib/theme/brand-vars";
import { cn, siteUrl } from "@/lib/utils";

import { bricolage, geist, geistMono } from "./fonts";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: settings.seo.title, template: `%s · ${settings.siteName}` },
    description: settings.seo.description,
    applicationName: settings.siteName,
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: settings.siteName,
      title: settings.seo.title,
      description: settings.seo.description,
      // Imagem: src/app/opengraph-image.tsx (usa a foto de SEO do admin, se houver).
    },
    twitter: { card: "summary_large_image" },
    icons: settings.favicon ? { icon: settings.favicon.url } : undefined,
  };
}

export async function generateViewport(): Promise<Viewport> {
  const settings = await getSiteSettings();
  return { themeColor: settings.theme.background, colorScheme: "light" };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSiteSettings();

  return (
    <html
      lang="pt-BR"
      // Tema do Skeleton UI com as cores da marca (src/styles/skeleton-theme.css).
      data-theme="corretor"
      // globals.css liga scroll suave no <html>; o Next exige este atributo para desligá-lo nas trocas de rota.
      data-scroll-behavior="smooth"
      className={cn(bricolage.variable, geist.variable, geistMono.variable, "h-full antialiased")}
      style={brandCssVars(settings.theme)}
    >
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <PrimeProvider>{children}</PrimeProvider>
      </body>
    </html>
  );
}
