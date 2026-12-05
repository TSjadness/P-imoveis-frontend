import "server-only";

/**
 * Modo demonstração (apresentar o site a clientes). Ligado SOMENTE com DEMO_MODE=true.
 *
 * Com ele ligado: barra "Painel de gestão" acima do header do site, card "Acesso de demonstração" em /admin/login e aviso
 * no painel. Desligado (ausente, vazio ou qualquer outro valor): nada disso existe no HTML.
 *
 * ATENÇÃO: o site público e o login são páginas ESTÁTICAS, então a variável é lida na hora do build (`npm run build`);
 * em `npm run dev` vale ao reiniciar o servidor. Mudar DEMO_MODE exige novo build.
 */
export function isDemoMode(): boolean {
  return process.env.DEMO_MODE?.trim().toLowerCase() === "true";
}

export interface DemoCredentials {
  email: string;
  password: string;
}

/** Padrões da conta de demonstração (podem ser trocados com DEMO_EMAIL / DEMO_PASSWORD). São públicos de propósito. */
const DEFAULT_DEMO_EMAIL = "demo@corretor.demo";
const DEFAULT_DEMO_PASSWORD = "demo-acesso-2026";

/**
 * Conta EXCLUSIVA da demonstração (DEMO_EMAIL / DEMO_PASSWORD), distinta de ADMIN_EMAIL / ADMIN_PASSWORD: as credenciais
 * reais do corretor nunca vão ao navegador. Só existe com DEMO_MODE=true; desligado, devolve null e o login do servidor
 * também a recusa. A senha é PÚBLICA por definição (aparece no card do login).
 */
export function demoCredentials(): DemoCredentials | null {
  if (!isDemoMode()) return null;
  const email = process.env.DEMO_EMAIL?.trim() || DEFAULT_DEMO_EMAIL;
  const password = process.env.DEMO_PASSWORD || DEFAULT_DEMO_PASSWORD;
  return { email, password };
}
