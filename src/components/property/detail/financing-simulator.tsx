"use client";

import { Bank, WhatsappLogo } from "@phosphor-icons/react";
import { useId, useMemo, useState } from "react";

import { simulateFinancing } from "@/lib/finance";
import { buildWhatsAppLink, formatCurrency } from "@/lib/utils";

interface FinancingSimulatorProps {
  price: number;
  whatsappPhone: string;
  brokerFirstName: string;
  propertyCode: string;
  propertyTitle: string;
  propertyUrl: string;
}

/** Taxa de exemplo (% ao ano). NÃO é uma oferta: cada banco tem a sua, e o usuário pode mudar no controle. */
const SAMPLE_RATE = 11;

function SliderField({
  label,
  value,
  min,
  max,
  step,
  valueText,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  valueText: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-color">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-lg font-semibold tabular-nums">
          {valueText}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-valuetext={valueText}
        className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-surface-300 accent-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-strong"
      />
    </div>
  );
}

/** Simulação de financiamento (Tabela Price) para imóveis à venda. Cálculo em src/lib/finance.ts. */
export function FinancingSimulator({
  price,
  whatsappPhone,
  brokerFirstName,
  propertyCode,
  propertyTitle,
  propertyUrl,
}: FinancingSimulatorProps) {
  const [downPayment, setDownPayment] = useState(20);
  const [years, setYears] = useState(30);
  const [rate, setRate] = useState(SAMPLE_RATE);

  const result = useMemo(
    () => simulateFinancing({ price, downPaymentPercent: downPayment, years, annualRatePercent: rate }),
    [price, downPayment, years, rate],
  );

  const message =
    `Olá, ${brokerFirstName}! Fiz uma simulação de financiamento do imóvel ${propertyCode} — ${propertyTitle}: ` +
    `entrada de ${downPayment}% (${formatCurrency(result.downPayment)}), ${years} anos, taxa de ${String(rate).replace(".", ",")}% ao ano, ` +
    `parcela de cerca de ${formatCurrency(result.installment)}. Gostaria de conversar sobre as condições.\n${propertyUrl}`;

  return (
    <section id="financiamento" aria-labelledby="financing-title" className="scroll-mt-28">
      <h2 id="financing-title" className="text-3xl">
        Simule o financiamento
      </h2>
      <p className="mt-3 max-w-xl text-surface-700">
        Ajuste a entrada, o prazo e a taxa para ter uma ideia da parcela. É uma estimativa, não uma proposta.
      </p>

      <div className="mt-8 grid gap-8 border border-ink/10 bg-paper p-6 md:grid-cols-2 md:p-8">
        <div className="space-y-7">
          <SliderField
            label="Entrada"
            value={downPayment}
            min={10}
            max={80}
            step={5}
            valueText={`${downPayment}% · ${formatCurrency(result.downPayment)}`}
            onChange={setDownPayment}
          />
          <SliderField label="Prazo" value={years} min={5} max={35} step={1} valueText={`${years} anos`} onChange={setYears} />
          <SliderField
            label="Juros ao ano (exemplo)"
            value={rate}
            min={6}
            max={16}
            step={0.5}
            valueText={`${String(rate).replace(".", ",")}% a.a.`}
            onChange={setRate}
          />
        </div>

        <div className="flex flex-col justify-between gap-6 bg-brand p-6 text-paper">
          <div>
            <p className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-paper/70">
              <Bank size={16} aria-hidden />
              Parcela estimada
            </p>
            <p className="mt-2 font-mono text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-none tracking-[-0.06em] tabular-nums" aria-live="polite">
              {formatCurrency(result.installment)}
              <span className="ml-1 font-sans text-base text-paper/70">/mês</span>
            </p>
          </div>
          <dl className="space-y-2 border-t border-paper/20 pt-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-paper/70">Valor financiado</dt>
              <dd className="tabular-nums">{formatCurrency(result.financed)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-paper/70">Total pago no fim</dt>
              <dd className="tabular-nums">{formatCurrency(result.totalPaid)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-paper/70">Renda sugerida (parcela até 30%)</dt>
              <dd className="tabular-nums">{formatCurrency(result.suggestedIncome)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-surface-700">
        Simulação ilustrativa pela Tabela Price, sem seguros, taxas e correção. A taxa de {String(SAMPLE_RATE).replace(".", ",")}% ao ano é só um
        exemplo inicial: o valor real depende do banco, do seu perfil e do momento. Aprovação e condições são de responsabilidade da
        instituição financeira.
      </p>

      <a
        href={buildWhatsAppLink(whatsappPhone, message)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex items-center gap-2 rounded-sm border border-surface-300 bg-paper px-5 py-3.5 font-semibold transition-colors hover:border-ink"
      >
        <WhatsappLogo size={22} weight="fill" aria-hidden className="text-brand" />
        Conversar sobre esta simulação
      </a>
    </section>
  );
}
