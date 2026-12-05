import { ArrowUpRight, Clock, EnvelopeSimple, InstagramLogo, MapPinArea, Phone, WhatsappLogo } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";

import { PageIntro } from "@/components/public/page-intro";
import { ContactForm } from "@/components/public/contact/contact-form";
import { getSiteSettings } from "@/lib/data/queries";
import { buildPhoneLink, buildWhatsAppLink } from "@/lib/utils";
import { PageTransition } from "@/components/ui/page-transition";

export const metadata: Metadata = {
  title: "Contato",
  description: "Fale com o corretor por WhatsApp, telefone, e-mail ou pelo formulário. Atendimento em Caruaru e região.",
  alternates: { canonical: "/contato" },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const { contacts, broker } = settings;
  const firstName = broker.name.split(" ")[0];
  const whatsappHref = buildWhatsAppLink(contacts.whatsapp, `Olá, ${firstName}! Vim pela página de contato do site.`);

  const channels = [
    { label: "WhatsApp", value: contacts.phone, href: whatsappHref, icon: WhatsappLogo, external: true, note: "Resposta mais rápida" },
    { label: "Telefone", value: contacts.phone, href: buildPhoneLink(contacts.phone), icon: Phone, external: false },
    { label: "E-mail", value: contacts.email, href: `mailto:${contacts.email}`, icon: EnvelopeSimple, external: false },
    ...(contacts.instagram
      ? [
          {
            label: "Instagram",
            value: `@${contacts.instagram}`,
            href: `https://instagram.com/${contacts.instagram}`,
            icon: InstagramLogo,
            external: true,
          },
        ]
      : []),
  ];

  return (
    <PageTransition className="pb-24">
      <PageIntro
        eyebrow="Contato"
        title="Vamos conversar sobre o seu próximo endereço"
        subtitle={`Escolha o canal que preferir. Quem responde é o próprio ${firstName}, sem central de atendimento.`}
      />

      <div className="container-editorial mt-12 grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 lg:col-span-5">
          <h2 className="sr-only">Canais de atendimento</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {channels.map(({ label, value, href, icon: Icon, external, note }, i) => (
              <li key={label} className={i === 0 ? "sm:col-span-2 lg:col-span-1" : undefined}>
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={
                    i === 0
                      ? "group flex h-full items-center gap-4 bg-accent p-5 text-ink transition-colors hover:bg-ink hover:text-paper"
                      : "group flex h-full flex-col justify-between gap-6 border border-ink/25 bg-paper p-5 transition-colors hover:bg-ink hover:text-paper"
                  }
                >
                  <span className="flex items-start justify-between gap-3">
                    <Icon size={i === 0 ? 34 : 26} weight={label === "WhatsApp" ? "fill" : "regular"} aria-hidden />
                    <ArrowUpRight size={20} aria-hidden className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-xs font-medium uppercase tracking-[0.08em] opacity-80">
                      {label}
                      {note && <span className="ml-2 normal-case tracking-normal">· {note}</span>}
                    </span>
                    <span className="mt-1 block truncate font-display text-[clamp(1.25rem,2vw,1.6rem)] font-extrabold leading-tight tracking-[-0.025em]">{value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <dl className="mt-3 grid divide-y divide-ink/15 border border-ink/25 bg-paper">
            <div className="p-5">
              <dt className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-surface-700">
                <Clock size={16} aria-hidden />
                Horário de atendimento
              </dt>
              <dd className="mt-2 text-lg">{settings.serviceHours}</dd>
            </div>
            <div className="p-5">
              <dt className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-surface-700">
                <MapPinArea size={16} aria-hidden />
                Região atendida
              </dt>
              <dd className="mt-2 text-lg">{settings.serviceRegion}</dd>
            </div>
            <div className="bg-ink p-5 font-mono text-xs uppercase tracking-[0.06em] text-paper">
              <dt className="sr-only">Corretor responsável</dt>
              <dd>
                {broker.name} · {broker.creci}
              </dd>
            </div>
          </dl>
        </div>

        <section aria-labelledby="contact-form-title" className="min-w-0 border border-ink/25 border-t-8 border-t-accent bg-paper p-6 sm:p-10 lg:col-span-7">
          <h2 id="contact-form-title" className="text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
            Prefere escrever? Deixe sua mensagem
          </h2>
          <p className="mt-3 text-surface-700">Retorno pelo canal que você indicar, no horário de atendimento.</p>
          <div className="mt-8">
            <ContactForm whatsappHref={whatsappHref} />
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
