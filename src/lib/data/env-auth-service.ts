import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

import { demoCredentials } from "@/lib/demo";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSessionToken, verifySessionToken } from "@/lib/auth/token";

import type { AuthService } from "./repositories";

/** Compara em tempo constante (hash antes para igualar o tamanho). */
function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/**
 * Login de um único usuário (o corretor), definido em ADMIN_EMAIL / ADMIN_PASSWORD.
 * Sessão = JWT em cookie httpOnly. Vale para os dois provedores de dados (mock e Supabase): o Supabase guarda os
 * dados, mas o acesso ao painel continua protegido por este login e pelo `proxy.ts`.
 * `defaultName` devolve o nome exibido quando ADMIN_NAME não está definido (normalmente o nome do corretor).
 */
export function createEnvAuthService(defaultName: () => Promise<string>): AuthService {
  return {
    async signIn(email, password) {
      // Conta de demonstração: só existe com DEMO_MODE=true e tem o próprio nome na sessão.
      const demo = demoCredentials();
      if (demo && safeEqual(email.trim().toLowerCase(), demo.email.toLowerCase()) && safeEqual(password, demo.password)) {
        const name = "Visitante (demonstração)";
        const { token, expiresAt } = await signSessionToken({ email: demo.email.toLowerCase(), name });
        const jar = await cookies();
        jar.set(SESSION_COOKIE, token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: SESSION_MAX_AGE,
        });
        return { session: { email: demo.email.toLowerCase(), name, expiresAt: expiresAt.toISOString() } };
      }

      const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      const adminPassword = process.env.ADMIN_PASSWORD ?? "";
      if (!adminEmail || !adminPassword) {
        // Preview sem variáveis: só existe a conta demo; qualquer outra credencial é simplesmente incorreta.
        if (demo) return { error: "E-mail ou senha incorretos." };
        return { error: "Login não configurado: defina ADMIN_EMAIL e ADMIN_PASSWORD nas variáveis de ambiente (.env.local ou painel da hospedagem)." };
      }

      // As duas comparações sempre rodam, para não revelar qual campo errou pelo tempo de resposta.
      const emailOk = safeEqual(email.trim().toLowerCase(), adminEmail);
      const passwordOk = safeEqual(password, adminPassword);
      if (!emailOk || !passwordOk) return { error: "E-mail ou senha incorretos." };

      const name = process.env.ADMIN_NAME?.trim() || (await defaultName());
      const { token, expiresAt } = await signSessionToken({ email: adminEmail, name });
      const jar = await cookies();
      jar.set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_MAX_AGE,
      });
      return { session: { email: adminEmail, name, expiresAt: expiresAt.toISOString() } };
    },

    async signOut() {
      const jar = await cookies();
      jar.delete(SESSION_COOKIE);
    },

    async getSession() {
      const jar = await cookies();
      return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
    },
  };
}
