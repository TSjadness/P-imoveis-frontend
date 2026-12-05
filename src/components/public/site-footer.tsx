import { EnvelopeSimple, InstagramLogo, Phone, WhatsappLogo } from "@phosphor-icons/react/ssr";
import { cacheLife } from "next/cache";
import Link from "next/link";

import type { SiteSettings } from "@/lib/data/types";
import { buildPhoneLink, buildWhatsAppLink } from "@/lib/utils";

import { CAPTURE_LINK, MAIN_NAV } from "./site-nav";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const LABEL = "font-mono text-xs font-medium uppercase tracking-[0.08em] text-paper/60";

/** Rodapé Tinta: colunas com rótulos mono, fios de 1px e o nome do site em tamanho gigante (também é o link para o início). */
export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const { contacts, broker } = settings;
  const channels = [
    { href: buildWhatsAppLink(contacts.whatsapp), label: "WhatsApp", value: contacts.phone, icon: WhatsappLogo, external: true },
    { href: buildPhoneLink(contacts.phone), label: "Telefone", value: contacts.phone, icon: Phone, external: false },
    { href: `mailto:${contacts.email}`, label: "E-mail", value: contacts.email, icon: EnvelopeSimple, external: false },
    ...(contacts.instagram
      ? [{ href: `https://instagram.com/${contacts.instagram}`, label: "Instagram", value: `@${contacts.instagram}`, icon: InstagramLogo, external: true }]
      : []),
  ];

  const words = settings.siteName.split(" ");
  const lastWord = words.length > 1 ? words.pop() : undefined;

  return (
    <footer className="bg-ink text-paper">
      <div className="container-editorial grid gap-12 border-b border-paper/15 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <p className={LABEL}>Corretor</p>
          <p className="mt-4 font-display text-3xl font-extrabold leading-none tracking-[-0.03em]">{broker.name}</p>
          <p className="mt-2 font-mono text-sm text-accent-light">{broker.creci}</p>
          <p className="mt-6 max-w-sm text-paper/75">{settings.tagline}</p>
          <p className="mt-4 text-sm text-paper/70">{settings.serviceRegion}</p>
        </div>

        <div className="md:col-span-4">
          <h2 className={LABEL}>Contato</h2>
          <ul className="mt-5 space-y-3">
            {channels.map(({ href, label, value, icon: Icon, external }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group inline-flex items-center gap-3 transition-colors hover:text-accent-light"
                >
                  <Icon size={20} aria-hidden />
                  <span>
                    <span className="sr-only">{label}: </span>
                    {value}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-paper/70">{settings.serviceHours}</p>
        </div>

        <nav aria-label="Rodapé" className="md:col-span-3">
          <h2 className={LABEL}>Navegação</h2>
          <ul className="mt-5 space-y-3">
            {[...MAIN_NAV, CAPTURE_LINK, { href: "/privacidade", label: "Política de privacidade" }].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-accent-light">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Nome do site gigante: decoração tipográfica que também leva ao início. */}
      <div className="container-editorial overflow-hidden py-8 md:py-12">
        <Link
          href="/"
          aria-label={`${settings.siteName}: página inicial`}
          className="block font-display text-[clamp(3.25rem,13.5vw,14rem)] font-extrabold leading-[0.82] tracking-[-0.05em] text-paper transition-colors hover:text-accent"
        >
          {words.join(" ")}
          {lastWord && <span className="text-accent"> {lastWord}</span>}
        </Link>
      </div>

      <div className="border-t border-paper/15">
        <div className="container-editorial flex flex-col gap-2 py-6 font-mono text-xs uppercase tracking-[0.05em] text-paper/60 md:flex-row md:justify-between">
          <p>
            © <CurrentYear /> {settings.siteName}. Todos os direitos reservados.
          </p>
          <p>O endereço dos imóveis é informado apenas a interessados.</p>
        </div>
      </div>
    </footer>
  );
}
