"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { MediaManager } from "@/components/admin/media-manager";
import type { SiteSettings } from "@/lib/data/types";
import { accentLightOf, accentStrongOf, PAPER, themeContrastChecks } from "@/lib/theme/contrast";
import { cn } from "@/lib/utils";
import { identitySchema, type IdentityValues } from "@/lib/validation/settings";

import { ColorField, SaveBar, SettingsGroup, submitSettings, TextField } from "./settings-ui";

const DEFAULT_THEME = { primary: "#111113", accent: "#FF5B2E", background: "#F7F5F0" };

function ThemePreview({ theme, siteName }: { theme: IdentityValues["theme"]; siteName: string }) {
  const valid = Object.values(theme).every((c) => /^#[0-9a-fA-F]{6}$/.test(c));
  if (!valid) return <p className="text-sm text-surface-700">Prévia disponível quando as três cores forem válidas.</p>;
  const accentStrong = accentStrongOf(theme.accent);
  const accentLight = accentLightOf(theme.accent);
  const checks = themeContrastChecks(theme);

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden border border-ink/10" aria-label="Prévia das cores" role="img">
        <div className="p-6" style={{ background: theme.background, color: theme.primary }}>
          <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: accentStrong }}>
            Caruaru e região
          </p>
          <p className="mt-2 font-display text-3xl leading-tight">{siteName || "Nome do site"}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="px-4 py-2.5 text-sm font-semibold" style={{ background: theme.accent, color: theme.primary }}>
              Buscar imóveis
            </span>
            <span className="border px-4 py-2.5 text-sm font-semibold" style={{ borderColor: `${theme.primary}33` }}>
              Anunciar
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 p-6" style={{ background: theme.primary, color: PAPER }}>
          <p className="font-display text-xl">Quer vender seu imóvel?</p>
          <p className="text-sm font-semibold" style={{ color: accentLight }}>
            Saiba mais →
          </p>
        </div>
      </div>
      <ul className="space-y-1.5 text-sm" aria-label="Contraste (acessibilidade)">
        {checks.map((c) => (
          <li key={c.label} className={cn("flex items-start gap-2", c.ok ? "text-surface-700" : "font-semibold text-accent-strong")}>
            {c.ok ? <CheckCircle size={18} aria-hidden className="mt-px shrink-0 text-brand" /> : <WarningCircle size={18} aria-hidden className="mt-px shrink-0" />}
            <span>
              {c.label}: {c.ratio.toFixed(1).replace(".", ",")}:1 {c.ok ? "" : "— abaixo do mínimo recomendado (4,5:1)"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function IdentityTab({ settings }: { settings: SiteSettings }) {
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setError,
    setValue,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<IdentityValues>({
    resolver: zodResolver(identitySchema),
    defaultValues: {
      siteName: settings.siteName,
      tagline: settings.tagline,
      logo: settings.logo ?? null,
      favicon: settings.favicon ?? null,
      theme: settings.theme,
    },
  });
  const theme = useWatch({ control, name: "theme" });
  const siteName = useWatch({ control, name: "siteName" });

  const onSubmit = handleSubmit(async () => {
    if (await submitSettings("identity", getValues(), setError)) reset(getValues());
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <SettingsGroup title="Nome e apresentação" description="Aparecem no topo, no rodapé, nas abas do navegador e nos compartilhamentos.">
        <TextField id="identity-name" label="Nome do site" registration={register("siteName")} error={errors.siteName?.message} />
        <TextField id="identity-tagline" label="Frase de apresentação" registration={register("tagline")} error={errors.tagline?.message} optional />
      </SettingsGroup>

      <SettingsGroup title="Logo e ícone" description="Sem logo, o site usa o nome em tipografia. O ícone (favicon) deve ser quadrado (ex.: 512×512 PNG).">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-color">Logo</p>
            <Controller
              control={control}
              name="logo"
              render={({ field }) => (
                <MediaManager single max={1} value={field.value ? [field.value] : []} onChange={(m) => field.onChange(m[0] ?? null)} defaultAlt={`Logo de ${siteName}`} />
              )}
            />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-color">Ícone (favicon)</p>
            <Controller
              control={control}
              name="favicon"
              render={({ field }) => (
                <MediaManager single max={1} value={field.value ? [field.value] : []} onChange={(m) => field.onChange(m[0] ?? null)} defaultAlt="Ícone do site" />
              )}
            />
          </div>
        </div>
      </SettingsGroup>

      <SettingsGroup
        title="Cores"
        description={
          <>
            Toda a paleta do site deriva destas três cores.{" "}
            <button type="button" className="font-semibold text-accent-strong underline underline-offset-2" onClick={() => setValue("theme", DEFAULT_THEME, { shouldDirty: true })}>
              Restaurar padrão
            </button>
          </>
        }
      >
        <div className="grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">
          {(
            [
              ["primary", "Primária", "Botões e faixas escuras."],
              ["accent", "Destaque", "Detalhes, links e selos."],
              ["background", "Fundo", "Cor de fundo das páginas."],
            ] as const
          ).map(([key, label, hint]) => (
            <Controller
              key={key}
              control={control}
              name={`theme.${key}`}
              render={({ field }) => (
                <ColorField id={`identity-${key}`} label={label} hint={hint} value={field.value} onChange={field.onChange} error={errors.theme?.[key]?.message} />
              )}
            />
          ))}
        </div>
        <ThemePreview theme={theme} siteName={siteName} />
      </SettingsGroup>

      <SaveBar dirty={isDirty} saving={isSubmitting} />
    </form>
  );
}
