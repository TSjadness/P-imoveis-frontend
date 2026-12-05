import type { CaptureStatus, LeadStatus, PropertyStatus } from "@/lib/data/types";
import { CAPTURE_STATUS_LABELS, LEAD_STATUS_LABELS, STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

type Tone = "new" | "progress" | "done" | "muted";

const TONES: Record<Tone, string> = {
  new: "bg-accent text-ink border-accent",
  progress: "bg-ipe text-ink border-ipe",
  done: "bg-paper text-ink border-ink/40",
  muted: "bg-surface-100 text-surface-700 border-surface-300",
};

const LEAD_TONE: Record<LeadStatus, Tone> = { novo: "new", "em-atendimento": "progress", concluido: "done" };
const CAPTURE_TONE: Record<CaptureStatus, Tone> = {
  nova: "new",
  "em-analise": "progress",
  aprovada: "progress",
  recusada: "muted",
  convertida: "done",
};
const PROPERTY_TONE: Record<PropertyStatus, Tone> = { disponivel: "progress", reservado: "new", vendido: "done", alugado: "done" };

type StatusTagProps =
  | { kind: "lead"; status: LeadStatus }
  | { kind: "capture"; status: CaptureStatus }
  | { kind: "property"; status: PropertyStatus };

/** Etiqueta de status (texto sempre visível: a cor nunca é a única pista). */
export function StatusTag(props: StatusTagProps & { className?: string }) {
  const [label, tone] =
    props.kind === "lead"
      ? [LEAD_STATUS_LABELS[props.status], LEAD_TONE[props.status]]
      : props.kind === "capture"
        ? [CAPTURE_STATUS_LABELS[props.status], CAPTURE_TONE[props.status]]
        : [STATUS_LABELS[props.status], PROPERTY_TONE[props.status]];
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap border px-2 py-0.5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.04em]", TONES[tone], props.className)}>
      {label}
    </span>
  );
}
