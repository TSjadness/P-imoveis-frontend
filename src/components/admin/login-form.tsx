"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { SignIn, WarningCircle } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { useState } from "react";
import { Controller, useForm, type Path } from "react-hook-form";

import { login } from "@/app/admin/login/actions";
import { DemoAccessCard } from "@/components/admin/demo-access-card";
import { describedBy, FieldError, labelClass } from "@/components/forms/form-field";
import type { DemoCredentials } from "@/lib/demo";
import { loginSchema, type LoginInput, type LoginOutput } from "@/lib/validation/login";

/** Formulário de login do painel (InputText + Password da PrimeReact 10). */
export function LoginForm({ demo }: { demo?: DemoCredentials | null }) {
  const next = useSearchParams().get("next");
  const [message, setMessage] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput, unknown, LoginOutput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async () => {
    setMessage(null);
    // Em caso de sucesso a action redireciona e esta promessa não retorna.
    const result = await login(getValues(), next);
    if (result && !result.ok) {
      for (const [name, msg] of Object.entries(result.fieldErrors ?? {})) setError(name as Path<LoginInput>, { message: msg });
      setMessage(result.message);
    }
  });

  const [demoBusy, setDemoBusy] = useState(false);

  /** Modo demonstração: preenche os dois campos e já autentica (a action redireciona ao painel em caso de sucesso). */
  async function accessDemo() {
    if (!demo) return;
    setValue("email", demo.email, { shouldDirty: true, shouldValidate: true });
    setValue("password", demo.password, { shouldDirty: true, shouldValidate: true });
    setMessage(null);
    setDemoBusy(true);
    const result = await login({ email: demo.email, password: demo.password }, next);
    if (result && !result.ok) {
      setMessage(result.message);
      setDemoBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6" aria-busy={demoBusy || undefined}>
      {message && (
        <p role="alert" className="flex items-start gap-2 border-l-2 border-accent-strong bg-accent-soft px-4 py-3 text-sm font-medium text-ink">
          <WarningCircle size={18} weight="bold" aria-hidden className="mt-0.5 shrink-0 text-accent-strong" />
          {message}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="login-email" className={labelClass}>
          E-mail
        </label>
        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <InputText
              id="login-email"
              type="email"
              inputMode="email"
              autoComplete="username"
              autoFocus
              invalid={Boolean(errors.email)}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={describedBy("login-email", errors.email?.message)}
              {...field}
            />
          )}
        />
        <FieldError id="login-email-error" message={errors.email?.message} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="login-password" className={labelClass}>
          Senha
        </label>
        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <Password
              inputId="login-password"
              inputRef={field.ref}
              name={field.name}
              value={field.value}
              onChange={(e) => field.onChange(e.target.value)}
              onBlur={field.onBlur}
              feedback={false}
              toggleMask
              autoComplete="current-password"
              invalid={Boolean(errors.password)}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={describedBy("login-password", errors.password?.message)}
              inputClassName="pr-11"
            />
          )}
        />
        <FieldError id="login-password-error" message={errors.password?.message} />
      </div>

      <button
        id="login-submit"
        type="submit"
        disabled={isSubmitting}
        className="mt-2 inline-flex items-center justify-center gap-2 bg-brand px-6 py-4 font-semibold text-paper transition-colors hover:bg-primary-emphasis disabled:cursor-wait disabled:opacity-70"
      >
        <SignIn size={20} aria-hidden />
        {isSubmitting ? "Entrando…" : "Entrar no painel"}
      </button>

      {demo && <DemoAccessCard email={demo.email} password={demo.password} onAccess={accessDemo} busy={demoBusy || isSubmitting} />}
    </form>
  );
}
