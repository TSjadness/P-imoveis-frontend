"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowSquareOut, FloppyDisk, LockSimple } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Chips } from "primereact/chips";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Controller, useForm, useWatch, type FieldErrors, type Path } from "react-hook-form";

import { saveProperty } from "@/app/admin/(panel)/imoveis/actions";
import { NumberField, SwitchField } from "@/components/admin/fields";
import { MediaManager } from "@/components/admin/media-manager";
import { ChoiceGroup } from "@/components/forms/choice-group";
import { describedBy, FieldError, FormField, inputClass, labelClass } from "@/components/forms/form-field";
import { PropertyCard } from "@/components/property/property-card";
import { AppTabPanel, AppTabs } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { PROPERTY_PURPOSES, PROPERTY_STATUSES, PROPERTY_TYPES, type PublicProperty } from "@/lib/data/types";
import { PURPOSE_BADGES, STATUS_LABELS, TYPE_LABELS } from "@/lib/labels";
import { cn, slugify } from "@/lib/utils";
import {
  MAX_PROPERTY_PHOTOS,
  PROPERTY_TABS,
  propertyFormSchema,
  type PropertyFormOutput,
  type PropertyFormValues,
} from "@/lib/validation/property";

interface PropertyEditorProps {
  /** null = novo imóvel. */
  id: string | null;
  initial: PropertyFormValues;
  /** Slug salvo (para o link "ver no site"). */
  savedSlug?: string;
  savedPublished?: boolean;
  cities: string[];
  neighborhoods: string[];
  amenitySuggestions: string[];
}

/** Rascunho automático do editor: guardado só neste navegador, por imóvel (ou "novo"). */
interface EditorDraft {
  savedAt: string;
  values: PropertyFormValues;
}

const draftKey = (id: string | null) => `lf:admin-imovel-rascunho:${id ?? "novo"}`;
const noopSubscribe = () => () => {};

function readDraftText(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parseEditorDraft(text: string | null): EditorDraft | null {
  if (!text) return null;
  try {
    const parsed = JSON.parse(text) as EditorDraft;
    return parsed?.values && parsed?.savedAt ? parsed : null;
  } catch {
    return null;
  }
}

function tabsWithErrors(errors: FieldErrors<PropertyFormValues>): Set<string> {
  const keys = new Set(Object.keys(errors));
  return new Set(PROPERTY_TABS.filter((t) => t.fields.some((f) => keys.has(f))).map((t) => t.id));
}

function Counter({ value, max }: { value: string; max: number }) {
  return (
    <span className={cn("text-xs tabular-nums", value.length > max ? "text-accent-strong" : "text-surface-600")}>
      {value.length}/{max}
    </span>
  );
}

export function PropertyEditor({ id, initial, savedSlug, savedPublished, cities, neighborhoods, amenitySuggestions }: PropertyEditorProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(0);
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const [draftHandled, setDraftHandled] = useState(false);
  const storageKey = draftKey(id);

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<PropertyFormValues, unknown, PropertyFormOutput>({
    resolver: zodResolver(propertyFormSchema),
    defaultValues: initial,
    mode: "onTouched",
  });
  const values = useWatch({ control }) as PropertyFormValues;

  // Autosave: 0,8 s depois da última alteração grava o rascunho. Ele só é apagado quando o formulário DEIXA de estar
  // alterado (salvou ou voltou ao original): na montagem o formulário ainda está "limpo" e o rascunho de uma sessão
  // anterior precisa sobreviver para o aviso "Restaurar" poder oferecê-lo.
  const wasDirty = useRef(false);
  useEffect(() => {
    if (!isDirty) {
      if (wasDirty.current) {
        wasDirty.current = false;
        try {
          window.localStorage.removeItem(storageKey);
        } catch {
          // Sem armazenamento: o autosave simplesmente não existe.
        }
      }
      return;
    }
    wasDirty.current = true;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify({ savedAt: new Date().toISOString(), values } satisfies EditorDraft));
      } catch {
        // Cheio ou bloqueado: ignora.
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [values, isDirty, storageKey]);

  // Avisa antes de fechar a aba com alterações não salvas.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const draftText = useSyncExternalStore(noopSubscribe, () => readDraftText(storageKey), () => null);
  const draft = draftHandled || isDirty ? null : parseEditorDraft(draftText);
  const errorTabs = tabsWithErrors(errors);

  function openFirstTabWithError(keys: string[]) {
    const index = PROPERTY_TABS.findIndex((t) => t.fields.some((f) => keys.includes(f)));
    if (index >= 0) setActiveTab(index);
  }

  const onSubmit = handleSubmit(
    async () => {
      const result = await saveProperty(id, getValues());
      if (!result.ok) {
        const fieldErrors = result.fieldErrors ?? {};
        for (const [name, message] of Object.entries(fieldErrors)) setError(name as Path<PropertyFormValues>, { message });
        openFirstTabWithError(Object.keys(fieldErrors).map((k) => k.split(".")[0]));
        toast.error({ title: "Imóvel não salvo", description: result.message });
        return;
      }
      toast.success({ title: id ? "Alterações salvas" : "Imóvel cadastrado", description: getValues("published") ? "Já aparece no site." : "Salvo como rascunho." });
      reset(getValues());
      if (!id && result.id) router.replace(`/admin/imoveis/${result.id}`);
      else router.refresh();
    },
    (invalid) => {
      openFirstTabWithError(Object.keys(invalid));
      toast.error({ title: "Faltam informações", description: "Confira os campos destacados nas abas marcadas." });
    },
  );

  const preview: PublicProperty = {
    id: "preview",
    slug: values.slug || "previa",
    code: values.code,
    title: values.title || "Título do imóvel",
    description: values.description,
    purpose: values.purpose,
    type: values.type,
    status: values.status,
    featured: values.featured,
    price: values.price || 0,
    previousPrice: values.previousPrice ?? undefined,
    city: values.city || "Cidade",
    neighborhood: values.neighborhood || "Bairro",
    bedrooms: values.bedrooms ?? 0,
    suites: values.suites ?? 0,
    bathrooms: values.bathrooms ?? 0,
    parking: values.parking ?? 0,
    areaBuilt: values.areaBuilt ?? 0,
    areaLand: values.areaLand ?? 0,
    amenities: values.amenities ?? [],
    media: values.media ?? [],
    seo: {},
    published: values.published,
    createdAt: "",
    updatedAt: "",
  };

  const header = (tab: (typeof PROPERTY_TABS)[number]) => (
    <span className="inline-flex items-center gap-2">
      {tab.label}
      {errorTabs.has(tab.id) && (
        <span className="size-2 bg-accent">
          <span className="sr-only"> (com erros)</span>
        </span>
      )}
    </span>
  );

  const textField = (name: "title" | "code" | "city" | "neighborhood", label: string, extra?: { list?: string; hint?: string }) => {
    const fieldId = `property-${name}`;
    const error = errors[name]?.message;
    return (
      <FormField id={fieldId} label={label} error={error} hint={extra?.hint}>
        <input
          id={fieldId}
          list={extra?.list}
          className={inputClass}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, error, Boolean(extra?.hint))}
          {...register(name, name === "title" ? { onChange: (e) => !slugTouched && setValue("slug", slugify(e.target.value)) } : undefined)}
        />
      </FormField>
    );
  };

  const choice = <K extends "purpose" | "type" | "status">(
    name: K,
    label: string,
    choices: { value: string; label: string }[],
    layout: "joined" | "chips" = "chips",
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => <ChoiceGroup layout={layout} label={label} value={field.value} onChange={field.onChange} choices={choices} />}
    />
  );

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto max-w-7xl">
      {draft && (
        <div role="region" aria-label="Rascunho não salvo" className="mb-6 flex flex-col gap-3 border border-dashed border-accent-strong bg-paper p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-surface-800">
            <strong>Há alterações não salvas deste imóvel</strong> (rascunho automático de {new Date(draft.savedAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}, guardado só neste navegador).
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                // keepDefaultValues: o original continua sendo a referência, então o formulário já aparece como "alterado".
                reset(draft.values, { keepDefaultValues: true });
                setDraftHandled(true);
              }}
              className="bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition-colors hover:bg-accent hover:text-ink"
            >
              Restaurar
            </button>
            <button
              type="button"
              onClick={() => {
                try {
                  window.localStorage.removeItem(storageKey);
                } catch {
                  // nada a apagar
                }
                setDraftHandled(true);
              }}
              className="border border-ink/40 px-4 py-2.5 text-sm font-semibold transition-colors hover:border-ink"
            >
              Descartar
            </button>
          </div>
        </div>
      )}
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <Link href="/admin/imoveis" className="inline-flex items-center gap-1.5 text-sm text-surface-700 hover:text-accent-strong">
            <ArrowLeft size={16} aria-hidden />
            Imóveis
          </Link>
          <h1 className="mt-2 truncate text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-[0.98] tracking-[-0.04em]">
            {id ? values.title || "Editar imóvel" : "Novo imóvel"}
          </h1>
          <p className="mt-1 text-sm text-surface-700">
            Código {values.code}
            {isDirty && <span className="ml-3 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-accent-strong">· Alterações não salvas</span>}
          </p>
        </div>
        {id && savedSlug && savedPublished && (
          <a
            href={`/imoveis/${savedSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start border border-ink/40 px-4 py-2.5 text-sm font-semibold transition-colors hover:border-ink hover:bg-surface-100 md:self-auto"
          >
            <ArrowSquareOut size={18} aria-hidden />
            Ver no site
          </a>
        )}
      </header>

      <div className="mt-8 grid gap-8 xl:grid-cols-12">
        <div className="min-w-0 border border-ink/25 bg-paper xl:col-span-8">
          <AppTabs activeIndex={activeTab} onActiveIndexChange={setActiveTab}>
            <AppTabPanel id={PROPERTY_TABS[0].id} label={header(PROPERTY_TABS[0])}>
              <div className="flex flex-col gap-6">
                {textField("title", "Título")}
                <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_10rem]">
                  <FormField id="property-slug" label="Endereço da página (slug)" error={errors.slug?.message} hint="Gerado a partir do título; pode editar.">
                    <div className="flex items-stretch">
                      <span className="flex items-center border border-r-0 border-surface-500 bg-surface-100 px-3 font-mono text-xs text-surface-700">
                        /imoveis/
                      </span>
                      <input
                        id="property-slug"
                        className={cn(inputClass, "rounded-l-none")}
                        aria-invalid={errors.slug ? true : undefined}
                        aria-describedby={describedBy("property-slug", errors.slug?.message, true)}
                        {...register("slug", { onChange: () => setSlugTouched(true) })}
                      />
                    </div>
                  </FormField>
                  {textField("code", "Código")}
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  {choice("purpose", "Finalidade", PROPERTY_PURPOSES.map((v) => ({ value: v, label: PURPOSE_BADGES[v] })), "joined")}
                  {choice("status", "Status", PROPERTY_STATUSES.map((v) => ({ value: v, label: STATUS_LABELS[v] })))}
                </div>
                {choice("type", "Tipo", PROPERTY_TYPES.map((v) => ({ value: v, label: TYPE_LABELS[v] })))}
                <FormField id="property-description" label="Descrição" error={errors.description?.message} hint="Separe os parágrafos com uma linha em branco.">
                  <textarea
                    id="property-description"
                    rows={9}
                    className={cn(inputClass, "resize-y")}
                    aria-invalid={errors.description ? true : undefined}
                    aria-describedby={describedBy("property-description", errors.description?.message, true)}
                    {...register("description")}
                  />
                </FormField>
              </div>
            </AppTabPanel>

            <AppTabPanel id={PROPERTY_TABS[1].id} label={header(PROPERTY_TABS[1])}>
              <div className="grid gap-6 sm:grid-cols-2">
                <NumberField control={control} name="price" id="property-price" label={values.purpose === "aluguel" ? "Aluguel mensal" : "Preço de venda"} currency />
                <NumberField
                  control={control}
                  name="previousPrice"
                  id="property-previous-price"
                  label="Preço anterior"
                  hint='Se maior que o atual, o site mostra "de/por" e o selo Preço reduzido.'
                  currency
                  nullable
                  optional
                />
                <NumberField control={control} name="condoFee" id="property-condo" label="Condomínio (mês)" currency nullable optional />
                <NumberField control={control} name="iptu" id="property-iptu" label="IPTU (ano)" currency nullable optional />
              </div>
            </AppTabPanel>

            <AppTabPanel id={PROPERTY_TABS[2].id} label={header(PROPERTY_TABS[2])}>
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                  <NumberField control={control} name="bedrooms" id="property-bedrooms" label="Quartos" max={99} />
                  <NumberField control={control} name="suites" id="property-suites" label="Suítes" max={99} />
                  <NumberField control={control} name="bathrooms" id="property-bathrooms" label="Banheiros" max={99} />
                  <NumberField control={control} name="parking" id="property-parking" label="Vagas" max={99} />
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <NumberField control={control} name="areaBuilt" id="property-area-built" label="Área construída" suffix=" m²" />
                  <NumberField control={control} name="areaLand" id="property-area-land" label="Área do terreno" suffix=" m²" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="property-amenities" className={labelClass}>
                    Diferenciais
                  </label>
                  <Controller
                    control={control}
                    name="amenities"
                    render={({ field }) => (
                      <Chips
                        inputId="property-amenities"
                        value={field.value}
                        onChange={(e) => field.onChange(e.value ?? [])}
                        separator=","
                        addOnBlur
                        allowDuplicate={false}
                        max={40}
                        placeholder="Digite e tecle Enter"
                        aria-describedby="property-amenities-hint"
                      />
                    )}
                  />
                  <p id="property-amenities-hint" className="text-sm text-surface-700">
                    Tecle Enter ou vírgula para adicionar.
                  </p>
                  <FieldError id="property-amenities-error" message={errors.amenities?.message} />
                  {amenitySuggestions.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1.5" aria-label="Sugestões de diferenciais">
                      {amenitySuggestions
                        .filter((a) => !(values.amenities ?? []).includes(a))
                        .slice(0, 14)
                        .map((a) => (
                          <button
                            key={a}
                            type="button"
                            onClick={() => setValue("amenities", [...(getValues("amenities") ?? []), a], { shouldDirty: true })}
                            className="border border-dashed border-ink/40 px-2.5 py-1.5 text-xs text-surface-700 transition-colors hover:border-ink hover:bg-accent hover:text-ink"
                          >
                            + {a}
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </AppTabPanel>

            <AppTabPanel id={PROPERTY_TABS[3].id} label={header(PROPERTY_TABS[3])}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  {textField("city", "Cidade", { list: "property-cities" })}
                  {textField("neighborhood", "Bairro", { list: "property-neighborhoods" })}
                </div>
                <datalist id="property-cities">
                  {cities.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
                <datalist id="property-neighborhoods">
                  {neighborhoods.map((n) => (
                    <option key={n} value={n} />
                  ))}
                </datalist>
                <FormField
                  id="property-address"
                  label="Endereço completo"
                  optional
                  error={errors.addressPrivate?.message}
                  hint="Privado: nunca aparece no site. O site mostra só bairro e cidade."
                >
                  <div className="relative">
                    <LockSimple size={18} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-600" />
                    <input
                      id="property-address"
                      className={cn(inputClass, "pl-10")}
                      aria-describedby={describedBy("property-address", errors.addressPrivate?.message, true)}
                      {...register("addressPrivate")}
                    />
                  </div>
                </FormField>
              </div>
            </AppTabPanel>

            <AppTabPanel id={PROPERTY_TABS[4].id} label={header(PROPERTY_TABS[4])}>
              <p className="mb-5 text-sm text-surface-700">A primeira foto é a capa. Arraste para reordenar ou use as setas.</p>
              <Controller
                control={control}
                name="media"
                render={({ field }) => (
                  <MediaManager
                    value={field.value}
                    onChange={(media) => field.onChange(media)}
                    defaultAlt={values.title || "Foto do imóvel"}
                    max={MAX_PROPERTY_PHOTOS}
                    error={errors.media?.message ?? errors.media?.root?.message}
                  />
                )}
              />
            </AppTabPanel>

            <AppTabPanel id={PROPERTY_TABS[5].id} label={header(PROPERTY_TABS[5])}>
              <div className="flex flex-col gap-6">
                <FormField id="property-seo-title" label="Título para o Google" optional error={errors.seoTitle?.message} hint="Vazio = título do imóvel + bairro e cidade.">
                  <input id="property-seo-title" className={inputClass} {...register("seoTitle")} aria-describedby={describedBy("property-seo-title", errors.seoTitle?.message, true)} />
                </FormField>
                <div className="-mt-4 text-right">
                  <Counter value={values.seoTitle ?? ""} max={70} />
                </div>
                <FormField id="property-seo-description" label="Descrição para o Google" optional error={errors.seoDescription?.message} hint="Vazio = início da descrição do imóvel.">
                  <textarea
                    id="property-seo-description"
                    rows={3}
                    className={cn(inputClass, "resize-y")}
                    {...register("seoDescription")}
                    aria-describedby={describedBy("property-seo-description", errors.seoDescription?.message, true)}
                  />
                </FormField>
                <div className="-mt-4 text-right">
                  <Counter value={values.seoDescription ?? ""} max={160} />
                </div>
                <div className="border border-ink/30 bg-surface-50 p-5">
                  <p className={labelClass}>Prévia no Google</p>
                  <p className="mt-3 truncate text-sm text-surface-700">…/imoveis/{values.slug}</p>
                  <p className="mt-1 truncate text-lg text-[#1a0dab]">{values.seoTitle || `${values.title} — ${values.neighborhood}, ${values.city}`}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-surface-800">{values.seoDescription || values.description}</p>
                </div>
              </div>
            </AppTabPanel>
          </AppTabs>
        </div>

        <aside aria-label="Publicação e prévia" className="xl:col-span-4">
          <div className="flex flex-col gap-6 xl:sticky xl:top-24">
            <div className="flex flex-col gap-5 border border-ink/25 border-t-4 border-t-accent bg-paper p-5">
              <SwitchField control={control} name="published" id="property-published" label="Publicado" description="Visível no site e no sitemap." />
              <SwitchField control={control} name="featured" id="property-featured" label="Destaque" description="Aparece na seção de destaques da Home." />
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 bg-accent px-5 py-3.5 font-semibold text-ink transition-colors hover:bg-ink hover:text-paper disabled:cursor-wait disabled:opacity-70"
              >
                <FloppyDisk size={20} aria-hidden />
                {isSubmitting ? "Salvando…" : id ? "Salvar alterações" : "Cadastrar imóvel"}
              </button>
            </div>
            <div>
              <p className={labelClass}>Prévia do card</p>
              <div className="pointer-events-none mt-3 border border-dashed border-ink/40 bg-sand p-4" inert>
                <PropertyCard property={preview} sizes="22rem" />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
