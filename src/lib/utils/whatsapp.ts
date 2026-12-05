const onlyDigits = (value: string) => value.replace(/\D/g, "");

/** Garante o DDI 55 em números brasileiros informados só com DDD + número. */
function withCountryCode(digits: string): string {
  return digits.length <= 11 ? `55${digits}` : digits;
}

/**
 * Único ponto do código que monta links de WhatsApp.
 * Usa encodeURIComponent (espaço = %20): o wa.me nem sempre interpreta "+" como espaço.
 */
export function buildWhatsAppLink(phone: string, message?: string): string {
  const base = `https://wa.me/${withCountryCode(onlyDigits(phone))}`;
  const text = message?.trim();
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** Mensagem padrão de interesse em um imóvel: código, título e URL. */
export function propertyInterestMessage(p: { code: string; title: string }, url: string): string {
  return `Olá! Tenho interesse no imóvel ${p.code} — ${p.title}.\n${url}`;
}

/** Link tel: a partir de um telefone formatado. */
export function buildPhoneLink(phone: string): string {
  return `tel:+${withCountryCode(onlyDigits(phone))}`;
}
