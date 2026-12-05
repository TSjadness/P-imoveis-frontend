import type { CSSProperties } from "react";

import type { SiteTheme } from "@/lib/data/types";

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

export function isHexColor(value: string): boolean {
  return HEX.test(value);
}

/**
 * Variáveis de marca injetadas no <html>. As escalas --p-* derivam delas em src/styles/theme.css.
 * Valores inválidos são ignorados (o CSS mantém o padrão).
 */
export function brandCssVars(theme: SiteTheme): CSSProperties {
  const vars: Record<string, string> = {};
  if (isHexColor(theme.primary)) vars["--brand-primary"] = theme.primary;
  if (isHexColor(theme.accent)) vars["--brand-accent"] = theme.accent;
  if (isHexColor(theme.background)) vars["--brand-background"] = theme.background;
  return vars as CSSProperties;
}
