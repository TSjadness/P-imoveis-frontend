import { jwtVerify, SignJWT } from "jose";

import type { Session } from "@/lib/data/types";
import { DEMO_SESSION_SECRET, isDemoMode } from "@/lib/demo-mode";

/*
 * Token de sessão (JWT HS256 assinado com SESSION_SECRET).
 * Sem `server-only` e sem `cookies()`: este módulo também é usado pelo proxy (src/proxy.ts).
 */

export const SESSION_COOKIE = "lf_session";
/** Duração da sessão: 8 horas. */
export const SESSION_MAX_AGE = 60 * 60 * 8;

const ISSUER = "corretor-admin";

function secretKey(): Uint8Array {
  let secret = process.env.SESSION_SECRET ?? "";
  // Só no modo demonstração (preview sem variáveis de ambiente); em produção o segredo continua obrigatório.
  if (secret.length < 32 && isDemoMode()) secret = DEMO_SESSION_SECRET;
  if (secret.length < 32) {
    throw new Error("SESSION_SECRET ausente ou curto (mínimo 32 caracteres). Configure no .env.local.");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(session: Pick<Session, "email" | "name">): Promise<{ token: string; expiresAt: Date }> {
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000);
  const token = await new SignJWT({ name: session.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.email)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(secretKey());
  return { token, expiresAt };
}

/** Sessão do token, ou null se ausente, expirado, adulterado ou se o segredo não estiver configurado. */
export async function verifySessionToken(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { issuer: ISSUER, algorithms: ["HS256"] });
    if (typeof payload.sub !== "string" || typeof payload.exp !== "number") return null;
    return {
      email: payload.sub,
      name: typeof payload.name === "string" ? payload.name : payload.sub,
      expiresAt: new Date(payload.exp * 1000).toISOString(),
    };
  } catch {
    return null;
  }
}
