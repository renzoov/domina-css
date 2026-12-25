// El atlas visual: las fichas de cada lección publicada. Si una lección no dibuja valores, va el dibujo de su resumen.
import { getCollection } from 'astro:content';
import { abiertas } from './temario';
import { leerFichas, type FichaLeida } from '../util/fichas';
const textos = new Map((await getCollection('lecciones')).map((e) => [e.id, e.body ?? '']));
export const atlas = abiertas.map((t) => {
  const todas = leerFichas(textos.get(t.leccion.id)!), valores = todas.filter((f) => !f.slot);
  return { ...t, ancla: ancla(t.leccion.id), fichas: valores.length ? valores : todas };
}).filter((t) => t.fichas.length);
export function ancla(id: string) { return id.replace('/', '--'); }
export const fichasDe = (id: string): FichaLeida[] => atlas.find((t) => t.leccion.id === id)?.fichas ?? [];
export const dibujos = atlas.reduce((a, t) => a + t.fichas.reduce((b, f) => b + f.valores.length, 0), 0);
