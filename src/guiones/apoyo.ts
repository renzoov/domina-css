// Buscador y filtro que comparten el atlas y el glosario. Busca en data-t; el filtro mira data-l del grupo o de la pieza.
import { todos, uno } from './comun';
export const liso = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function filtrar() {
  const piezas = todos('article[data-t]').map((e) => ({ e, t: liso(e.dataset.t!), l: e.dataset.l ?? e.closest<HTMLElement>('[data-g]')!.dataset.l }));
  const grupos = todos('[data-g]'), busca = uno<HTMLInputElement>('[data-busca]'), bs = todos<HTMLButtonElement>('.filtra [data-f]'), nada = uno('[data-nada]');
  let ruta = '';
  const pinta = () => {
    const q = liso(busca.value.trim()).split(/\s+/).filter(Boolean);
    let n = 0;
    for (const p of piezas) { const si = (!ruta || p.l === ruta) && q.every((x) => p.t.includes(x)); p.e.hidden = !si; if (si) n++; }
    grupos.forEach((g) => { g.hidden = !g.querySelector('article:not([hidden])'); });
    nada.hidden = n > 0;
  };
  busca.oninput = pinta;
  bs.forEach((b) => { b.onclick = () => { ruta = b.dataset.f!; bs.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); pinta(); }; });
  // Un enlace a una pieza escondida por el filtro la vuelve a enseñar
  addEventListener('hashchange', () => { const e = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (e?.closest('[hidden]')) { busca.value = ''; bs[0].click(); e.scrollIntoView(); } });
}
