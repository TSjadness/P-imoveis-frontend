/**
 * Regra única do modo demonstração. Sem `server-only` de propósito: `lib/auth/token.ts` (usado pelo proxy) também a lê.
 *
 * - `DEMO_MODE=true`  → ligado.
 * - `DEMO_MODE=false` (ou qualquer outro valor) → desligado, sempre.
 * - `DEMO_MODE` ausente → ligado SOMENTE se `ADMIN_PASSWORD` também estiver ausente (preview "sem configuração", ex.: deploy
 *   de teste na Vercel). Quem define um `ADMIN_PASSWORD` real (produção) nunca cai no modo demo por esquecimento.
 */
export function isDemoMode(): boolean {
  const flag = process.env.DEMO_MODE?.trim().toLowerCase();
  if (flag) return flag === "true";
  return !process.env.ADMIN_PASSWORD;
}

/**
 * Segredo de sessão usado SÓ no modo demo quando SESSION_SECRET não foi definido. É público (está no repositório): serve
 * apenas para o preview funcionar sem variáveis. Com `DEMO_MODE` desligado, SESSION_SECRET continua obrigatório.
 */
export const DEMO_SESSION_SECRET = "preview-demo-session-secret-nao-use-em-producao-0000";
