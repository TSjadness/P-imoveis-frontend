"use client";

import { CalendarCheck, WhatsappLogo } from "@phosphor-icons/react";
import { useMemo, useState, useSyncExternalStore } from "react";

import { ChoiceGroup } from "@/components/forms/choice-group";
import { buildWhatsAppLink } from "@/lib/utils";

interface VisitSchedulerProps {
  whatsappPhone: string;
  brokerFirstName: string;
  serviceHours: string;
  propertyCode: string;
  propertyTitle: string;
  propertyUrl: string;
}

const TIMES = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"];
const DAYS_AHEAD = 7;

const noopSubscribe = () => () => {};

/** Data de hoje (YYYY-MM-DD) no fuso do visitante. Vazio no servidor: a página é gerada em cache e ficaria velha. */
function useToday(): string {
  return useSyncExternalStore(
    noopSubscribe,
    () => {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    },
    () => "",
  );
}

function addDays(iso: string, days: number): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d + days);
}

const toIso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/**
 * Pedido de visita: o visitante escolhe um dia e um horário e abre o WhatsApp com a mensagem pronta.
 * Não há agenda no servidor: é uma PREFERÊNCIA, e o corretor confirma pela conversa.
 */
export function VisitScheduler({ whatsappPhone, brokerFirstName, serviceHours, propertyCode, propertyTitle, propertyUrl }: VisitSchedulerProps) {
  const today = useToday();
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");

  const days = useMemo(() => {
    if (!today) return [];
    // Os próximos 7 dias de atendimento, pulando domingos.
    const list: Date[] = [];
    for (let offset = 1; list.length < DAYS_AHEAD; offset++) {
      const date = addDays(today, offset);
      if (date.getDay() !== 0) list.push(date);
    }
    return list;
  }, [today]);

  const dayChoices = days.map((date) => ({
    value: toIso(date),
    label: date.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" }).replace(".,", ","),
  }));

  const selectedDate = days.find((date) => toIso(date) === day);
  const ready = Boolean(selectedDate && time);

  const message = selectedDate
    ? `Olá, ${brokerFirstName}! Gostaria de visitar o imóvel ${propertyCode} — ${propertyTitle} ` +
      `no dia ${selectedDate.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit" })}, por volta das ${time}. ` +
      `Esse horário é possível?\n${propertyUrl}`
    : "";

  return (
    <section id="visita" aria-labelledby="visit-title" className="scroll-mt-28">
      <h2 id="visit-title" className="text-3xl">
        Agende uma visita
      </h2>
      <p className="mt-3 max-w-xl text-surface-700">
        Escolha o melhor dia e horário e eu confirmo pelo WhatsApp. O endereço completo é passado na confirmação.
      </p>

      <div className="mt-8 space-y-6 border border-ink/10 bg-paper p-6 md:p-8">
        {days.length === 0 ? (
          <div aria-hidden className="h-24 animate-pulse rounded-sm bg-surface-200" />
        ) : (
          <>
            <ChoiceGroup label="Dia" choices={dayChoices} value={day} onChange={setDay} />
            <ChoiceGroup label="Horário" choices={TIMES.map((t) => ({ value: t, label: t }))} value={time} onChange={setTime} />
          </>
        )}

        <div className="flex flex-col gap-4 border-t hairline pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-sm text-surface-700">
            <CalendarCheck size={18} aria-hidden className="mt-0.5 shrink-0 text-accent-strong" />
            <span>
              {serviceHours ? <>Atendimento: {serviceHours}. </> : null}O horário é uma preferência; a confirmação vem pelo WhatsApp.
            </span>
          </p>
          {ready ? (
            <a
              href={buildWhatsAppLink(whatsappPhone, message)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm bg-brand px-6 py-3.5 font-semibold text-paper transition-colors hover:bg-primary-emphasis"
            >
              <WhatsappLogo size={22} weight="fill" aria-hidden />
              Pedir esta visita
            </a>
          ) : (
            // Sem escolha ainda: um <button> desabilitado (um <a> sem href seria "link não rastreável" para o Google).
            <button
              type="button"
              disabled
              aria-describedby="visit-hint"
              className="inline-flex shrink-0 cursor-not-allowed items-center justify-center gap-2 rounded-sm bg-brand px-6 py-3.5 font-semibold text-paper opacity-50"
            >
              <WhatsappLogo size={22} weight="fill" aria-hidden />
              Pedir esta visita
            </button>
          )}
          <span id="visit-hint" className="sr-only">
            Escolha um dia e um horário para liberar o botão.
          </span>
        </div>
      </div>
    </section>
  );
}
