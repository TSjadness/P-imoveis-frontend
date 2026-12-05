"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Plus, Trash } from "@phosphor-icons/react";
import { useFieldArray, useForm } from "react-hook-form";

import type { SiteSettings } from "@/lib/data/types";
import { faqSchema, type FaqValues } from "@/lib/validation/settings";

import { SaveBar, submitSettings, TextField } from "./settings-ui";

const iconButton =
  "inline-flex size-8 items-center justify-center rounded-sm border border-surface-300 transition-colors hover:border-ink disabled:opacity-35";

export function FaqTab({ settings }: { settings: SiteSettings }) {
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setError,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<FaqValues>({ resolver: zodResolver(faqSchema), defaultValues: { faq: settings.faq } });
  const { fields, append, remove, move } = useFieldArray({ control, name: "faq", keyName: "key" });

  const onSubmit = handleSubmit(async () => {
    if (await submitSettings("faq", getValues(), setError)) reset(getValues());
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <p className="text-surface-700">Perguntas exibidas na seção “Perguntas frequentes” da Home, na ordem abaixo.</p>
      {fields.length === 0 && <p className="border border-dashed border-surface-400 p-6 text-center text-surface-700">Nenhuma pergunta. A seção some da Home enquanto estiver vazia.</p>}
      <ol className="flex flex-col gap-4">
        {fields.map((item, i) => (
          <li key={item.key} className="grid gap-4 border border-ink/10 p-4 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="flex flex-col gap-4">
              <TextField id={`faq-${i}-q`} label={`Pergunta ${i + 1}`} registration={register(`faq.${i}.question`)} error={errors.faq?.[i]?.question?.message} />
              <TextField id={`faq-${i}-a`} label="Resposta" registration={register(`faq.${i}.answer`)} error={errors.faq?.[i]?.answer?.message} multiline rows={3} />
            </div>
            <div className="flex gap-1 sm:flex-col">
              <button type="button" className={iconButton} onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Subir pergunta ${i + 1}`}>
                <ArrowUp size={16} aria-hidden />
              </button>
              <button type="button" className={iconButton} onClick={() => move(i, i + 1)} disabled={i === fields.length - 1} aria-label={`Descer pergunta ${i + 1}`}>
                <ArrowDown size={16} aria-hidden />
              </button>
              <button
                type="button"
                className={`${iconButton} hover:border-accent-strong hover:text-accent-strong`}
                onClick={() => remove(i)}
                aria-label={`Remover pergunta ${i + 1}`}
              >
                <Trash size={16} aria-hidden />
              </button>
            </div>
          </li>
        ))}
      </ol>
      {fields.length < 30 && (
        <button
          type="button"
          onClick={() => append({ id: `faq-${Date.now()}`, question: "", answer: "" })}
          className="inline-flex items-center gap-2 self-start border border-dashed border-surface-400 px-4 py-2.5 text-sm font-semibold hover:border-ink"
        >
          <Plus size={16} aria-hidden />
          Adicionar pergunta
        </button>
      )}
      <SaveBar dirty={isDirty} saving={isSubmitting} />
    </form>
  );
}
