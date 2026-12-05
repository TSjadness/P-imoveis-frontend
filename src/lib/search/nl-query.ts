/**
 * Interpreta uma frase livre ("casa 3 quartos na Boa Vista até 500 mil") e devolve filtros do catálogo.
 * Puro e sem dependências de runtime (só `import type`), para rodar também no Node nos testes.
 * Não adivinha o que não entendeu: o que sobra vira busca de texto (`q`) e tudo é mostrado em "chips" para o
 * usuário conferir antes de buscar.
 */
import type { PropertyFilters, PropertyPurpose, PropertyType } from "../data/types";

export interface NlVocabulary {
  cities: string[];
  neighborhoods: { name: string; city: string }[];
}

export interface NlResult {
  filters: PropertyFilters;
  /** Rótulos legíveis do que foi entendido, na ordem em que aparecem. */
  chips: string[];
}

/** Minúsculas e sem acentos, preservando o tamanho (para casar posições). */
function fold(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

const TYPE_WORDS: [RegExp, PropertyType, string][] = [
  [/\b(apartamentos?|aptos?|ap|flat|kitnet|kitinete)\b/, "apartamento", "Apartamento"],
  [/\b(casas?|sobrados?|residencia)\b/, "casa", "Casa"],
  [/\b(terrenos?|lotes?|loteamentos?)\b/, "terreno", "Terreno"],
  [/\b(chacaras?)\b/, "chacara", "Chácara"],
  [/\b(sitios?|fazendas?|rurais|rural|roca)\b/, "rural", "Rural"],
  [/\b(?:(?:salas?|lojas?|pontos?|imoveis?|espacos?)\s+comercia(?:l|is)|comerciais|comercial|salas?|lojas?|galpao|galpoes)\b/, "comercial", "Comercial"],
];

const NUMBER_WORDS: Record<string, number> = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6 };

const STOPWORDS = new Set([
  "a", "o", "as", "os", "um", "uma", "de", "da", "do", "das", "dos", "em", "na", "no", "nas", "nos", "e", "ou", "com", "sem",
  "para", "por", "pra", "quero", "queria", "procuro", "preciso", "busco", "gostaria", "ate", "que", "tenha", "tendo", "perto",
  "imovel", "imoveis", "bairro", "cidade", "ja", "mais", "menos", "ao", "aos", "meu", "minha", "r", "rs",
]);

function formatMoney(value: number): string {
  if (value >= 1_000_000) {
    const mi = value / 1_000_000;
    return `R$ ${Number.isInteger(mi) ? mi : mi.toFixed(1).replace(".", ",")} mi`;
  }
  if (value >= 10_000) return `R$ ${Math.round(value / 1000)} mil`;
  return `R$ ${value.toLocaleString("pt-BR")}`;
}

/** "1,2 mi" / "500 mil" / "500k" / "2.500" / "2500" → número. `undefined` se não for um valor. */
function parseAmount(raw: string, suffix: string | undefined): number | undefined {
  let digits = raw.trim();
  // "2.500" (milhar) ou "1,2" (decimal) ou "1.2" (decimal quando há sufixo).
  if (suffix) digits = digits.replace(/\.(?=\d{3}\b)/g, "").replace(",", ".");
  else digits = digits.replace(/\.(?=\d{3}\b)/g, "").replace(",", ".");
  const base = Number(digits);
  if (!Number.isFinite(base) || base <= 0) return undefined;
  if (!suffix) return base;
  if (/^(mi|milhao|milhoes)$/.test(suffix)) return Math.round(base * 1_000_000);
  return Math.round(base * 1_000); // mil / k
}

const AMOUNT = String.raw`(?:r\$?\s*)?(\d+(?:[.,]\d+)*)\s*(milhoes|milhao|mil|mi|k)?`;

export function parseNaturalQuery(input: string, vocabulary: NlVocabulary): NlResult {
  const filters: PropertyFilters = {};
  const chips: string[] = [];
  let text = ` ${fold(input)} `;
  const consume = (match: RegExpMatchArray | null) => {
    if (match?.index !== undefined) text = text.slice(0, match.index) + " " + text.slice(match.index + match[0].length);
  };

  // Finalidade
  const rent = text.match(/\b(alugar|aluguel|alugo|alugado|locacao|alugue)\b/);
  const sale = text.match(/\b(comprar|compra|venda|vender|a venda|financiar|financiamento)\b/);
  if (rent) {
    filters.purpose = "aluguel" satisfies PropertyPurpose;
    chips.push("Aluguel");
    consume(rent);
  } else if (sale) {
    filters.purpose = "venda" satisfies PropertyPurpose;
    chips.push("Venda");
    consume(sale);
  }

  // Tipo
  for (const [pattern, type, label] of TYPE_WORDS) {
    const match = text.match(pattern);
    if (match) {
      filters.type = type;
      chips.push(label);
      consume(match);
      break;
    }
  }

  // Quartos: "3 quartos", "3q", "três quartos", "3 dormitórios"
  const numeralWords = Object.keys(NUMBER_WORDS).join("|");
  const bedrooms = text.match(new RegExp(String.raw`\b(\d{1,2}|${numeralWords})\s*(?:\+\s*)?(quartos?|qtos?|qts?|q|dormitorios?|suites?)\b`));
  if (bedrooms) {
    const n = /^\d/.test(bedrooms[1]) ? Number(bedrooms[1]) : NUMBER_WORDS[bedrooms[1]];
    if (n >= 1 && n <= 10) {
      filters.minBedrooms = n;
      chips.push(`${n}+ ${n === 1 ? "quarto" : "quartos"}`);
      consume(bedrooms);
    }
  }

  // Área: "100 m2", "120m²", "200 metros"
  const area = text.match(/\b(\d{2,5})\s*(?:m2|m²|mt2|metros quadrados|metros|m)\b/);
  if (area) {
    filters.minArea = Number(area[1]);
    chips.push(`${area[1]} m² ou mais`);
    consume(area);
  }

  // Preço mínimo: "a partir de 300 mil", "acima de 1 mi"
  const min = text.match(new RegExp(String.raw`\b(?:a partir de|acima de|mais de|minimo(?: de)?|partindo de)\s*${AMOUNT}`));
  if (min) {
    const value = parseAmount(min[1], min[2]);
    if (value) {
      filters.minPrice = value;
      chips.push(`a partir de ${formatMoney(value)}`);
      consume(min);
    }
  }

  // Preço máximo: "até 500 mil", "máximo 2.500", "menos de 1,2 mi", ou valor solto com R$ / mil / mi
  const max =
    text.match(new RegExp(String.raw`\b(?:ate|max(?:imo)?(?: de)?|no maximo|menos de|abaixo de|orcamento(?: de)?)\s*${AMOUNT}`)) ??
    text.match(/\b(?:r\$\s*)(\d+(?:[.,]\d+)*)\s*(milhoes|milhao|mil|mi|k)?/) ??
    text.match(/\b(\d+(?:[.,]\d+)*)\s*(milhoes|milhao|mil|mi|k)\b/);
  if (max) {
    const value = parseAmount(max[1], max[2]);
    if (value && value >= 100) {
      filters.maxPrice = value;
      chips.push(`até ${formatMoney(value)}`);
      consume(max);
    }
  }

  // Local: cidade e bairro por nome (do mais longo para o mais curto, para "Nova Caruaru" ganhar de "Caruaru").
  const cities = [...vocabulary.cities].sort((a, b) => b.length - a.length);
  const hoods = [...vocabulary.neighborhoods].sort((a, b) => b.name.length - a.name.length);
  const find = (name: string) => text.match(new RegExp(String.raw`\b${fold(name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\b`));

  let cityMatch: { name: string; match: RegExpMatchArray } | null = null;
  const hoodMatch = hoods.map((h) => ({ h, match: find(h.name) })).find((x) => x.match);
  if (hoodMatch?.match) {
    consume(hoodMatch.match);
    filters.neighborhood = hoodMatch.h.name;
    const sameName = hoods.filter((h) => fold(h.name) === fold(hoodMatch.h.name));
    // Bairro que existe em mais de uma cidade ("Centro"): só fixa a cidade se ela também foi dita.
    const mentioned = cities.map((c) => ({ name: c, match: find(c) })).find((x) => x.match && sameName.some((h) => h.city === x.name));
    if (mentioned?.match) {
      consume(mentioned.match);
      filters.city = mentioned.name;
      chips.push(`${hoodMatch.h.name}, ${mentioned.name}`);
    } else if (sameName.length === 1) {
      filters.city = hoodMatch.h.city;
      chips.push(`${hoodMatch.h.name}, ${hoodMatch.h.city}`);
    } else {
      chips.push(hoodMatch.h.name);
    }
  } else {
    const found = cities.map((c) => ({ name: c, match: find(c) })).find((x) => x.match);
    if (found?.match) cityMatch = { name: found.name, match: found.match };
    if (cityMatch) {
      consume(cityMatch.match);
      filters.city = cityMatch.name;
      chips.push(cityMatch.name);
    }
  }

  // O que sobrou vira busca de texto (ex.: "piscina", "quintal"), ignorando palavras de ligação.
  const rest = text
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 3 && !STOPWORDS.has(word) && !/^\d+$/.test(word));
  if (rest.length > 0) {
    filters.q = rest.join(" ").slice(0, 80);
    chips.push(`“${filters.q}”`);
  }

  return { filters, chips };
}
