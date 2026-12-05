import type { Metadata } from "next";

import { toFavoriteItem } from "@/components/favorites/favorite-item";
import { FavoritesView } from "@/components/favorites/favorites-view";
import { PageIntro } from "@/components/public/page-intro";
import { PageTransition } from "@/components/ui/page-transition";
import { getPublicProperties, getSiteSettings } from "@/lib/data/queries";
import { buildWhatsAppLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Meus favoritos",
  description: "Os imóveis que você salvou, para comparar com calma e enviar ao corretor.",
  // Página pessoal (a lista fica no navegador de cada visitante): não faz sentido indexar.
  robots: { index: false, follow: true },
  alternates: { canonical: "/favoritos" },
};

export default async function FavoritesPage() {
  const [properties, settings] = await Promise.all([getPublicProperties(), getSiteSettings()]);
  const items = properties.map(toFavoriteItem);

  return (
    <PageTransition className="pb-24">
      {/* O título vem do servidor (a lista em si só existe no navegador): é o que aparece primeiro, sem esperar o JavaScript. */}
      <PageIntro
        eyebrow="Favoritos"
        title="Seus imóveis salvos"
        subtitle="Toque no coração de um imóvel para guardá-lo aqui. Depois é só comparar e enviar a lista ao corretor."
      />
      <div className="container-editorial">
      <FavoritesView
        items={items}
        whatsappPhone={settings.contacts.whatsapp}
        brokerFirstName={settings.broker.name.split(" ")[0]}
        emptyWhatsappHref={buildWhatsAppLink(
          settings.contacts.whatsapp,
          `Olá, ${settings.broker.name.split(" ")[0]}! Vim pelo site e gostaria de ajuda para encontrar um imóvel.`,
        )}
      />
      </div>
    </PageTransition>
  );
}
