// Cuadro de código: escribe, mira el resultado, cambia el ancho y pregunta quién gana.
import { descartes } from '../motor/descartes';
import { Marco } from '../motor/marco';
import { alAcercarse, pintarCompetencia, pintarDescartes, todos, uno } from './comun';
import type { Editor } from './editor';

interface Datos { titulo: string; html: string; css: string; ver?: 'cajas' | 'ejes'; que: string[]; rayos?: object }

function cuadro(caja: HTMLElement) {
  const d = JSON.parse(caja.dataset.cuadro!) as Datos;
  const zona = uno('[data-marco]', caja), vista = zona.parentElement!, marco = new Marco(zona, `Resultado: ${d.titulo}`);
  const tabs = todos<HTMLButtonElement>('[data-tab]', caja), paneles = todos('[data-editor]', caja);
  const editores: { css?: Editor; html?: Editor } = {};
  let activa: 'css' | 'html' = 'css', vez = 0;
  const texto = (k: 'css' | 'html') => editores[k]?.texto() ?? d[k];

  const elemento = caja.querySelector<HTMLSelectElement>('[data-elemento]'), propiedad = caja.querySelector<HTMLSelectElement>('[data-propiedad]');
  const alDia = async (conHtml = false) => {
    const yo = ++vez;
    await marco.poner(conHtml ? { html: texto('html'), css: texto('css') } : { css: texto('css') });
    if (yo !== vez) return;
    if (elemento) {
      const r = await marco.explicar(elemento.value, propiedad!.value).catch(() => null);
      if (yo !== vez) return;
      pintarCompetencia(uno('[data-gana]', caja), r);
    }
    pintarDescartes(uno('[data-descartes]', caja), descartes(texto('css')));
  };
  elemento?.addEventListener('change', () => alDia());
  propiedad?.addEventListener('change', () => alDia());
  void alDia(true);

  import('./editor').then(({ crearEditor }) => {
    editores.css = crearEditor(paneles[0], d.css, 'css', 'CSS del ejemplo', () => alDia());
    editores.html = crearEditor(paneles[1], d.html, 'html', 'HTML del ejemplo', () => alDia(true));
    caja.dataset.listo = '1';
  }, () => { /* sin conexión se sigue viendo el código y su resultado */ });

  const abre = (k: 'css' | 'html') => { activa = k; tabs.forEach((t) => { const si = t.dataset.tab === k; t.setAttribute('aria-selected', String(si)); t.tabIndex = si ? 0 : -1; }); paneles.forEach((p) => { p.hidden = p.dataset.editor !== k; }); };
  tabs.forEach((t, i) => { t.onclick = () => abre(t.dataset.tab as 'css'); t.onkeydown = (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const o = tabs[1 - i]; abre(o.dataset.tab as 'css'); o.focus(); } }; });
  todos('[data-signo]', caja).forEach((b) => { b.onpointerdown = (e) => e.preventDefault(); b.onclick = () => editores[activa]?.mete(b.dataset.signo!); });
  uno('[data-reinicia]', caja).onclick = () => { editores.css?.poner(d.css); editores.html?.poner(d.html); void alDia(true); };
  caja.querySelector<HTMLButtonElement>('[data-repite]')?.addEventListener('click', () => void alDia(true));
  const copia = uno('[data-copia]', caja);
  copia.onclick = async () => { let bien = true; try { await navigator.clipboard.writeText(texto(activa)); } catch { bien = false; } copia.textContent = bien ? 'Copiado' : 'No se pudo'; setTimeout(() => { copia.textContent = 'Copiar'; }, 1600); };

  // El ancho es el real: si no cabe, el marco se encoge a escala
  const rango = uno<HTMLInputElement>('[data-ancho]', caja), anchos = todos<HTMLButtonElement>('[data-w]', caja);
  let ancho = 0;
  const mide = () => {
    const cabe = vista.clientWidth, w = ancho || cabe, escala = Math.min(1, cabe / w);
    zona.style.width = `${w}px`;
    zona.style.scale = String(escala);
    vista.style.height = `${zona.offsetHeight * escala}px`;
    if (!ancho) rango.value = String(cabe);
    rango.nextElementSibling!.textContent = `${Math.round(w)} px`;
  };
  const marca = () => anchos.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.w === (ancho ? String(ancho) : ''))));
  rango.oninput = () => { ancho = +rango.value; marca(); mide(); };
  anchos.forEach((b) => { b.onclick = () => { ancho = +b.dataset.w!; if (ancho) rango.value = b.dataset.w!; marca(); mide(); }; });
  new ResizeObserver(() => requestAnimationFrame(mide)).observe(vista);

  const ver = caja.querySelector<HTMLButtonElement>('[data-ver]');
  if (ver) ver.onclick = () => { const si = ver.getAttribute('aria-pressed') !== 'true'; ver.setAttribute('aria-pressed', String(si)); const l = caja.querySelector<HTMLElement>('[data-leyenda]'); if (l) l.hidden = !si; void marco.dibujar(si ? [{ modo: d.ver!, que: d.que }] : null); };
}
todos('[data-cuadro]').forEach((c) => alAcercarse(c, () => cuadro(c)));
