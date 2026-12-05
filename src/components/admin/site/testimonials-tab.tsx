"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PencilSimple, Plus, Quotes, Trash } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { confirmDialog } from "primereact/confirmdialog";
import { Dialog } from "primereact/dialog";
import { useState, useTransition } from "react";
import { useForm, useWatch, type Path } from "react-hook-form";

import { deleteTestimonial, saveTestimonial } from "@/app/admin/(panel)/site/actions";
import { SwitchField } from "@/components/admin/fields";
import { ConsentCheckbox } from "@/components/forms/consent-checkbox";
import { FieldError } from "@/components/forms/form-field";
import { toast } from "@/components/ui/toast";
import type { Testimonial } from "@/lib/data/types";
import { testimonialSchema, type TestimonialValues } from "@/lib/validation/settings";

import { ConfirmHost } from "../confirm-host";
import { TextField } from "./settings-ui";

const EMPTY: TestimonialValues = { name: "", context: "", text: "", authorized: false, visible: false };

function TestimonialForm({ initial, onDone }: { initial: TestimonialValues; onDone: () => void }) {
  const router = useRouter();
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TestimonialValues>({ resolver: zodResolver(testimonialSchema), defaultValues: initial });
  const authorized = useWatch({ control, name: "authorized" });

  const onSubmit = handleSubmit(async () => {
    const result = await saveTestimonial(getValues());
    if (!result.ok) {
      for (const [name, message] of Object.entries(result.fieldErrors ?? {})) setError(name as Path<TestimonialValues>, { message });
      toast.error({ title: "Depoimento não salvo", description: result.message });
      return;
    }
    toast.success({ title: "Depoimento salvo" });
    router.refresh();
    onDone();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField id="testimonial-name" label="Nome" registration={register("name")} error={errors.name?.message} />
        <TextField id="testimonial-context" label="Contexto" registration={register("context")} error={errors.context?.message} optional placeholder="Comprou um apartamento no Universitário" />
      </div>
      <TextField id="testimonial-text" label="Depoimento" registration={register("text")} error={errors.text?.message} multiline rows={5} />
      <ConsentCheckbox
        id="testimonial-authorized"
        registration={register("authorized", { onChange: (e) => !e.target.checked && setValue("visible", false) })}
      >
        Confirmo que este depoimento é <strong>real</strong> e que o cliente <strong>autorizou</strong> a publicação. Sem isso, ele fica marcado como
        exemplo e nunca aparece no site.
      </ConsentCheckbox>
      <div className={authorized ? "" : "pointer-events-none opacity-50"}>
        <SwitchField control={control} name="visible" id="testimonial-visible" label="Mostrar no site" description="Aparece na página Sobre." />
        <FieldError id="testimonial-visible-error" message={errors.visible?.message} />
      </div>
      <div className="flex justify-end gap-2 border-t border-ink/10 pt-5">
        <button type="button" onClick={onDone} className="border border-surface-300 px-5 py-2.5 font-semibold hover:border-ink">
          Cancelar
        </button>
        <button type="submit" disabled={isSubmitting} className="bg-brand px-5 py-2.5 font-semibold text-paper hover:bg-primary-emphasis disabled:opacity-70">
          {isSubmitting ? "Salvando…" : "Salvar depoimento"}
        </button>
      </div>
    </form>
  );
}

export function TestimonialsTab({ testimonials }: { testimonials: Testimonial[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<{ key: string; values: TestimonialValues } | null>(null);
  const [pending, startTransition] = useTransition();

  function remove(t: Testimonial) {
    confirmDialog({
      header: "Excluir depoimento?",
      message: `O depoimento de "${t.name}" será excluído.`,
      acceptLabel: "Excluir",
      rejectLabel: "Cancelar",
      defaultFocus: "reject",
      accept: () =>
        startTransition(async () => {
          const result = await deleteTestimonial(t.id);
          if (result.ok) {
            toast.success({ title: "Depoimento excluído" });
            router.refresh();
          } else toast.error({ title: "Não deu certo", description: result.message });
        }),
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <ConfirmHost />
      <p className="text-surface-700">
        Depoimentos reais e autorizados podem aparecer na página Sobre. Os de exemplo (do cadastro inicial) nunca são exibidos.
      </p>

      {testimonials.length === 0 ? (
        <p className="border border-dashed border-surface-400 p-8 text-center text-surface-700">Nenhum depoimento cadastrado.</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {testimonials.map((t) => (
            <li key={t.id} className="flex flex-col border border-ink/10 bg-paper p-5">
              <div className="flex flex-wrap items-center gap-2">
                {t.isExample && (
                  <span className="rounded-sm border border-dashed border-accent-strong px-2 py-0.5 text-xs font-semibold text-accent-strong">Exemplo</span>
                )}
                <span className="rounded-sm border border-surface-300 px-2 py-0.5 text-xs font-semibold text-surface-700">
                  {t.visible && !t.isExample ? "Visível no site" : "Oculto"}
                </span>
              </div>
              <Quotes size={28} weight="fill" aria-hidden className="mt-4 text-accent/30" />
              <p className="mt-1 line-clamp-4 text-surface-800">{t.text}</p>
              <p className="mt-4 font-semibold">{t.name}</p>
              {t.context && <p className="text-sm text-surface-700">{t.context}</p>}
              <div className="mt-5 flex gap-2 border-t border-ink/10 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      key: t.id,
                      values: { id: t.id, name: t.name, context: t.context ?? "", text: t.text, authorized: !t.isExample, visible: t.visible && !t.isExample },
                    })
                  }
                  className="inline-flex items-center gap-1.5 border border-surface-300 px-3 py-2 text-sm font-semibold hover:border-ink"
                >
                  <PencilSimple size={16} aria-hidden />
                  Editar
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => remove(t)}
                  className="inline-flex items-center gap-1.5 border border-surface-300 px-3 py-2 text-sm font-semibold hover:border-accent-strong hover:text-accent-strong"
                >
                  <Trash size={16} aria-hidden />
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => setEditing({ key: `new-${Date.now()}`, values: EMPTY })}
        className="inline-flex items-center gap-2 self-start border border-dashed border-surface-400 px-4 py-2.5 text-sm font-semibold hover:border-ink"
      >
        <Plus size={16} aria-hidden />
        Adicionar depoimento
      </button>

      <Dialog
        visible={editing !== null}
        onHide={() => setEditing(null)}
        header={editing?.values.id ? "Editar depoimento" : "Novo depoimento"}
        modal
        draggable={false}
        blockScroll
        pt={{
          root: { className: "w-[min(94vw,40rem)] rounded-sm border border-ink/10 bg-paper text-ink shadow-[0_30px_60px_-30px_rgba(28,26,23,0.55)]" },
          header: { className: "flex items-center justify-between px-6 pt-6 font-display text-2xl" },
          content: { className: "px-6 pb-6 pt-4" },
        }}
      >
        {editing && <TestimonialForm key={editing.key} initial={editing.values} onDone={() => setEditing(null)} />}
      </Dialog>
    </div>
  );
}
