/** Passo "redondo" para sliders, proporcional à faixa (1, 2, 5, 10 × potência de 10). */
export function niceStep(span: number, divisions = 100): number {
  const raw = span / divisions;
  if (raw <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((m) => m * magnitude).find((s) => s >= raw) ?? magnitude * 10;
}

/** Limites do slider arredondados ao passo. */
export function sliderBounds(min: number, max: number, divisions = 100) {
  const step = niceStep(max - min, divisions);
  return { step, min: Math.floor(min / step) * step, max: Math.ceil(max / step) * step };
}
