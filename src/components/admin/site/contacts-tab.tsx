"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Chips } from "primereact/chips";
import { Controller, useForm } from "react-hook-form";

import { FieldError, labelClass } from "@/components/forms/form-field";
import type { SiteSettings } from "@/lib/data/types";
import { contactsSchema, type ContactsValues } from "@/lib/validation/settings";

import { SaveBar, SettingsGroup, submitSettings, TextField } from "./settings-ui";

export function ContactsTab({ settings }: { settings: SiteSettings }) {
  const { contacts } = settings;
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setError,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ContactsValues>({
    resolver: zodResolver(contactsSchema),
    defaultValues: {
      whatsapp: contacts.whatsapp,
      phone: contacts.phone,
      email: contacts.email,
      instagram: contacts.instagram ?? "",
      serviceHours: settings.serviceHours,
      serviceRegion: settings.serviceRegion,
      cities: settings.cities,
    },
  });

  const onSubmit = handleSubmit(async () => {
    if (await submitSettings("contacts", getValues(), setError)) reset(getValues());
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <SettingsGroup title="Canais" description="Todos os botões de WhatsApp do site usam este número.">
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField
            id="contacts-whatsapp"
            label="WhatsApp"
            type="tel"
            registration={register("whatsapp")}
            error={errors.whatsapp?.message}
            hint="Com DDD. O código do país (55) é adicionado automaticamente."
          />
          <TextField id="contacts-phone" label="Telefone (como exibido)" type="tel" registration={register("phone")} error={errors.phone?.message} placeholder="(81) 90000-0000" />
          <TextField id="contacts-email" label="E-mail" type="email" registration={register("email")} error={errors.email?.message} />
          <TextField id="contacts-instagram" label="Instagram" registration={register("instagram")} error={errors.instagram?.message} optional placeholder="usuario" />
        </div>
      </SettingsGroup>

      <SettingsGroup title="Atendimento" description="Aparece no rodapé, no Contato e na chamada final da Home.">
        <TextField id="contacts-hours" label="Horário de atendimento" registration={register("serviceHours")} error={errors.serviceHours?.message} />
        <TextField id="contacts-region" label="Região atendida" registration={register("serviceRegion")} error={errors.serviceRegion?.message} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contacts-cities" className={labelClass}>
            Cidades
          </label>
          <Controller
            control={control}
            name="cities"
            render={({ field }) => (
              <Chips
                inputId="contacts-cities"
                value={field.value}
                onChange={(e) => field.onChange(e.value ?? [])}
                separator=","
                addOnBlur
                allowDuplicate={false}
                aria-describedby="contacts-cities-hint"
              />
            )}
          />
          <p id="contacts-cities-hint" className="text-sm text-surface-700">
            Usadas na busca da Home, na faixa de cidades e no Sobre. Tecle Enter para adicionar.
          </p>
          <FieldError id="contacts-cities-error" message={errors.cities?.message ?? errors.cities?.root?.message} />
        </div>
      </SettingsGroup>

      <SaveBar dirty={isDirty} saving={isSubmitting} />
    </form>
  );
}
