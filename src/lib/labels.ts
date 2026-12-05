import type {
  CaptureStatus,
  LeadStatus,
  PropertyPurpose,
  PropertySort,
  PropertyStatus,
  PropertyType,
} from "./data/types";

/** Rótulos de interface (pt-BR) para os valores de domínio. */

export const PURPOSE_LABELS: Record<PropertyPurpose, string> = {
  venda: "Comprar",
  aluguel: "Alugar",
};

export const PURPOSE_BADGES: Record<PropertyPurpose, string> = {
  venda: "Venda",
  aluguel: "Aluguel",
};

export const TYPE_LABELS: Record<PropertyType, string> = {
  casa: "Casa",
  apartamento: "Apartamento",
  terreno: "Terreno",
  comercial: "Comercial",
  chacara: "Chácara",
  rural: "Rural",
};

export const TYPE_LABELS_PLURAL: Record<PropertyType, string> = {
  casa: "Casas",
  apartamento: "Apartamentos",
  terreno: "Terrenos",
  comercial: "Comerciais",
  chacara: "Chácaras",
  rural: "Rurais",
};

export const STATUS_LABELS: Record<PropertyStatus, string> = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
  alugado: "Alugado",
};

export const SORT_LABELS: Record<PropertySort, string> = {
  recentes: "Mais recentes",
  "menor-preco": "Menor preço",
  "maior-preco": "Maior preço",
  "maior-area": "Maior área",
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  novo: "Novo",
  "em-atendimento": "Em atendimento",
  concluido: "Concluído",
};

export const CAPTURE_STATUS_LABELS: Record<CaptureStatus, string> = {
  nova: "Nova",
  "em-analise": "Em análise",
  aprovada: "Aprovada",
  recusada: "Recusada",
  convertida: "Convertida em imóvel",
};
