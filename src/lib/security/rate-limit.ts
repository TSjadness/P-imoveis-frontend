import "server-only";

import { headers } from "next/headers";

/*
 * Rate limit por IP em memória (adequado ao mock: um único processo Node).
 * Com Supabase/serverless, trocar por uma tabela ou por um serviço de KV.
 */

interface Rule {
  /** Máximo de envios dentro da janela. */
  limit: number;
  windowMs: number;
}

export const RATE_LIMITS = {
  contact: { limit: 5, windowMs: 10 * 60 * 1000 },
  capture: { limit: 3, windowMs: 60 * 60 * 1000 },
  login: { limit: 8, windowMs: 15 * 60 * 1000 },
} satisfies Record<string, Rule>;

export type RateLimitKey = keyof typeof RATE_LIMITS;

const hits = new Map<string, number[]>();

/** IP do cliente a partir dos cabeçalhos do proxy; "local" em desenvolvimento. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip")?.trim() || "local";
}

/**
 * Registra uma tentativa e diz se ela é permitida.
 * `retryAfterMinutes` indica quando a próxima tentativa será aceita.
 */
export async function consumeRateLimit(key: RateLimitKey): Promise<{ allowed: true } | { allowed: false; retryAfterMinutes: number }> {
  const rule = RATE_LIMITS[key];
  const id = `${key}:${await clientIp()}`;
  const now = Date.now();
  const recent = (hits.get(id) ?? []).filter((t) => now - t < rule.windowMs);

  if (recent.length >= rule.limit) {
    hits.set(id, recent);
    const retryAfterMs = rule.windowMs - (now - recent[0]);
    return { allowed: false, retryAfterMinutes: Math.max(1, Math.ceil(retryAfterMs / 60_000)) };
  }

  recent.push(now);
  hits.set(id, recent);

  // Limpeza preguiçosa para o mapa não crescer sem limite.
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times.every((t) => now - t > rule.windowMs)) hits.delete(k);
  }
  return { allowed: true };
}
