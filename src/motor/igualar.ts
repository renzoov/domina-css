// Corrección de «Iguala el diseño»: compara lo que se ve, no el código. Así vale más de una solución.

export interface Medida {
  /** x, y, ancho y alto, en píxeles. */
  caja: number[];
  estilos: { texto: string; color?: number[] }[];
}

export interface Diferencia {
  elemento: string;
  /** 'x' | 'y' | 'ancho' | 'alto', el nombre de una propiedad, o 'falta' si el elemento no existe. */
  que: string;
  esperado?: string;
  tuyo?: string;
}

const LADOS = ['x', 'y', 'ancho', 'alto'];
const PIXELES = 1;
const TONO = 3;

const mismoColor = (a: number[], b: number[]) => (a[3] === 0 && b[3] === 0) || a.every((v, i) => Math.abs(v - b[i]) <= TONO);

/** `elementos` y `propiedades` son los mismos que se usaron para medir los dos marcos. */
export function igualar(modelo: (Medida | null)[], intento: (Medida | null)[], elementos: string[], propiedades: string[]): Diferencia[] {
  const r: Diferencia[] = [];
  elementos.forEach((elemento, i) => {
    const m = modelo[i];
    const t = intento[i];
    if (!m) throw new Error(`El modelo no tiene «${elemento}»`);
    if (!t) return void r.push({ elemento, que: 'falta' });
    LADOS.forEach((que, k) => {
      if (Math.abs(m.caja[k] - t.caja[k]) > PIXELES) r.push({ elemento, que, esperado: `${Math.round(m.caja[k])}px`, tuyo: `${Math.round(t.caja[k])}px` });
    });
    propiedades.forEach((que, k) => {
      const a = m.estilos[k];
      const b = t.estilos[k];
      const igual = a.color && b.color ? mismoColor(a.color, b.color) : a.texto === b.texto;
      if (!igual) r.push({ elemento, que, esperado: a.texto, tuyo: b.texto });
    });
  });
  return r;
}
