// El temario se lee de docs/temario.md, que es la única fuente. Una lección está publicada si existe su .mdx.
import fuente from '../../docs/temario.md?raw';
import { getCollection } from 'astro:content';
import { slug } from '../util/slug';

export interface Leccion { n: number; titulo: string; slug: string; url: string; id: string; publicada: boolean; reto?: boolean; /** Año en que llegó a todos los navegadores, o «en camino» */ novedad?: string }
export interface Seccion { n: number; titulo: string; slug: string; lecciones: Leccion[] }
export interface Linea { titulo: string; slug: string; secciones: Seccion[] }

const publicadas = new Set((await getCollection('lecciones')).map((e) => e.id));
export const lineas: Linea[] = [];
for (const l of fuente.split(/\r?\n/)) {
  let m;
  if ((m = l.match(/^## Línea \d+ · (.+)$/))) lineas.push({ titulo: m[1], slug: slug(m[1]), secciones: [] });
  else if (/^## /.test(l) && lineas.length) break;
  else if ((m = l.match(/^\*\*(\d+)\. (.+?)\*\* \(\d+ lecci/))) lineas.at(-1)!.secciones.push({ n: +m[1], titulo: m[2], slug: slug(m[2]), lecciones: [] });
  else if ((m = l.match(/^(\d+)\. (.+?)(?: (?:\[(\d{4})\]|\((en camino)\)))?$/)) && lineas.at(-1)?.secciones.length) {
    const li = lineas.at(-1)!;
    const s = li.secciones.at(-1)!;
    const corto = slug(m[2].split(': ')[0]);
    // Dos lecciones con el mismo inicio usan el título completo
    const sl = s.lecciones.some((x) => x.slug === corto) ? slug(m[2]) : corto;
    const id = `${s.slug}/${sl}`;
    s.lecciones.push({ n: +m[1], titulo: m[2], slug: sl, novedad: m[3] ?? m[4], id, url: `/${li.slug}/${id}`, publicada: publicadas.has(id) });
  }
}
// Cada sección cierra con un Reto. No cuenta como lección y aparece cuando está escrito.
for (const li of lineas) for (const s of li.secciones) {
  const id = `${s.slug}/reto`;
  if (publicadas.has(id)) s.lecciones.push({ n: s.lecciones.length + 1, titulo: `Reto: ${s.titulo}`, slug: 'reto', id, url: `/${li.slug}/${id}`, publicada: true, reto: true });
}
export const todas = lineas.flatMap((li, k) => li.secciones.flatMap((s) => s.lecciones.map((l) => ({ linea: k, seccion: s, leccion: l }))));
for (const id of publicadas) if (!todas.some((t) => t.leccion.id === id)) throw new Error(`La lección «${id}» no está en docs/temario.md`);
export const abiertas = todas.filter((t) => t.leccion.publicada);
export const cuenta = (l: Linea) => l.secciones.reduce((a, s) => a + s.lecciones.filter((x) => !x.reto).length, 0);
export const totales = { secciones: lineas.flatMap((l) => l.secciones).length, lecciones: todas.filter((t) => !t.leccion.reto).length };
if (totales.secciones !== 26 || totales.lecciones !== 210) throw new Error(`El temario se leyó mal: ${JSON.stringify(totales)}`);
