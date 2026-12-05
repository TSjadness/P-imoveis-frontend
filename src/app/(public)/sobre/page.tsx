import { ArrowUpRight, CalendarCheck, Handshake, Key, Quotes, SealCheck, SignIn } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { InView } from "@/components/fx/in-view";
import { NumberTicker } from "@/components/fx/number-ticker";
import { computeBrokerStats } from "@/components/public/broker-stats";
import { FinalCta } from "@/components/public/home/final-cta";
import { getPropertyFacets, getPublicProperties, getPublicTestimonials, getSiteSettings } from "@/lib/data/queries";
import { catalogHref } from "@/lib/search-params";
import { buildPhoneLink, buildWhatsAppLink, plural } from "@/lib/utils";
import { PageTransition } from "@/components/ui/page-transition";

export const metadata: Metadata = {
  title: "Sobre",
  description:
    "Conheça o corretor, a forma de trabalhar e os serviços: compra e venda, locação, visitas acompanhadas e orientação na negociação em Caruaru e região.",
  alternates: { canonical: "/sobre" },
};

const SERVICES = [
  {
    icon: Key,
    title: "Compra e venda",
    text: "Do primeiro filtro à escritura: seleção de imóveis compatíveis, avaliação de preço e acompanhamento da documentação.",
  },
  {
    icon: SignIn,
    title: "Locação",
    text: "Imóveis residenciais e comerciais para alugar, com análise de cadastro e contrato claro para as duas partes.",
  },
  {
    icon: CalendarCheck,
    title: "Visitas acompanhadas",
    text: "Visitas nos horários que funcionam para você, com as informações do imóvel e do bairro em mãos.",
  },
  {
    icon: Handshake,
    title: "Orientação na negociação",
    text: "Proposta, contraproposta, financiamento e garantias explicados sem letras miúdas, até a entrega das chaves.",
  },
];

export default async function AboutPage() {
  const [settings, properties, facets, testimonials] = await Promise.all([
    getSiteSettings(),
    getPublicProperties(),
    getPropertyFacets(),
    getPublicTestimonials(),
  ]);
  const { broker, contacts } = settings;
  const stats = computeBrokerStats(settings, properties);
  const firstName = broker.name.split(" ")[0];
  const finalCta = settings.homeSections.find((s) => s.id === "final-cta");
  const whatsappHref = buildWhatsAppLink(contacts.whatsapp, `Olá, ${firstName}! Vim pela página "Sobre" do site.`);

  const cityCounts = new Map(facets.cities.map((c) => [c.value, c.count]));
  const cities = [...new Set([...settings.cities, ...facets.cities.map((c) => c.value)])];

  const numbers = [
    { value: stats.yearsOfExperience, label: "anos de experiência" },
    { value: stats.propertiesAnnounced, label: "imóveis anunciados" },
    { value: stats.neighborhoodsServed, label: "bairros atendidos" },
  ].filter((n) => n.value > 0);

  return (
    <PageTransition>
      {/* Abertura: nome grande + retrato com recorte em arco */}
      <header className="bg-ink pb-16 pt-12 text-paper md:pb-24 md:pt-20">
      <div className="container-editorial grid items-end gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-light">
            <span aria-hidden className="h-px w-10 bg-current" />
            Sobre
          </p>
          <h1 className="mt-6 text-[clamp(3.25rem,9vw,8.5rem)] font-extrabold leading-[0.88] tracking-[-0.05em]">{broker.name}</h1>
          <p className="mt-8 max-w-xl text-xl leading-relaxed text-paper/80">{settings.tagline}</p>
          <p className="mt-8 inline-flex items-center gap-2 bg-ipe px-4 py-3 font-mono text-sm font-semibold uppercase tracking-[0.04em] text-ink">
            <SealCheck size={20} weight="fill" aria-hidden />
            {broker.creci}
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-sm lg:col-span-4 lg:col-start-9">
          <div aria-hidden className="absolute -bottom-3 -right-3 h-full w-full rounded-xl bg-accent" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-surface-200">
            {broker.photo && (
              <Image
                src={broker.photo.url}
                alt={broker.photo.alt || `Foto de ${broker.name}`}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 24rem, 80vw"
                className="object-cover grayscale-[0.2]"
              />
            )}
          </div>
        </div>
      </div>
      </header>

      {/* Filosofia */}
      <section aria-labelledby="philosophy-title" className="container-editorial mt-20 grid gap-12 pt-4 md:mt-28 lg:grid-cols-12">
        <h2 id="philosophy-title" className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-strong lg:col-span-3">
          Como eu trabalho
        </h2>
        <div className="lg:col-span-8 lg:col-start-5">
          {broker.quote && (
            <figure className="relative">
              <Quotes size={56} weight="fill" aria-hidden className="-ml-1 text-accent" />
              <blockquote className="mt-2 font-display text-[clamp(2rem,4.6vw,4rem)] font-extrabold leading-[1] tracking-[-0.035em]">
                {broker.quote}
              </blockquote>
            </figure>
          )}
          <div className="mt-10 max-w-2xl space-y-5 text-lg leading-relaxed text-surface-800">
            {broker.bio.split(/\n{2,}/).map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Números (do admin ou calculados) */}
      {numbers.length > 0 && (
        <section aria-label="Em números" className="container-editorial mt-20">
          <dl className="grid border-y hairline sm:grid-cols-3">
            {numbers.map((n) => (
              <div key={n.label} className="flex flex-col-reverse border-b hairline py-8 last:border-b-0 sm:border-b-0 sm:border-r sm:px-8 sm:first:pl-0 sm:last:border-r-0">
                <dt className="mt-2 text-surface-700">{n.label}</dt>
                <dd className="font-mono text-[clamp(3.5rem,8vw,6.5rem)] font-semibold leading-none tracking-[-0.05em] text-ink">
                  <NumberTicker value={n.value} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Serviços: lista editorial em duas colunas assimétricas */}
      <section aria-labelledby="services-title" className="container-editorial mt-24 grid gap-12 md:mt-32 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-strong">Serviços</p>
            <h2 id="services-title" className="mt-4 text-[clamp(2.25rem,5vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
              Um corretor do começo ao fim
            </h2>
            <p className="mt-5 max-w-sm text-lg text-surface-700">Você fala com a mesma pessoa em todas as etapas.</p>
          </div>
        </div>
        <ol className="lg:col-span-7 lg:col-start-6">
          {SERVICES.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="border-t hairline last:border-b">
              <InView delay={i * 0.06} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 py-8 sm:grid-cols-[4rem_minmax(0,1fr)_auto]">
                <span aria-hidden className="row-span-2 font-mono text-4xl font-semibold leading-none text-accent-strong sm:row-span-1">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-[clamp(1.5rem,2.6vw,2rem)] font-extrabold leading-tight tracking-[-0.025em]">{title}</h3>
                <Icon size={36} weight="duotone" aria-hidden className="hidden text-brand sm:block" />
                <p className="max-w-xl leading-relaxed text-surface-700 sm:col-start-2 sm:col-end-4">{text}</p>
              </InView>
            </li>
          ))}
        </ol>
      </section>

      {/* Região atendida */}
      <section aria-labelledby="region-title" className="relative mt-24 overflow-hidden bg-ink py-20 text-paper md:mt-32 md:py-28">
        <div className="container-editorial grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-light">Região</p>
            <h2 id="region-title" className="mt-4 text-[clamp(2.25rem,5vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
              Onde eu atuo
            </h2>
            <p className="mt-5 max-w-sm text-lg text-paper/80">{settings.serviceRegion}</p>
          </div>
          <ul className="lg:col-span-7 lg:col-start-6">
            {cities.map((city) => {
              const count = cityCounts.get(city) ?? 0;
              return (
                <li key={city} className="border-t border-paper/25 last:border-b">
                  <Link
                    href={catalogHref({ city })}
                    className="group flex items-baseline justify-between gap-6 py-5 transition-colors hover:text-accent-light"
                  >
                    <span className="font-display text-[clamp(2.25rem,5.5vw,4.5rem)] font-extrabold leading-none tracking-[-0.04em]">{city}</span>
                    <span className="inline-flex shrink-0 items-center gap-2 text-sm text-paper/75 group-hover:text-accent-light">
                      {count > 0 ? plural(count, "imóvel", "imóveis") : "Sob consulta"}
                      <ArrowUpRight size={18} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Depoimentos: só os reais, autorizados e marcados como visíveis no admin */}
      {testimonials.length > 0 && (
        <section aria-labelledby="testimonials-title" className="container-editorial mt-24 md:mt-32">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-strong">Depoimentos</p>
          <h2 id="testimonials-title" className="mt-4 text-[clamp(2.25rem,5vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
            Quem já foi atendido
          </h2>
          <ul className="mt-12 grid gap-x-12 gap-y-14 md:grid-cols-2">
            {testimonials.map((t, i) => (
              <li key={t.id} className={i % 2 === 1 ? "md:mt-16" : undefined}>
                <figure className="border-t hairline pt-6">
                  <Quotes size={36} weight="fill" aria-hidden className="text-accent" />
                  <blockquote className="mt-3 font-display text-[clamp(1.35rem,2.2vw,1.75rem)] font-bold leading-snug tracking-[-0.02em]">{t.text}</blockquote>
                  <figcaption className="mt-5 text-sm text-surface-700">
                    <span className="font-semibold text-ink">{t.name}</span>
                    {t.context && <> · {t.context}</>}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Institucional */}
      <section aria-labelledby="institutional-title" className="container-editorial mt-24 grid gap-10 md:mt-32 lg:grid-cols-12">
        <h2 id="institutional-title" className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-strong lg:col-span-3">
          Institucional
        </h2>
        <div className="grid gap-8 sm:grid-cols-2 lg:col-span-8 lg:col-start-5">
          <div>
            <p className="font-mono text-3xl font-semibold">{broker.creci}</p>
            <p className="mt-3 leading-relaxed text-surface-700">
              Corretor de imóveis autônomo, inscrito no Conselho Regional de Corretores de Imóveis de Pernambuco. A inscrição
              pode ser consultada no site do CRECI-PE.
            </p>
          </div>
          <div>
            <p className="font-display text-3xl font-extrabold tracking-[-0.03em]">Seus dados protegidos</p>
            <p className="mt-3 leading-relaxed text-surface-700">
              O endereço dos imóveis só é informado a interessados, e os dados enviados pelo site seguem a{" "}
              <Link href="/privacidade" className="font-semibold text-accent-strong underline underline-offset-2">
                política de privacidade
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {finalCta && (
        <div className="mt-16">
          <FinalCta
            section={{ ...finalCta, visible: true }}
            whatsappHref={whatsappHref}
            phone={contacts.phone}
            phoneHref={buildPhoneLink(contacts.phone)}
            serviceHours={settings.serviceHours}
          />
        </div>
      )}
    </PageTransition>
  );
}
