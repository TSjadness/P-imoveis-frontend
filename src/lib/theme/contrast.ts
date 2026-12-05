/*
 * Contraste WCAG para a prévia das cores no admin.
 * As misturas usam a MESMA matemática (sRGB) do color-mix de src/styles/theme.css.
 */

type Rgb = [number, number, number];

export const INK = "#111113";
/** Superfície elevada padrão (55% do Papel padrão + branco), usada como "texto claro". */
export const PAPER = "#FBFAF7";

function toRgb(hex: string): Rgb | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: Rgb): string {
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
}

/** `weight` da primeira cor (0–1), como em color-mix(a 82%, b). */
export function mix(a: string, b: string, weight: number): string {
  const ra = toRgb(a);
  const rb = toRgb(b);
  if (!ra || !rb) return a;
  return toHex([0, 1, 2].map((i) => ra[i] * weight + rb[i] * (1 - weight)) as Rgb);
}

function luminance(hex: string): number {
  const rgb = toRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fg: string, bg: string): number {
  const [l1, l2] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

export interface ContrastCheck {
  label: string;
  ratio: number;
  ok: boolean;
}

/** Destaque escurecido 33%: serve de TEXTO sobre o fundo claro e sobre surface-100 (--brand-accent-strong). */
export const accentStrongOf = (accent: string) => mix(accent, "#000000", 0.67);
/** Destaque clareado: serve de TEXTO sobre a cor primária escura (--brand-accent-light). */
export const accentLightOf = (accent: string) => mix(accent, "#FFFFFF", 0.85);

/** Combinações usadas pelo site (texto normal: mínimo AA 4,5:1). A tinta do texto é a própria cor primária. */
export function themeContrastChecks(theme: { primary: string; accent: string; background: string }): ContrastCheck[] {
  const pairs: [string, string, string][] = [
    ["Texto claro sobre a cor primária (seções escuras)", PAPER, theme.primary],
    ["Texto (cor primária) sobre o fundo", theme.primary, theme.background],
    ["Texto (cor primária) sobre o destaque (botões e selos)", theme.primary, theme.accent],
    ["Destaque (links e rótulos) sobre o fundo", accentStrongOf(theme.accent), theme.background],
    ["Destaque claro sobre a cor primária", accentLightOf(theme.accent), theme.primary],
  ];
  return pairs.map(([label, fg, bg]) => {
    const ratio = contrastRatio(fg, bg);
    return { label, ratio, ok: ratio >= 4.5 };
  });
}
