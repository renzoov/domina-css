// Ayudas que comparten las piezas de la lección.
import type { Descarte } from '../motor/descartes';
import type { Explicacion } from '../motor/marco';
import { escapar } from '../util/resaltar';

export const todos = <T extends HTMLElement>(s: string, d: ParentNode = document) => [...d.querySelectorAll<T>(s)];
export const uno = <T extends HTMLElement>(s: string, d: ParentNode = document) => d.querySelector<T>(s)!;

/** Avisa una sola vez, cuando el elemento está a punto de verse. */
export function alAcercarse(el: Element, f: () => void, margen = '500px') {
  const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: margen });
  o.observe(el);
}

/** Lo que el navegador descartó sin avisar. */
export function pintarDescartes(caja: HTMLElement, lista: Descarte[]) {
  caja.hidden = !lista.length;
  caja.innerHTML = lista.length ? `<b>El navegador descartó esto sin avisar</b><ul>${lista.slice(0, 4).map((d) => `<li><span>Línea ${d.linea}</span> <code>${escapar(d.texto)}</code>: ${d.porque}.</li>`).join('')}</ul>` : '';
}

export const MOTIVO: Record<string, string> = {
  importancia: 'la ganadora lleva !important', 'en-linea': 'el atributo style va antes que las hojas de estilo', capa: 'la capa se decide antes que la especificidad',
  especificidad: 'su selector es menos específico', cercania: 'la otra raíz de @scope está más cerca', orden: 'empatan, y gana la que va después', 'revert-layer': 'revert-layer descartó su capa',
};
/** Reglas que compiten por una propiedad, con la ganadora arriba y el motivo de cada derrota. */
export function pintarCompetencia(caja: HTMLElement, r: Explicacion | null) {
  if (!r) { caja.innerHTML = '<p>Ningún elemento coincide con ese selector.</p>'; return; }
  const de = { autor: 'Lo decide una de tus reglas', navegador: 'Viene de los estilos del navegador', inicial: 'Nadie lo cambió: es su valor inicial', heredado: `Lo hereda de <code>&lt;${r.heredadoDe?.etiqueta}&gt;</code>` }[r.origen];
  const orden = [...r.candidatas].sort((a, b) => +b.gana - +a.gana);
  caja.innerHTML = `<p>${de}: <code>${escapar(r.valorFinal)}</code></p>${orden.length ? `<ol>${orden.map((c) => `<li class="${c.gana ? 'gana' : ''}"><code>${escapar(c.selector)} { ${escapar(c.propiedad)}: ${escapar(c.valor)}${c.importante ? ' !important' : ''} }</code><span>${c.gana ? 'Gana' : `Pierde: ${MOTIVO[c.pierdePor!]}`}${c.capa ? ` · capa ${escapar(c.capa)}` : ''} · especificidad ${c.especificidad.join('-')}</span></li>`).join('')}</ol>` : ''}${r.avisos.map((a) => `<p>Esta herramienta todavía no explica ${escapar(a)}.</p>`).join('')}`;
}
