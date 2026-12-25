// Avance del alumno, solo en este navegador. Aviso «domina:progreso» en document al cambiar.
interface Datos { v: 1; leidas: Record<string, string>; ej: Record<string, 1> }
const CLAVE = 'domina-css';
const vacio = (): Datos => ({ v: 1, leidas: {}, ej: {} });
export function datos(): Datos {
  try { const d = JSON.parse(localStorage.getItem(CLAVE) ?? ''); return { v: 1, leidas: { ...d?.leidas }, ej: { ...d?.ej } }; } catch { return vacio(); }
}
function guardar(d: Datos) { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch { /* navegación privada: el avance dura lo que la página */ } document.dispatchEvent(new Event('domina:progreso')); }
export function marcarLeida(id: string, si: boolean) { const d = datos(); if (si) d.leidas[id] = new Date().toISOString().slice(0, 10); else delete d.leidas[id]; guardar(d); }
export function desmarcarEjercicio(id: string) { const d = datos(); delete d.ej[id]; guardar(d); }
export function marcarEjercicio(id: string) { const d = datos(); d.ej[id] = 1; guardar(d); }
export const exportar = () => JSON.stringify({ web: 'domina-css', ...datos() }, null, 1);
/** Suma una copia al avance de este navegador, sin borrar nada. Dice si el texto era una copia válida. */
export function importar(texto: string): boolean {
  try {
    const n = JSON.parse(texto), esObj = (x: unknown) => !!x && typeof x === 'object' && !Array.isArray(x);
    if (n?.web !== 'domina-css' || !esObj(n.leidas) || !esObj(n.ej)) return false;
    const d = datos();
    for (const [id, f] of Object.entries(n.leidas)) if (typeof f === 'string' && /^\d{4}-\d\d-\d\d$/.test(f) && !(d.leidas[id] < f)) d.leidas[id] = f;
    for (const id of Object.keys(n.ej)) d.ej[id] = 1;
    guardar(d); return true;
  } catch { return false; }
}
/** Borra todo el avance de este navegador. */
export const borrar = () => { try { for (const k of Object.keys(localStorage)) if (k.startsWith(`${CLAVE}:proyecto:`)) localStorage.removeItem(k); } catch { /* sin almacenamiento */ } guardar(vacio()); };
/** El CSS que el alumno lleva escrito en un proyecto, un texto por paso. */
export function codigoDe(slug: string): (string | null)[] { try { const d = JSON.parse(localStorage.getItem(`${CLAVE}:proyecto:${slug}`) ?? '[]'); return Array.isArray(d) ? d.map((x) => (typeof x === 'string' ? x : null)) : []; } catch { return []; } }
export function guardarCodigo(slug: string, textos: (string | null)[]) { try { localStorage.setItem(`${CLAVE}:proyecto:${slug}`, JSON.stringify(textos)); } catch { /* navegación privada */ } }
