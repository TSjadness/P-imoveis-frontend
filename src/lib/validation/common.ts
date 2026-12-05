import { z } from "zod";

/*
 * Peças de schema compartilhadas pelos formulários (cliente) e pelas Server Actions (servidor).
 * Campos numéricos chegam do formulário como texto e saem como número (ou undefined).
 */

export const onlyDigits = (value: string) => value.replace(/\D/g, "");

export const nameField = z
  .string()
  .trim()
  .min(2, "Informe seu nome.")
  .max(80, "Use no máximo 80 caracteres.");

/** Telefone brasileiro com DDD (10 ou 11 dígitos; aceita DDI 55). */
export const phoneField = z
  .string()
  .trim()
  .max(24, "Telefone muito longo.")
  .refine((v) => {
    const digits = onlyDigits(v);
    return digits.length >= 10 && digits.length <= 13;
  }, "Informe o telefone com DDD.");

export const optionalPhoneField = z
  .string()
  .trim()
  .max(24, "Telefone muito longo.")
  .refine((v) => v === "" || (onlyDigits(v).length >= 10 && onlyDigits(v).length <= 13), "Informe o telefone com DDD.");

export const optionalEmailField = z
  .string()
  .trim()
  .max(120, "E-mail muito longo.")
  .refine((v) => v === "" || z.email().safeParse(v).success, "Informe um e-mail válido.");

/** Texto opcional → número inteiro positivo ou undefined. */
export const optionalCount = (max: number, label: string) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d+$/.test(v), `${label}: use apenas números.`)
    .transform((v) => (v === "" ? undefined : Number(v)))
    .refine((v) => v === undefined || v <= max, `${label}: valor acima do esperado.`);

/** Valor em reais digitado com máscara ("480.000") → número inteiro ou undefined. */
export const optionalMoney = z
  .string()
  .trim()
  .transform((v) => {
    const digits = onlyDigits(v.split(",")[0] ?? "");
    return digits === "" ? undefined : Number(digits);
  })
  .refine((v) => v === undefined || (v > 0 && v <= 1_000_000_000), "Informe um valor válido.");

/** Caixa de consentimento obrigatória. */
export const requiredConsent = (message: string) => z.boolean().refine((v) => v, message);

/** Resultado padrão das Server Actions de formulário. `fieldErrors` usa caminhos com ponto ("owner.name"). */
export type FormActionResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

/** Primeira mensagem de erro por campo, com o caminho completo (serve para o setError do react-hook-form). */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".");
    if (key && !(key in out)) out[key] = issue.message;
  }
  return out;
}

/** Resultado das Server Actions do admin. `id` = registro criado/afetado (quando houver). */
export type AdminActionResult =
  | { ok: true; id?: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

/** Imagem já armazenada (upload interno ou Unsplash do seed). Bloqueia URLs arbitrárias. */
export const mediaItemSchema = z.object({
  id: z.string().min(1).max(120),
  url: z
    .string()
    .max(500)
    .refine((u) => /^\/api\/media\/media-[0-9a-f-]{36}$/.test(u) || u.startsWith("https://images.unsplash.com/"), "Imagem inválida."),
  alt: z.string().trim().max(200, "Texto alternativo muito longo."),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});
