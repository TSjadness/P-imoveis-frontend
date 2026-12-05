/** Cálculos da simulação de financiamento (Tabela Price). Puro, sem dependências, testado no Node. */

export interface FinancingInput {
  /** Valor do imóvel em reais. */
  price: number;
  /** Entrada, de 0 a 100 (% do valor do imóvel). */
  downPaymentPercent: number;
  /** Prazo em anos. */
  years: number;
  /** Taxa de juros nominal ao ano, em % (ex.: 11 = 11% a.a.). */
  annualRatePercent: number;
}

export interface FinancingResult {
  downPayment: number;
  financed: number;
  months: number;
  /** Parcela mensal fixa (juros + amortização, sem seguros e taxas). */
  installment: number;
  totalPaid: number;
  totalInterest: number;
  /** Renda mensal a partir da qual a parcela cabe em 30% (regra geral usada pelos bancos). */
  suggestedIncome: number;
}

/** Taxa mensal equivalente à taxa anual efetiva informada. */
export function monthlyRate(annualRatePercent: number): number {
  return Math.pow(1 + annualRatePercent / 100, 1 / 12) - 1;
}

export function simulateFinancing({ price, downPaymentPercent, years, annualRatePercent }: FinancingInput): FinancingResult {
  const downPayment = price * (downPaymentPercent / 100);
  const financed = Math.max(0, price - downPayment);
  const months = Math.max(1, Math.round(years * 12));
  const i = monthlyRate(annualRatePercent);
  // Sem juros: parcela = principal / meses. Com juros: PMT = P * i / (1 - (1 + i)^-n).
  const installment = financed === 0 ? 0 : i === 0 ? financed / months : (financed * i) / (1 - Math.pow(1 + i, -months));
  const totalPaid = installment * months;
  return {
    downPayment,
    financed,
    months,
    installment,
    totalPaid,
    totalInterest: Math.max(0, totalPaid - financed),
    suggestedIncome: installment / 0.3,
  };
}
