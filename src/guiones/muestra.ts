// Escribe debajo de cada muestra el ancho real de los elementos que se miden.
export function medir(h: HTMLElement) {
  const s = h.shadowRoot;
  if (!s || !h.dataset.mide || !h.clientWidth) return;
  let fila = h.nextElementSibling as HTMLElement | null;
  if (!fila?.classList.contains('mu-m')) { fila = Object.assign(document.createElement('div'), { className: 'mu-m' }); h.after(fila); }
  const base = h.getBoundingClientRect(), z = +h.style.zoom || 1;
  const cajas = [...s.querySelectorAll<HTMLElement>(h.dataset.mide)].map((e) => ({ r: e.getBoundingClientRect(), c: getComputedStyle(e).backgroundColor }));
  // Una debajo de otra: cada medida ocupa su propia línea
  const apiladas = cajas.length > 1 && cajas.every((c) => Math.abs(c.r.left - cajas[0].r.left) < 2);
  fila.style.height = `${26 * (apiladas ? cajas.length : 1)}px`;
  fila.replaceChildren(...cajas.map(({ r, c }, i) => {
    const e = document.createElement('span');
    e.textContent = `${Math.round(r.width / z)} px`;
    e.style.cssText = `left:${r.left - base.left}px;width:${r.width}px;top:${apiladas ? i * 26 : 0}px;--c:${c}`;
    return e;
  }));
}
// Un dibujo más ancho que su sitio se encoge entero, como el resultado del Cuadro
const cabe = new ResizeObserver((es) => requestAnimationFrame(() => es.forEach(({ target }) => {
  const h = target.firstElementChild as HTMLElement;
  h.style.zoom = String(Math.min(1, target.clientWidth / +h.dataset.ancho!));
  medir(h);
})));
document.querySelectorAll<HTMLElement>('.mu-h[data-ancho]').forEach((h) => cabe.observe(h.parentElement!));
// En el cuadro siguiente: cambiar alturas mientras se observa el tamaño provoca otra vuelta
const ro = new ResizeObserver((es) => requestAnimationFrame(() => es.forEach((e) => medir(e.target as HTMLElement))));
document.querySelectorAll<HTMLElement>('[data-mide]').forEach((h) => ro.observe(h));
