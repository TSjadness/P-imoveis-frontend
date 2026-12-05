"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, CaretDown, DotsSixVertical, Plus, Trash } from "@phosphor-icons/react";
import { InputSwitch } from "primereact/inputswitch";
import { useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";

import { FieldError } from "@/components/forms/form-field";
import type { HomeSectionId, SiteSettings } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { homeSchema, type HomeValues } from "@/lib/validation/settings";

import { SaveBar, SettingsGroup, submitSettings, TextField } from "./settings-ui";

const SECTION_LABELS: Record<HomeSectionId, string> = {
  hero: "Abertura (busca)",
  marquee: "Faixa de cidades e bairros",
  featured: "Imóveis em destaque",
  types: "Explorar por tipo",
  neighborhoods: "Explorar por bairro",
  opportunities: "Oportunidades (preço reduzido)",
  broker: "Quem é o corretor",
  "how-it-works": "Como funciona",
  capture: "Anuncie seu imóvel",
  faq: "Perguntas frequentes",
  "final-cta": "Chamada final",
};

/** Seções que têm botão principal editável. */
const HAS_CTA: HomeSectionId[] = ["hero", "featured", "capture", "final-cta"];

function MoveButtons({ index, count, onMove, label }: { index: number; count: number; onMove: (from: number, to: number) => void; label: string }) {
  return (
    <div className="flex gap-1">
      <button
        type="button"
        onClick={() => onMove(index, index - 1)}
        disabled={index === 0}
        aria-label={`Subir ${label}`}
        className="inline-flex size-8 items-center justify-center rounded-sm border border-surface-300 hover:border-ink disabled:opacity-35"
      >
        <ArrowUp size={16} aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => onMove(index, index + 1)}
        disabled={index === count - 1}
        aria-label={`Descer ${label}`}
        className="inline-flex size-8 items-center justify-center rounded-sm border border-surface-300 hover:border-ink disabled:opacity-35"
      >
        <ArrowDown size={16} aria-hidden />
      </button>
    </div>
  );
}

export function HomeTab({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState<string | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setError,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<HomeValues>({
    resolver: zodResolver(homeSchema),
    defaultValues: {
      homeSections: settings.homeSections.map((s) => ({
        id: s.id,
        visible: s.visible,
        eyebrow: s.eyebrow ?? "",
        title: s.title,
        subtitle: s.subtitle ?? "",
        ctaLabel: s.ctaLabel ?? "",
      })),
      howItWorks: settings.howItWorks,
      captureBenefits: settings.captureBenefits.map((value) => ({ value })),
    },
  });
  const sections = useFieldArray({ control, name: "homeSections", keyName: "key" });
  const steps = useFieldArray({ control, name: "howItWorks", keyName: "key" });
  const benefits = useFieldArray({ control, name: "captureBenefits", keyName: "key" });
  const visibleFlags = useWatch({ control, name: "homeSections" });

  const onSubmit = handleSubmit(
    async () => {
      if (await submitSettings("home", getValues(), setError)) reset(getValues());
    },
    (invalid) => {
      const index = invalid.homeSections?.findIndex?.((e) => e);
      if (typeof index === "number" && index >= 0) setOpen(getValues(`homeSections.${index}.id`));
    },
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <SettingsGroup
        title="Seções da Home"
        description="Arraste (ou use as setas) para mudar a ordem. Desligue para esconder uma seção. Clique no nome para editar os textos."
      >
        <ol className="border-t border-ink/10">
          {sections.fields.map((section, i) => {
            const id = section.id as HomeSectionId;
            const label = SECTION_LABELS[id];
            const expanded = open === id;
            const sectionErrors = errors.homeSections?.[i];
            return (
              <li
                key={section.key}
                draggable
                onDragStart={() => setDragFrom(i)}
                onDragEnd={() => setDragFrom(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragFrom !== null && dragFrom !== i) sections.move(dragFrom, i);
                  setDragFrom(null);
                }}
                className={cn("border-b border-ink/10 bg-paper", dragFrom === i && "opacity-50")}
              >
                <div className="flex items-center gap-3 py-3">
                  <DotsSixVertical size={20} aria-hidden className="shrink-0 cursor-grab text-surface-500" />
                  <span className="w-6 shrink-0 text-sm tabular-nums text-surface-600">{String(i + 1).padStart(2, "0")}</span>
                  <button
                    type="button"
                    onClick={() => setOpen(expanded ? null : id)}
                    aria-expanded={expanded}
                    aria-controls={`home-section-${id}`}
                    className={cn(
                      "flex min-w-0 flex-1 items-center gap-2 text-left font-semibold hover:text-accent-strong",
                      !visibleFlags?.[i]?.visible && "text-surface-600",
                      sectionErrors && "text-accent-strong",
                    )}
                  >
                    <CaretDown size={16} aria-hidden className={cn("shrink-0 transition-transform", expanded && "rotate-180")} />
                    <span className="truncate">{label}</span>
                  </button>
                  <MoveButtons index={i} count={sections.fields.length} onMove={sections.move} label={label} />
                  <Controller
                    control={control}
                    name={`homeSections.${i}.visible`}
                    render={({ field }) => (
                      <InputSwitch checked={field.value} onChange={(e) => field.onChange(Boolean(e.value))} aria-label={`Mostrar ${label}`} />
                    )}
                  />
                </div>
                {expanded && (
                  <div id={`home-section-${id}`} className="grid gap-4 pb-6 pl-9 sm:grid-cols-2">
                    {id !== "marquee" && (
                      <TextField id={`home-${id}-eyebrow`} label="Rótulo" registration={register(`homeSections.${i}.eyebrow`)} error={sectionErrors?.eyebrow?.message} optional />
                    )}
                    <TextField
                      id={`home-${id}-title`}
                      label="Título"
                      registration={register(`homeSections.${i}.title`)}
                      error={sectionErrors?.title?.message}
                      className={id === "marquee" ? "sm:col-span-2" : undefined}
                    />
                    {id !== "marquee" && (
                      <TextField
                        id={`home-${id}-subtitle`}
                        label="Subtítulo"
                        registration={register(`homeSections.${i}.subtitle`)}
                        error={sectionErrors?.subtitle?.message}
                        optional
                        multiline
                        rows={2}
                        className="sm:col-span-2"
                      />
                    )}
                    {HAS_CTA.includes(id) && (
                      <TextField id={`home-${id}-cta`} label="Texto do botão" registration={register(`homeSections.${i}.ctaLabel`)} error={sectionErrors?.ctaLabel?.message} optional />
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        <FieldError id="home-sections-error" message={errors.homeSections?.root?.message ?? errors.homeSections?.message} />
      </SettingsGroup>

      <SettingsGroup title="Como funciona" description="Etapas da seção “Como funciona” (até 6).">
        <ol className="flex flex-col gap-4">
          {steps.fields.map((step, i) => (
            <li key={step.key} className="grid gap-4 border border-ink/10 p-4 sm:grid-cols-[auto_minmax(0,1fr)]">
              <div className="flex items-center gap-2 sm:flex-col">
                <span className="font-display text-2xl text-accent-strong">{i + 1}</span>
                <MoveButtons index={i} count={steps.fields.length} onMove={steps.move} label={`etapa ${i + 1}`} />
                <button
                  type="button"
                  onClick={() => steps.remove(i)}
                  aria-label={`Remover etapa ${i + 1}`}
                  className="inline-flex size-8 items-center justify-center rounded-sm border border-surface-300 hover:border-accent-strong hover:text-accent-strong"
                >
                  <Trash size={16} aria-hidden />
                </button>
              </div>
              <div className="flex flex-col gap-4">
                <TextField id={`step-${i}-title`} label="Título" registration={register(`howItWorks.${i}.title`)} error={errors.howItWorks?.[i]?.title?.message} />
                <TextField
                  id={`step-${i}-description`}
                  label="Descrição"
                  registration={register(`howItWorks.${i}.description`)}
                  error={errors.howItWorks?.[i]?.description?.message}
                  multiline
                  rows={2}
                />
              </div>
            </li>
          ))}
        </ol>
        {steps.fields.length < 6 && (
          <button
            type="button"
            onClick={() => steps.append({ id: `step-${Date.now()}`, title: "", description: "" })}
            className="inline-flex items-center gap-2 self-start border border-dashed border-surface-400 px-4 py-2.5 text-sm font-semibold hover:border-ink"
          >
            <Plus size={16} aria-hidden />
            Adicionar etapa
          </button>
        )}
      </SettingsGroup>

      <SettingsGroup title="Benefícios para proprietários" description="Lista da seção “Anuncie seu imóvel” e da página Anuncie (até 8).">
        <ul className="flex flex-col gap-3">
          {benefits.fields.map((benefit, i) => (
            <li key={benefit.key} className="flex items-start gap-2">
              <TextField
                id={`benefit-${i}`}
                label={`Benefício ${i + 1}`}
                registration={register(`captureBenefits.${i}.value`)}
                error={errors.captureBenefits?.[i]?.value?.message}
                className="flex-1"
              />
              <div className="mt-7 flex gap-1">
                <MoveButtons index={i} count={benefits.fields.length} onMove={benefits.move} label={`benefício ${i + 1}`} />
                <button
                  type="button"
                  onClick={() => benefits.remove(i)}
                  aria-label={`Remover benefício ${i + 1}`}
                  className="inline-flex size-8 items-center justify-center rounded-sm border border-surface-300 hover:border-accent-strong hover:text-accent-strong"
                >
                  <Trash size={16} aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
        {benefits.fields.length < 8 && (
          <button
            type="button"
            onClick={() => benefits.append({ value: "" })}
            className="inline-flex items-center gap-2 self-start border border-dashed border-surface-400 px-4 py-2.5 text-sm font-semibold hover:border-ink"
          >
            <Plus size={16} aria-hidden />
            Adicionar benefício
          </button>
        )}
      </SettingsGroup>

      <SaveBar dirty={isDirty} saving={isSubmitting} />
    </form>
  );
}
