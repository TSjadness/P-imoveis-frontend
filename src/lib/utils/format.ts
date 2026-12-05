const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const brlCents = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const integer = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric", timeZone: "America/Recife" });
const dateTime = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Recife" });

/** R$ 480.000 (sem centavos quando o valor é inteiro). */
export function formatCurrency(value: number): string {
  return Number.isInteger(value) ? brl.format(value) : brlCents.format(value);
}

/** R$ 480 mil · R$ 1,2 mi — para chips e sliders. */
export function formatCurrencyCompact(value: number): string {
  return `R$ ${compact.format(value)}`;
}

export function formatNumber(value: number): string {
  return integer.format(value);
}

/** 160 m² · 3 ha (a partir de 10.000 m²). */
export function formatArea(m2: number): string {
  if (m2 >= 10_000) {
    const ha = m2 / 10_000;
    return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(ha)} ha`;
  }
  return `${integer.format(m2)} m²`;
}

export function formatDate(iso: string): string {
  return date.format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso));
}

/** Percentual de desconto inteiro (ex.: 7). */
export function discountPercent(price: number, previousPrice?: number): number {
  if (!previousPrice || previousPrice <= price) return 0;
  return Math.round(((previousPrice - price) / previousPrice) * 100);
}

/** "1 quarto" / "3 quartos". */
export function plural(count: number, singular: string, pluralForm: string): string {
  return `${formatNumber(count)} ${count === 1 ? singular : pluralForm}`;
}
