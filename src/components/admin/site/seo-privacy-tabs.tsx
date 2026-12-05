"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { Controller, useForm, useWatch } from "react-hook-form";

import { MediaManager } from "@/components/admin/media-manager";
import { labelClass } from "@/components/forms/form-field";
import { SimpleMarkdown } from "@/components/ui/simple-markdown";
import type { SiteSettings } from "@/lib/data/types";
import { formatDate } from "@/lib/utils";
import { privacySchema, type PrivacyValues, seoSchema, type SeoValues } from "@/lib/validation/settings";

import { SaveBar, SettingsGroup, submitSettings, TextField } from "./settings-ui";

export function SeoTab({ settings }: { settings: SiteSettings }) {
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setError,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<SeoValues>({
    resolver: zodResolver(seoSchema),
    defaultValues: { title: settings.seo.title, description: settings.seo.description, ogImage: settings.seo.ogImage ?? null },
  });
  const [title, description, ogImage] = useWatch({ control, name: ["title", "description", "ogImage"] });

  const onSubmit = handleSubmit(async () => {
    if (await submitSettings("seo", getValues(), setError)) reset(getValues());
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <SettingsGroup title="Google" description="Título e descrição da Home nos resultados de busca. As outras páginas têm textos próprios.">
        <TextField id="seo-title" label={`Título (${title.length}/70)`} registration={register("title")} error={errors.title?.message} />
        <TextField id="seo-description" label={`Descrição (${description.length}/160)`} registration={register("description")} error={errors.description?.message} multiline rows={3} />
        <div className="border border-ink/10 bg-surface-50 p-5">
          <p className={labelClass}>Prévia no Google</p>
          <p className="mt-3 truncate text-lg text-[#1a0dab]">{title}</p>
          <p className="mt-1 line-clamp-2 text-sm text-surface-800">{description}</p>
        </div>
      </SettingsGroup>

      <SettingsGroup
        title="Imagem de compartilhamento"
        description="Usada quando o site é compartilhado no WhatsApp e nas redes. Sem imagem, o site usa a foto do corretor. A arte final (1200×630) inclui nome e frase do site."
      >
        <Controller
          control={control}
          name="ogImage"
          render={({ field }) => (
            <MediaManager single max={1} value={field.value ? [field.value] : []} onChange={(m) => field.onChange(m[0] ?? null)} defaultAlt={settings.siteName} />
          )}
        />
        {ogImage && (
          <div className="relative aspect-[1200/630] w-full max-w-md overflow-hidden border border-ink/10">
            <Image src={ogImage.url} alt="" fill sizes="28rem" className="object-cover" />
          </div>
        )}
      </SettingsGroup>

      <SaveBar dirty={isDirty} saving={isSubmitting} />
    </form>
  );
}

export function PrivacyTab({ settings }: { settings: SiteSettings }) {
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setError,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<PrivacyValues>({ resolver: zodResolver(privacySchema), defaultValues: { content: settings.privacyPolicy.content } });
  const content = useWatch({ control, name: "content" });

  const onSubmit = handleSubmit(async () => {
    if (await submitSettings("privacy", getValues(), setError)) reset(getValues());
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <p className="text-sm text-surface-700">
        Última atualização: {formatDate(settings.privacyPolicy.updatedAt)}. A data muda sozinha quando o texto é alterado. Formatação: “## Título”,
        “- item de lista”, **negrito** e [link](https://…).
      </p>
      <div className="grid gap-6 xl:grid-cols-2">
        <TextField id="privacy-content" label="Texto da política" registration={register("content")} error={errors.content?.message} multiline rows={28} className="[&_textarea]:font-mono [&_textarea]:text-sm" />
        <div className="flex flex-col gap-1.5">
          <p className={labelClass}>Prévia</p>
          <div className="max-h-[42rem] overflow-y-auto border border-ink/10 bg-sand p-6 text-[0.95rem] leading-relaxed text-surface-800">
            <SimpleMarkdown source={content} />
          </div>
        </div>
      </div>
      <SaveBar dirty={isDirty} saving={isSubmitting} />
    </form>
  );
}
