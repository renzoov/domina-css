// Le pregunta a este navegador si entiende una novedad. pruebas/apoyo.test.mjs compara la respuesta con los datos de Baseline.
export function entiende(si: string): boolean {
  if (si.startsWith('selector(')) return CSS.supports(si);
  const [clave, ...resto] = si.split(':'), valor = resto.join(':').trim();
  if (clave === 'api') return valor in window;
  if (clave === 'doc') return valor in document;
  if (clave === 'html') return valor in HTMLElement.prototype;
  if (clave === 'estilo') return consultasDeEstilo();
  return CSS.supports(clave.trim(), valor);
}

/** Las consultas de estilo no se pueden preguntar: se prueba una y se mira si se cumplió. */
function consultasDeEstilo(): boolean {
  const caja = document.createElement('div');
  caja.style.position = 'absolute';
  caja.style.setProperty('--prueba', 'si');
  const sombra = caja.attachShadow({ mode: 'open' });
  sombra.innerHTML = '<style>:host{--prueba:si}@container style(--prueba: si){i{--va:1}}</style><i></i>';
  document.body.append(caja);
  const va = getComputedStyle(sombra.querySelector('i')!).getPropertyValue('--va').trim() === '1';
  caja.remove();
  return va;
}
