"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PaperPlaneTilt, WhatsappLogo } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { Controller, useForm, type Path } from "react-hook-form";

import { submitContact } from "@/app/(public)/contato/actions";
import { ChoiceGroup } from "@/components/forms/choice-group";
import { ConsentCheckbox } from "@/components/forms/consent-checkbox";
import { describedBy, FormField, Honeypot, inputClass } from "@/components/forms/form-field";
import { FormSuccess } from "@/components/forms/form-success";
import { toast } from "@/components/ui/toast";
import {
  CONTACT_SUBJECT_LABELS,
  CONTACT_SUBJECTS,
  contactSchema,
  type ContactFormInput,
  type ContactFormOutput,
} from "@/lib/validation/contact";

const EMPTY: ContactFormInput = { name: "", phone: "", email: "", subject: "comprar", message: "", consent: false };

export function ContactForm({ whatsappHref }: { whatsappHref: string }) {
  const [sent, setSent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormInput, unknown, ContactFormOutput>({
    resolver: zodResolver(contactSchema),
    defaultValues: EMPTY,
    mode: "onTouched",
  });

  const onSubmit = handleSubmit(async () => {
    const result = await submitContact(getValues(), honeypot);
    if (result.ok) {
      setSent(true);
      reset(EMPTY);
      return;
    }
    for (const [name, message] of Object.entries(result.fieldErrors ?? {})) {
      setError(name as Path<ContactFormInput>, { message });
    }
    toast.error({ title: "Mensagem não enviada", description: result.message });
  });

  if (sent) {
    return (
      <div className="py-6">
        <FormSuccess title="Mensagem recebida. Obrigado!">
          <p>Respondo em breve, no horário de atendimento. Se for urgente, me chame direto no WhatsApp.</p>
        </FormSuccess>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-accent px-5 py-3 font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
          >
            <WhatsappLogo size={20} weight="fill" aria-hidden />
            Chamar no WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="inline-flex items-center gap-2 border border-surface-300 px-5 py-3 font-semibold transition-colors hover:border-ink"
          >
            Enviar outra mensagem
          </button>
        </div>
      </div>
    );
  }

  const e = {
    name: errors.name?.message,
    phone: errors.phone?.message,
    email: errors.email?.message,
    message: errors.message?.message,
  };

  return (
    <form onSubmit={onSubmit} noValidate aria-describedby="contact-form-note" className="relative flex flex-col gap-6">
      <Honeypot value={honeypot} onChange={setHoneypot} />

      <Controller
        control={control}
        name="subject"
        render={({ field }) => (
          <ChoiceGroup
            label="Assunto"
            value={field.value}
            onChange={field.onChange}
            choices={CONTACT_SUBJECTS.map((value) => ({ value, label: CONTACT_SUBJECT_LABELS[value] }))}
          />
        )}
      />

      <FormField id="contact-name" label="Seu nome" error={e.name}>
        <input
          id="contact-name"
          autoComplete="name"
          className={inputClass}
          aria-invalid={e.name ? true : undefined}
          aria-describedby={describedBy("contact-name", e.name)}
          {...register("name")}
        />
      </FormField>

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField id="contact-phone" label="Telefone / WhatsApp" error={e.phone} hint="Com DDD." >
          <input
            id="contact-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(81) 90000-0000"
            className={inputClass}
            aria-invalid={e.phone ? true : undefined}
            aria-describedby={describedBy("contact-phone", e.phone, true)}
            {...register("phone")}
          />
        </FormField>
        <FormField id="contact-email" label="E-mail" error={e.email} optional>
          <input
            id="contact-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="voce@exemplo.com"
            className={inputClass}
            aria-invalid={e.email ? true : undefined}
            aria-describedby={describedBy("contact-email", e.email)}
            {...register("email")}
          />
        </FormField>
      </div>

      <FormField
        id="contact-message"
        label="Mensagem"
        error={e.message}
        hint="Bairro, faixa de preço, número de quartos… quanto mais detalhes, melhor."
      >
        <textarea
          id="contact-message"
          rows={5}
          className={`${inputClass} resize-y`}
          aria-invalid={e.message ? true : undefined}
          aria-describedby={describedBy("contact-message", e.message, true)}
          {...register("message")}
        />
      </FormField>

      <ConsentCheckbox id="contact-consent" registration={register("consent")} error={errors.consent?.message}>
        Autorizo o uso dos meus dados para receber resposta a este contato, conforme a{" "}
        <Link href="/privacidade" className="font-semibold text-accent-strong underline underline-offset-2">
          política de privacidade
        </Link>
        .
      </ConsentCheckbox>

      <div className="flex flex-col gap-4 border-t hairline pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p id="contact-form-note" className="text-sm text-surface-700">
          Seus dados não são compartilhados nem usados para propaganda.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-accent px-7 py-4 font-semibold text-ink transition-colors hover:bg-ink hover:text-paper disabled:cursor-wait disabled:opacity-70"
        >
          <PaperPlaneTilt size={20} aria-hidden />
          {isSubmitting ? "Enviando…" : "Enviar mensagem"}
        </button>
      </div>
    </form>
  );
}
