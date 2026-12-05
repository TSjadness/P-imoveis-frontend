"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { NumberField } from "@/components/admin/fields";
import { MediaManager } from "@/components/admin/media-manager";
import type { SiteSettings } from "@/lib/data/types";
import { brokerSchema, type BrokerValues } from "@/lib/validation/settings";

import { SaveBar, SettingsGroup, submitSettings, TextField } from "./settings-ui";

export function BrokerTab({ settings, computed }: { settings: SiteSettings; computed: { properties: number; neighborhoods: number } }) {
  const { broker } = settings;
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setError,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<BrokerValues>({
    resolver: zodResolver(brokerSchema),
    defaultValues: {
      name: broker.name,
      photo: broker.photo ?? null,
      creci: broker.creci,
      bio: broker.bio,
      quote: broker.quote,
      yearsOfExperience: broker.yearsOfExperience,
      propertiesAnnounced: broker.propertiesAnnounced ?? null,
      neighborhoodsServed: broker.neighborhoodsServed ?? null,
    },
  });

  const onSubmit = handleSubmit(async () => {
    if (await submitSettings("broker", getValues(), setError)) reset(getValues());
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <SettingsGroup title="Identificação" description="Nome e CRECI aparecem no rodapé, no Sobre e nos cards de contato.">
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField id="broker-name" label="Nome" registration={register("name")} error={errors.name?.message} />
          <TextField id="broker-creci" label="CRECI" registration={register("creci")} error={errors.creci?.message} placeholder="CRECI-PE 00000" />
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-color">Foto</p>
          <Controller
            control={control}
            name="photo"
            render={({ field }) => (
              <MediaManager single max={1} value={field.value ? [field.value] : []} onChange={(m) => field.onChange(m[0] ?? null)} defaultAlt={`Foto de ${broker.name}`} />
            )}
          />
        </div>
      </SettingsGroup>

      <SettingsGroup title="Apresentação" description="Usada na Home (seção do corretor) e na página Sobre.">
        <TextField id="broker-bio" label="Biografia" registration={register("bio")} error={errors.bio?.message} multiline rows={7} hint="Separe os parágrafos com uma linha em branco." />
        <TextField id="broker-quote" label="Frase de assinatura" registration={register("quote")} error={errors.quote?.message} optional />
      </SettingsGroup>

      <SettingsGroup
        title="Números"
        description="Só números verdadeiros. Deixe os dois últimos vazios para o site calcular a partir dos imóveis publicados."
      >
        <div className="grid gap-6 sm:grid-cols-3">
          <NumberField control={control} name="yearsOfExperience" id="broker-years" label="Anos de experiência" max={80} />
          <NumberField
            control={control}
            name="propertiesAnnounced"
            id="broker-properties"
            label="Imóveis anunciados"
            nullable
            optional
            hint={`Vazio = ${computed.properties} (calculado)`}
          />
          <NumberField
            control={control}
            name="neighborhoodsServed"
            id="broker-neighborhoods"
            label="Bairros atendidos"
            nullable
            optional
            hint={`Vazio = ${computed.neighborhoods} (calculado)`}
          />
        </div>
      </SettingsGroup>

      <SaveBar dirty={isDirty} saving={isSubmitting} />
    </form>
  );
}
