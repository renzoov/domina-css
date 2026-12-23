// Cómo reparte flexbox el espacio que sobra, paso a paso y sin límites mínimos ni máximos.
export interface Hijo { base: number; crece: number }
export interface Reparto { sobra: number; suma: number; porParte: number; extra: number[]; final: number[]; queda: number }
export function repartir(ancho: number, hijos: Hijo[]): Reparto {
  const sobra = Math.max(0, ancho - hijos.reduce((a, h) => a + h.base, 0));
  const suma = hijos.reduce((a, h) => a + h.crece, 0);
  // Si la suma no llega a 1, solo se reparte esa parte del espacio
  const porParte = suma ? sobra / Math.max(1, suma) : 0;
  const extra = hijos.map((h) => h.crece * porParte);
  return { sobra, suma, porParte, extra, final: hijos.map((h, i) => h.base + extra[i]), queda: sobra - extra.reduce((a, x) => a + x, 0) };
}
