import { Check } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";

import { CaptureForm } from "@/components/public/capture/capture-form";
import { PageIntro } from "@/components/public/page-intro";
import { getSiteSettings } from "@/lib/data/queries";
import { buildWhatsAppLink } from "@/lib/utils";
import { PageTransition } from "@/components/ui/page-transition";

export const metadata: Metadata = {
  title: "Anuncie seu imóvel",
  description:
    "Quer vender ou alugar seu imóvel em Caruaru e região? Envie os dados e as fotos: avaliação honesta, divulgação sem expor o endereço e filtro de interessados.",
  alternates: { canonical: "/anuncie" },
};

const PROCESS = [
  { title: "Você envia os dados", text: "Preencha o formulário com as informações e algumas fotos do imóvel." },
  { title: "Visita de avaliação", text: "Combino uma visita para conhecer o imóvel e avaliar o preço com base no mercado da região." },
  { title: "Anúncio caprichado", text: "Fotos, descrição e divulgação no site e nas redes, sem expor o endereço." },
  { title: "Negociação segura", text: "Filtro os interessados, acompanho as visitas e cuido da proposta até o contrato." },
];

export default async function CapturePage() {
  const settings = await getSiteSettings();
  const firstName = settings.broker.name.split(" ")[0];
  const whatsappHref = buildWhatsAppLink(
    settings.contacts.whatsapp,
    `Olá, ${firstName}! Acabei de enviar pelo site os dados do meu imóvel para anunciar.`,
  );

  return (
    <PageTransition className="pb-24">
      <PageIntro
        eyebrow="Para proprietários"
        title="Seu imóvel nas mãos de quem conhece a região"
        subtitle="Envie os dados e as fotos. Eu avalio, retorno o contato e, se fizer sentido para nós dois, começamos a divulgação."
      />

      <section aria-labelledby="process-title" className="container-editorial mt-16 md:mt-20">
        <h2 id="process-title" className="sr-only">
          Como funciona
        </h2>
        <ol className="grid border-t hairline sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS.map((step, i) => (
            <li
              key={step.title}
              className="border-b hairline py-8 sm:pr-8 lg:border-b-0 lg:border-r lg:px-8 lg:first:pl-0 lg:last:border-r-0"
            >
              <span aria-hidden className="font-mono text-[clamp(3rem,6vw,4.5rem)] font-semibold leading-none tracking-[-0.05em] text-accent-strong">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.025em]">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-surface-700">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="container-editorial mt-20 grid gap-14 lg:grid-cols-12 lg:gap-16">
        <aside aria-labelledby="benefits-title" className="lg:col-span-4">
          <div className="relative overflow-hidden bg-accent p-8 text-ink lg:sticky lg:top-24">
            <h2 id="benefits-title" className="text-3xl font-extrabold leading-[0.98] tracking-[-0.035em]">
              O que você ganha
            </h2>
            <ul className="mt-6 space-y-4">
              {settings.captureBenefits.map((benefit) => (
                <li key={benefit} className="flex gap-3 border-t border-ink/40 pt-4">
                  <Check size={20} weight="bold" aria-hidden className="mt-0.5 shrink-0" />
                  {benefit}
                </li>
              ))}
            </ul>
            <p className="mt-8 font-mono text-xs uppercase tracking-[0.06em]">
              Atendimento com {settings.broker.name} · {settings.broker.creci}
            </p>
          </div>
        </aside>

        <section aria-labelledby="capture-form-title" className="min-w-0 lg:col-span-8">
          <h2 id="capture-form-title" className="text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
            Conte sobre o imóvel
          </h2>
          <p className="mt-3 max-w-xl text-surface-700">Leva uns 5 minutos. Os campos marcados como opcionais podem ficar em branco.</p>
          <div className="mt-10">
            <CaptureForm cities={settings.cities} whatsappHref={whatsappHref} />
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
