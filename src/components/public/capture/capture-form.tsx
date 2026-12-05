"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, LockSimple, PaperPlaneTilt, WhatsappLogo } from "@phosphor-icons/react";
import Link from "next/link";
import { useId, useState, useSyncExternalStore, type ReactNode } from "react";
import { Controller, useForm, useWatch, type Path } from "react-hook-form";

import { submitCapture } from "@/app/(public)/anuncie/actions";
import { ChoiceGroup } from "@/components/forms/choice-group";
import { ConsentCheckbox } from "@/components/forms/consent-checkbox";
import { describedBy, FormField, Honeypot, inputClass } from "@/components/forms/form-field";
import { FormSuccess } from "@/components/forms/form-success";
import { toast } from "@/components/ui/toast";
import { PROPERTY_PURPOSES, PROPERTY_TYPES } from "@/lib/data/types";
import { PURPOSE_BADGES, TYPE_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { captureSchema, type CaptureFormInput, type CaptureFormOutput } from "@/lib/validation/capture";
import { onlyDigits } from "@/lib/validation/common";

import { PhotoPicker, type PickedPhoto } from "./photo-picker";

const EMPTY: CaptureFormInput = {
  owner: { name: "", phone: "", email: "", relation: "proprietario" },
  property: {
    purpose: "venda",
    type: "casa",
    city: "",
    neighborhood: "",
    address: "",
    areaBuilt: "",
    areaLand: "",
    bedrooms: "",
    bathrooms: "",
    parking: "",
    priceToBeAgreed: false,
    expectedPrice: "",
    description: "",
  },
  consents: { contact: false, dataProcessing: false },
};

const thousands = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });

/** "480000" → "480.000" enquanto digita. */
function maskMoney(value: string): string {
  const digits = onlyDigits(value).replace(/^0+/, "").slice(0, 10);
  return digits ? thousands.format(Number(digits)) : "";
}

/** Grupo de campos com título à esquerda (role="group" no lugar de <fieldset>, que não aceita esse layout). */
function Fieldset({ legend, description, children }: { legend: string; description?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-6 border-t border-ink/15 pt-8 [&:nth-child(2)]:border-t-0 [&:nth-child(2)]:pt-0">
      <div>
        <h3 id={id} className="text-2xl font-extrabold leading-tight tracking-[-0.03em]">
          {legend}
        </h3>
        {description && <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-surface-700">{description}</p>}
      </div>
      <div className="flex flex-col gap-5">{children}</div>
    </div>
  );
}

/** Os 4 passos e os campos que cada um valida antes de avançar. */
const STEPS = [
  { id: "voce", label: "Você", fields: ["owner.name", "owner.phone", "owner.email", "owner.relation"] },
  {
    id: "imovel",
    label: "O imóvel",
    fields: [
      "property.purpose",
      "property.type",
      "property.city",
      "property.neighborhood",
      "property.address",
      "property.areaBuilt",
      "property.areaLand",
      "property.bedrooms",
      "property.bathrooms",
      "property.parking",
    ],
  },
  { id: "valor", label: "Valor e fotos", fields: ["property.priceToBeAgreed", "property.expectedPrice", "property.description"] },
  { id: "revisao", label: "Revisar e enviar", fields: ["consents.contact", "consents.dataProcessing"] },
] as const satisfies readonly { id: string; label: string; fields: readonly Path<CaptureFormInput>[] }[];

const DRAFT_KEY = "lf:anuncie-rascunho";

interface Draft {
  owner: CaptureFormInput["owner"];
  property: CaptureFormInput["property"];
  step: number;
}

const noopSubscribe = () => () => {};

/** Lê o rascunho como TEXTO (snapshot estável para o useSyncExternalStore). Vazio no servidor. */
function readDraftText(): string | null {
  try {
    return window.localStorage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

function parseDraft(text: string | null): Draft | null {
  if (!text) return null;
  try {
    const parsed = JSON.parse(text) as Draft;
    return parsed?.owner && parsed?.property ? parsed : null;
  } catch {
    return null;
  }
}

function clearDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Sem armazenamento: nada a apagar.
  }
}

function errorAt(errors: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>((node, key) => (node && typeof node === "object" ? (node as Record<string, unknown>)[key] : undefined), errors);
}

export function CaptureForm({ cities, whatsappHref }: { cities: string[]; whatsappHref: string }) {
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [honeypot, setHoneypot] = useState("");
  const [sent, setSent] = useState(false);
  const [step, setStep] = useState(0);
  const [draftHandled, setDraftHandled] = useState(false);
  /** Depois da primeira alteração o usuário já está preenchendo "do zero": o banner de rascunho antigo some. */
  const [touched, setTouched] = useState(false);
  const draftText = useSyncExternalStore(noopSubscribe, readDraftText, () => null);
  const draft = draftHandled || touched ? null : parseDraft(draftText);

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setError,
    trigger,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CaptureFormInput, unknown, CaptureFormOutput>({
    resolver: zodResolver(captureSchema),
    defaultValues: EMPTY,
    mode: "onTouched",
  });
  const priceToBeAgreed = useWatch({ control, name: "property.priceToBeAgreed" });
  const values = useWatch({ control }) as CaptureFormInput;

  /** Grava o rascunho (sem consentimentos nem fotos). Fica só neste aparelho. Chamado pelos eventos de mudança. */
  function saveDraft(currentStep = step) {
    try {
      const v = getValues();
      const filled = [v.owner.name, v.owner.phone, v.property.city, v.property.neighborhood, v.property.description].some((x) => x?.trim());
      if (!filled) return clearDraft();
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ owner: v.owner, property: v.property, step: currentStep } satisfies Draft));
    } catch {
      // Armazenamento indisponível: segue sem rascunho.
    }
  }

  /** Muda de passo, rola até o topo do formulário e leva o foco ao título do novo passo (teclado e leitor de tela). */
  function goTo(next: number) {
    setStep(next);
    saveDraft(next);
    document.getElementById("capture-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    requestAnimationFrame(() => document.getElementById(`capture-step-title-${next}`)?.focus({ preventScroll: true }));
  }

  async function goNext() {
    const valid = await trigger([...STEPS[step].fields] as Path<CaptureFormInput>[], { shouldFocus: true });
    if (valid) goTo(Math.min(step + 1, STEPS.length - 1));
  }

  function resumeDraft() {
    if (!draft) return;
    reset({ ...EMPTY, owner: draft.owner, property: draft.property });
    setDraftHandled(true);
    goTo(Math.min(Math.max(draft.step, 0), STEPS.length - 1));
  }

  function discardDraft() {
    clearDraft();
    setDraftHandled(true);
  }

  const onSubmit = handleSubmit(
    async () => {
      const data = new FormData();
      data.set("data", JSON.stringify(getValues()));
      data.set("website", honeypot);
      for (const photo of photos) data.append("photos", photo.file, photo.file.name);

      try {
        const result = await submitCapture(data);
        if (result.ok) {
          clearDraft();
          photos.forEach((p) => URL.revokeObjectURL(p.preview));
          setPhotos([]);
          setSent(true);
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        for (const [name, message] of Object.entries(result.fieldErrors ?? {})) {
          setError(name as Path<CaptureFormInput>, { message });
        }
        const firstWithError = STEPS.findIndex((st) => st.fields.some((path) => (result.fieldErrors ?? {})[path]));
        if (firstWithError >= 0) goTo(firstWithError);
        toast.error({ title: "Proposta não enviada", description: result.message });
      } catch {
        toast.error({
          title: "Proposta não enviada",
          description: "A conexão falhou ou as fotos são grandes demais. Tente com menos fotos ou chame no WhatsApp.",
        });
      }
    },
    (invalid) => {
      // Leva ao primeiro passo que tem erro (os campos dos outros passos ficam escondidos, mas continuam no formulário).
      const firstWithError = STEPS.findIndex((st) => st.fields.some((path) => errorAt(invalid, path)));
      if (firstWithError >= 0) goTo(firstWithError);
      toast.error({ title: "Faltam algumas informações", description: "Confira os campos destacados." });
    },
  );

  if (sent) {
    return (
      <div className="border border-ink/25 border-t-8 border-t-accent bg-paper p-8 sm:p-12">
        <FormSuccess title="Proposta recebida!">
          <p>
            Obrigado por confiar o seu imóvel a mim. Vou analisar as informações e entro em contato em até 1 dia útil para
            combinarmos a visita de avaliação.
          </p>
        </FormSuccess>
        <ol className="mt-10 grid gap-4 border-t hairline pt-8 text-surface-800 sm:grid-cols-3">
          {["Análise dos dados e das fotos", "Visita de avaliação", "Proposta de divulgação"].map((label, i) => (
            <li key={label} className="flex gap-3">
              <span className="font-mono text-2xl font-semibold leading-none text-accent-strong">{i + 1}</span>
              {label}
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-accent px-5 py-3 font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
          >
            <WhatsappLogo size={20} weight="fill" aria-hidden />
            Adiantar pelo WhatsApp
          </a>
          <Link href="/" className="inline-flex items-center border border-surface-300 px-5 py-3 font-semibold transition-colors hover:border-ink">
            Voltar ao início
          </Link>
        </div>
      </div>
    );
  }

  const o = errors.owner;
  const p = errors.property;
  const err = {
    name: o?.name?.message,
    phone: o?.phone?.message,
    email: o?.email?.message,
    city: p?.city?.message,
    neighborhood: p?.neighborhood?.message,
    address: p?.address?.message,
    areaBuilt: p?.areaBuilt?.message,
    areaLand: p?.areaLand?.message,
    bedrooms: p?.bedrooms?.message,
    bathrooms: p?.bathrooms?.message,
    parking: p?.parking?.message,
    expectedPrice: p?.expectedPrice?.message,
    description: p?.description?.message,
  };

  const numberField = (name: "areaBuilt" | "areaLand" | "bedrooms" | "bathrooms" | "parking", label: string, suffix?: string) => {
    const id = `capture-${name}`;
    return (
      <FormField id={id} label={label} error={err[name]} optional>
        <div className="relative">
          <input
            id={id}
            inputMode="numeric"
            className={`${inputClass} ${suffix ? "pr-12" : ""}`}
            aria-invalid={err[name] ? true : undefined}
            aria-describedby={describedBy(id, err[name])}
            {...register(`property.${name}`)}
          />
          {suffix && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-surface-600">{suffix}</span>}
        </div>
      </FormField>
    );
  };

  /** Painel de um passo: todos ficam montados (só `hidden`), para o formulário manter os valores e a validação. */
  const panel = (index: number, children: ReactNode) => (
    <section
      key={STEPS[index].id}
      hidden={step !== index}
      aria-labelledby={`capture-step-title-${index}`}
      className="flex animate-step-in flex-col gap-8 px-5 pt-8 sm:px-8"
    >
      <h2 id={`capture-step-title-${index}`} tabIndex={-1} className="sr-only focus:outline-none">
        Passo {index + 1} de {STEPS.length}: {STEPS[index].label}
      </h2>
      {children}
    </section>
  );

  const isLast = step === STEPS.length - 1;
  const summary: [string, string][] = [
    ["Nome", values.owner.name || "—"],
    ["Contato", [values.owner.phone, values.owner.email].filter(Boolean).join(" · ") || "—"],
    ["Quero", `${values.property.purpose === "venda" ? "Vender" : "Alugar"} · ${TYPE_LABELS[values.property.type]}`],
    ["Local", [values.property.neighborhood, values.property.city].filter(Boolean).join(", ") || "—"],
    ["Valor pretendido", values.property.priceToBeAgreed ? "A combinar" : values.property.expectedPrice ? `R$ ${values.property.expectedPrice}` : "—"],
    ["Fotos", photos.length ? `${photos.length} ${photos.length === 1 ? "foto" : "fotos"}` : "Nenhuma (pode enviar depois)"],
  ];

  return (
    <form
      id="capture-form"
      onSubmit={onSubmit}
      onChange={() => {
        setTouched(true);
        saveDraft();
      }}
      noValidate
      className="relative flex scroll-mt-24 flex-col border border-ink/25 bg-paper"
    >
      <Honeypot value={honeypot} onChange={setHoneypot} />

      {draft && (
        <div role="region" aria-label="Rascunho salvo" className="m-5 mb-0 flex flex-col gap-3 border border-dashed border-accent-strong bg-accent/5 p-4 sm:m-8 sm:mb-0 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-surface-800">
            <strong>Você tem um rascunho salvo neste aparelho.</strong> Quer continuar de onde parou?
          </p>
          <div className="flex gap-3">
            <button type="button" onClick={resumeDraft} className="bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-accent hover:text-ink">
              Continuar
            </button>
            <button type="button" onClick={discardDraft} className="border border-ink/40 px-4 py-2.5 text-sm font-semibold transition-colors hover:border-ink">
              Descartar
            </button>
          </div>
        </div>
      )}

      {/* Indicador de passos: o passo atual e os já feitos; só se volta para trás (avançar valida antes). */}
      <nav aria-label="Etapas do formulário" className="order-first bg-ink px-5 pb-0 pt-5 text-paper sm:px-8">
        <p className="flex items-baseline justify-between gap-4" aria-hidden>
          <span className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-light">{STEPS[step].label}</span>
          <span className="font-mono text-sm tabular-nums text-paper/80">
            <span className="text-2xl font-semibold text-paper">{String(step + 1).padStart(2, "0")}</span> / {String(STEPS.length).padStart(2, "0")}
          </span>
        </p>
        <ol className="mt-4 grid grid-cols-4">
          {STEPS.map((st, i) => (
            <li key={st.id} aria-current={i === step ? "step" : undefined}>
              <button
                type="button"
                disabled={i > step}
                onClick={() => goTo(i)}
                className={cn(
                  "group block w-full pb-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  i > step && "cursor-default",
                )}
              >
                <span aria-hidden className={cn("block h-1 transition-colors duration-500", i < step ? "bg-accent-light" : i === step ? "bg-accent" : "bg-paper/25")} />
                <span
                  aria-hidden
                  className={cn(
                    "mt-2 hidden items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.06em] transition-colors sm:flex",
                    i === step ? "text-paper" : i < step ? "text-paper/80 group-hover:text-paper" : "text-paper/55",
                  )}
                >
                  {i < step && <Check size={12} weight="bold" />}
                  {st.label}
                </span>
                <span className="sr-only">
                  Passo {i + 1}: {st.label}
                  {i < step ? " (concluído)" : ""}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {panel(
        0,
        <Fieldset legend="Sobre você" description="Para eu retornar o contato.">
          <FormField id="capture-name" label="Nome completo" error={err.name}>
            <input
              id="capture-name"
              autoComplete="name"
              className={inputClass}
              aria-invalid={err.name ? true : undefined}
              aria-describedby={describedBy("capture-name", err.name)}
              {...register("owner.name")}
            />
          </FormField>
          <div className="grid gap-6 sm:grid-cols-2">
            <FormField id="capture-phone" label="Telefone / WhatsApp" error={err.phone}>
              <input
                id="capture-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="(81) 90000-0000"
                className={inputClass}
                aria-invalid={err.phone ? true : undefined}
                aria-describedby={describedBy("capture-phone", err.phone)}
                {...register("owner.phone")}
              />
            </FormField>
            <FormField id="capture-email" label="E-mail" error={err.email} optional>
              <input
                id="capture-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                className={inputClass}
                aria-invalid={err.email ? true : undefined}
                aria-describedby={describedBy("capture-email", err.email)}
                {...register("owner.email")}
              />
            </FormField>
          </div>
          <Controller
            control={control}
            name="owner.relation"
            render={({ field }) => (
              <ChoiceGroup
                layout="joined"
                label="Você é"
                value={field.value}
                onChange={field.onChange}
                choices={[
                  { value: "proprietario", label: "Proprietário(a)" },
                  { value: "representante", label: "Representante do proprietário" },
                ]}
              />
            )}
          />
        </Fieldset>,
      )}

      {panel(
        1,
        <>
          <Fieldset legend="O imóvel" description="O endereço é opcional e fica só comigo: nunca aparece no site.">
            <Controller
              control={control}
              name="property.purpose"
              render={({ field }) => (
                <ChoiceGroup
                  layout="joined"
                  label="Quero"
                  value={field.value}
                  onChange={field.onChange}
                  choices={PROPERTY_PURPOSES.map((value) => ({ value, label: value === "venda" ? "Vender" : "Alugar" }))}
                />
              )}
            />
            <Controller
              control={control}
              name="property.type"
              render={({ field }) => (
                <ChoiceGroup
                  layout="chips"
                  label="Tipo"
                  value={field.value}
                  onChange={field.onChange}
                  choices={PROPERTY_TYPES.map((value) => ({ value, label: TYPE_LABELS[value] }))}
                />
              )}
            />
            <div className="grid gap-6 sm:grid-cols-2">
              <FormField id="capture-city" label="Cidade" error={err.city}>
                <input
                  id="capture-city"
                  list="capture-cities"
                  autoComplete="address-level2"
                  className={inputClass}
                  aria-invalid={err.city ? true : undefined}
                  aria-describedby={describedBy("capture-city", err.city)}
                  {...register("property.city")}
                />
                <datalist id="capture-cities">
                  {cities.map((city) => (
                    <option key={city} value={city} />
                  ))}
                </datalist>
              </FormField>
              <FormField id="capture-neighborhood" label="Bairro" error={err.neighborhood}>
                <input
                  id="capture-neighborhood"
                  className={inputClass}
                  aria-invalid={err.neighborhood ? true : undefined}
                  aria-describedby={describedBy("capture-neighborhood", err.neighborhood)}
                  {...register("property.neighborhood")}
                />
              </FormField>
            </div>
            <FormField id="capture-address" label="Endereço" error={err.address} optional hint="Visível apenas para o corretor.">
              <div className="relative">
                <LockSimple size={18} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-600" />
                <input
                  id="capture-address"
                  autoComplete="street-address"
                  className={`${inputClass} pl-10`}
                  aria-invalid={err.address ? true : undefined}
                  aria-describedby={describedBy("capture-address", err.address, true)}
                  {...register("property.address")}
                />
              </div>
            </FormField>
          </Fieldset>

          <Fieldset legend="Medidas e cômodos" description="Se não souber exatamente, um valor aproximado já ajuda.">
            <div className="grid gap-6 sm:grid-cols-2">
              {numberField("areaBuilt", "Área construída", "m²")}
              {numberField("areaLand", "Área do terreno", "m²")}
            </div>
            <div className="grid grid-cols-3 gap-4 sm:gap-6">
              {numberField("bedrooms", "Quartos")}
              {numberField("bathrooms", "Banheiros")}
              {numberField("parking", "Vagas")}
            </div>
          </Fieldset>
        </>,
      )}

      {panel(
        2,
        <>
          <Fieldset legend="Valor e descrição">
            <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
              <FormField id="capture-price" label="Valor pretendido" error={priceToBeAgreed ? undefined : err.expectedPrice}>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-600">R$</span>
                  <Controller
                    control={control}
                    name="property.expectedPrice"
                    render={({ field }) => (
                      <input
                        id="capture-price"
                        inputMode="numeric"
                        disabled={priceToBeAgreed}
                        className={`${inputClass} pl-11`}
                        aria-invalid={!priceToBeAgreed && err.expectedPrice ? true : undefined}
                        aria-describedby={describedBy("capture-price", priceToBeAgreed ? undefined : err.expectedPrice)}
                        name={field.name}
                        ref={field.ref}
                        onBlur={field.onBlur}
                        value={priceToBeAgreed ? "" : field.value}
                        onChange={(e) => field.onChange(maskMoney(e.target.value))}
                      />
                    )}
                  />
                </div>
              </FormField>
              <label className="group/agree flex h-[2.9rem] cursor-pointer items-center gap-3 border border-surface-500 bg-paper px-4 font-semibold transition-colors hover:border-ink has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-paper has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-strong sm:mb-[1px]">
                <input type="checkbox" className="peer sr-only" {...register("property.priceToBeAgreed")} />
                <span aria-hidden className="relative h-5 w-9 bg-surface-300 transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-4 after:bg-paper after:transition-transform group-has-[:checked]/agree:bg-accent group-has-[:checked]/agree:after:translate-x-4" />
                A combinar
              </label>
            </div>
            <FormField
              id="capture-description"
              label="Descrição"
              error={err.description}
              hint="Estado de conservação, reformas, diferenciais, documentação, o que fica no imóvel…"
            >
              <textarea
                id="capture-description"
                rows={6}
                className={`${inputClass} resize-y`}
                aria-invalid={err.description ? true : undefined}
                aria-describedby={describedBy("capture-description", err.description, true)}
                {...register("property.description")}
              />
            </FormField>
          </Fieldset>

          <Fieldset legend="Fotos" description="Até 6 fotos. Não precisam ser profissionais: as de divulgação eu providencio.">
            <PhotoPicker photos={photos} onChange={setPhotos} />
          </Fieldset>
        </>,
      )}

      {panel(
        3,
        <>
          <Fieldset legend="Confira os dados" description="Se algo estiver errado, volte ao passo anterior pelo indicador no topo.">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {summary.map(([label, value]) => (
                <div key={label} className="border-b border-ink/15 pb-3">
                  <dt className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-color">{label}</dt>
                  <dd className="mt-1 break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </Fieldset>

          <Fieldset legend="Consentimentos">
            <ConsentCheckbox id="capture-consent-contact" registration={register("consents.contact")} error={errors.consents?.contact?.message}>
              Autorizo o contato por telefone, WhatsApp ou e-mail para tratar da avaliação e da divulgação deste imóvel.
            </ConsentCheckbox>
            <ConsentCheckbox
              id="capture-consent-data"
              registration={register("consents.dataProcessing")}
              error={errors.consents?.dataProcessing?.message}
            >
              Concordo com o tratamento dos dados e das fotos enviados, conforme a{" "}
              <Link href="/privacidade" className="font-semibold text-accent-strong underline underline-offset-2">
                política de privacidade
              </Link>
              . As fotos só serão publicadas com a minha autorização.
            </ConsentCheckbox>
          </Fieldset>
        </>,
      )}

      <div className="mx-5 mt-8 flex flex-col-reverse gap-4 border-t border-ink/15 py-6 sm:mx-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => goTo(step - 1)}
              className="group inline-flex items-center gap-2 border border-ink/40 px-5 py-3.5 font-semibold transition-colors hover:border-ink"
            >
              <ArrowLeft size={18} aria-hidden className="transition-transform group-hover:-translate-x-0.5" />
              Voltar
            </button>
          ) : null}
          <p className="text-sm text-surface-700">
            {PURPOSE_BADGES.venda} ou {PURPOSE_BADGES.aluguel.toLowerCase()}: a avaliação inicial não tem custo.
          </p>
        </div>
        {isLast ? (
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 bg-accent px-8 py-4 text-lg font-semibold text-ink transition-colors hover:bg-ink hover:text-paper disabled:cursor-wait disabled:opacity-70"
          >
            <PaperPlaneTilt size={22} aria-hidden />
            {isSubmitting ? "Enviando proposta…" : "Enviar proposta"}
          </button>
        ) : (
          <button
            type="button"
            onClick={goNext}
            className="group inline-flex items-center justify-center gap-2 bg-accent px-8 py-4 text-lg font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
          >
            Continuar
            <ArrowRight size={22} aria-hidden className="transition-transform group-hover:translate-x-1" />
          </button>
        )}
      </div>
    </form>
  );
}
