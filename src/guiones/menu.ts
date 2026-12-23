// Menú: cambio de línea, avance guardado, buscador y versión móvil.
import { datos } from './progreso';
const lat = document.querySelector<HTMLElement>('.lat')!, bs = [...document.querySelectorAll<HTMLButtonElement>('.top [data-k]')], menus = [...lat.querySelectorAll<HTMLElement>('[data-menu]')], abrir = lat.querySelector<HTMLButtonElement>('.abrir')!;
const muestra = (k: number) => { bs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === k))); menus.forEach((m, i) => { m.hidden = i !== k; }); };
const abre = (si: boolean) => { lat.classList.toggle('ab', si); abrir.setAttribute('aria-expanded', String(si)); };
document.querySelectorAll<HTMLElement>('[data-k]').forEach((b) => { if (b.closest('[data-ej]')) return; b.addEventListener('click', () => { busca.value = ''; filtra(); muestra(+b.dataset.k!); lat.scrollTop = 0; if (innerWidth <= 860) { abre(true); lat.scrollIntoView({ block: 'start' }); } }); });
abrir.onclick = () => abre(!lat.classList.contains('ab'));
const pinta = () => {
  const { leidas } = datos();
  menus.forEach((m) => { const L = [...m.querySelectorAll<HTMLElement>('[data-id]:not([data-reto])')]; let t = 0; m.querySelectorAll('details').forEach((d) => { const x = [...d.querySelectorAll<HTMLElement>('[data-id]')], h = x.filter((e) => { const si = e.dataset.id! in leidas; e.classList.toggle('hecha', si); return si && !e.dataset.reto; }).length; t += h; const c = d.querySelector('.co')!; if (c.hasAttribute('data-abierta')) c.textContent = `${h}/${x.filter((e) => !e.dataset.reto).length}`; }); m.querySelector('[data-leidas]')!.textContent = String(t); m.querySelector<HTMLElement>('.av i')!.style.width = (t / L.length) * 100 + '%'; });
};
document.addEventListener('domina:progreso', pinta); addEventListener('storage', pinta); pinta();
// Buscador: títulos de las tres líneas, sin distinguir tildes
const busca = lat.querySelector<HTMLInputElement>('.busca input')!, res = lat.querySelector<HTMLElement>('[data-res]')!, todo = lat.querySelector<HTMLElement>('[data-todo]')!, liso = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const filtra = () => {
  const q = liso(busca.value.trim()).split(/\s+/).filter(Boolean); res.hidden = !q.length; todo.hidden = !!q.length; if (!q.length) return;
  const hay = [...lat.querySelectorAll<HTMLElement>('[data-menu] [data-id]')].filter((e) => { const t = liso(e.textContent! + ' ' + e.closest('details')!.querySelector('.ti')!.textContent); return q.every((p) => t.includes(p)); });
  const ul = document.createElement('ul'); hay.slice(0, 30).forEach((e) => { const li = document.createElement('li'), c = e.cloneNode(true) as HTMLElement; c.removeAttribute('aria-current'); li.append(c); ul.append(li); }); const p = document.createElement('p'); p.className = 'ln'; p.textContent = hay.length ? `${hay.length} ${hay.length === 1 ? 'lección' : 'lecciones'}` : 'Ninguna lección tiene esas palabras.'; res.replaceChildren(p, ul);
};
busca.oninput = filtra;
addEventListener('keydown', (e) => { if (e.key === '/' && !e.ctrlKey && !e.metaKey && !(e.target as HTMLElement).closest('input,textarea,[contenteditable=true]')) { e.preventDefault(); if (innerWidth <= 860) abre(true); busca.focus(); } else if (e.key === 'Escape' && document.activeElement === busca) { busca.value = ''; filtra(); busca.blur(); } });
