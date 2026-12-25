// Mesa de trabajo de un proyecto: el CSS se escribe por pasos y se compara con el modelo en varias vistas.
import type { Proyecto, Vista } from '../content.config';
import { descartes } from '../motor/descartes';
import { igualar, type Diferencia } from '../motor/igualar';
import { Marco } from '../motor/marco';
import { escapar, resaltarCss } from '../util/resaltar';
import { cssPara, htmlPara } from '../util/vistas';
import { alAcercarse, pintarDescartes, todos, uno } from './comun';
import type { Editor } from './editor';
import { codigoDe, datos, guardarCodigo, marcarEjercicio } from './progreso';

const caja = uno('[data-proyecto]'), slug = caja.dataset.proyecto!, titulo = caja.dataset.titulo!, d = JSON.parse(uno('[data-datos]', caja).textContent!) as Proyecto;
const N = d.pasos.length, paneles = todos('[data-paso]', caja), botones = todos<HTMLButtonElement>('.pr-pasos button', caja), idDe = (i: number) => `proyecto/${slug}#${d.pasos[i].id}`;
const hecho = d.pasos.map((_, i) => !!datos().ej[idDe(i)]), guardado = codigoDe(slug);
// Un paso ya superado sin su código (por ejemplo, tras traer una copia del avance) se rellena con la solución
const textos = d.pasos.map((p, i) => guardado[i] ?? (hecho[i] ? p.solucion : p.inicio));
const editores: (Editor | undefined)[] = [], fallos = d.pasos.map(() => 0);
let n = 0, vista = '', vez = 0, reloj = 0;
const tope = () => { const k = hecho.indexOf(false); return k < 0 ? N - 1 : k; };
/** La hoja entera hasta el paso k. En una web que se arregla, lo que falta sigue con su código viejo. */
const hoja = (t: string[], k: number) => [d.base, ...t.slice(0, k + 1), ...(d.entera ? d.pasos.slice(k + 1).map((p) => p.inicio) : [])].filter((x) => x.trim()).join('\n\n');
const soluciones = d.pasos.map((p) => p.solucion);

// Lo que se ve: el modelo y el tuyo, uno encima del otro
const zona = uno('[data-marcos]', caja), ventana = zona.parentElement!, suyo = new Marco(uno('[data-modelo]', caja), 'Cómo debe verse'), mio = new Marco(uno('[data-mio]', caja), 'Tu versión');
const mide = () => { const v = d.vistas[vista], escala = Math.min(1, ventana.clientWidth / v.ancho); zona.style.cssText = `width:${v.ancho}px;height:${v.alto}px;scale:${escala};margin-left:${Math.max(0, (ventana.clientWidth - v.ancho) / 2)}px`; ventana.style.height = `${v.alto * escala}px`; ventana.dataset.medido = ''; };
new ResizeObserver(() => requestAnimationFrame(mide)).observe(ventana);
const pinta = (conHtml = false) => {
  const v = d.vistas[vista], html = conHtml ? htmlPara(d.html, v) : undefined;
  void mio.poner({ html, css: cssPara(hoja(textos, n), v, false) }).catch(() => {});
  if (conHtml) void suyo.poner({ html, css: cssPara(hoja(soluciones, n), v, false) }).catch(() => {});
};
const mira = (id: string) => { vista = id; todos<HTMLButtonElement>('[data-vista]', caja).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vista === id))); mide(); pinta(true); };
todos('[data-vista]', caja).forEach((b) => { b.onclick = () => mira(b.dataset.vista!); });
const rango = uno<HTMLInputElement>('[data-corte]', caja), corte = () => ventana.style.setProperty('--corte', `${rango.value}%`);
rango.oninput = corte; corte();
todos<HTMLButtonElement>('[data-modo]', caja).forEach((b, _, bs) => { b.onclick = () => { ventana.dataset.ver = b.dataset.modo; bs.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); rango.parentElement!.hidden = b.dataset.modo !== 'comparar'; }; });

// Se mide aparte, en dos marcos que no se ven, para no mover lo que miras
let medidores: [Marco, Marco] | undefined;
const compara = async (tuyos: string[], k: number): Promise<{ v: Vista; id: string; difs: Diferencia[] } | null> => {
  const p = d.pasos[k], pareja = (medidores ??= [new Marco(uno('[data-medir]', caja), 'Medida del modelo'), new Marco(uno('[data-medir]', caja), 'Medida de tu versión')]);
  for (const id of p.vistas) {
    const v = d.vistas[id], html = htmlPara(d.html, v);
    const [a, b] = await Promise.all(pareja.map(async (m, i) => { m.iframe.style.cssText = `width:${v.ancho}px;height:${v.alto}px`; await m.poner({ html, css: cssPara(hoja(i ? tuyos : soluciones, k), v, true) }); return m.medir(p.elementos, p.propiedades, { ancho: v.ancho, alto: v.alto }); }));
    const difs = igualar(a, b, p.elementos, p.propiedades);
    if (difs.length) return { v, id, difs };
  }
  return null;
};
const NOMBRE: Record<string, string> = { x: 'su posición horizontal', y: 'su posición vertical', ancho: 'su ancho', alto: 'su alto' };
const corto = (t: string) => escapar(t.length > 90 ? `${t.slice(0, 88)}…` : t);
const di = (f: Diferencia) => f.que === 'falta' ? `Falta <code>${escapar(f.elemento)}</code>.` : `<code>${escapar(f.elemento)}</code>: ${NOMBRE[f.que] ?? `<code>${f.que}</code>`} es <b>${corto(f.tuyo!) || 'nada'}</b> y debería ser <b>${corto(f.esperado!) || 'nada'}</b>.`;
const limpia = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '');

const dice = (i: number, si: boolean, t: string) => { const e = uno('.pr-n', paneles[i]); e.className = si ? 'pr-n' : 'pr-n no'; e.innerHTML = `<b>${si ? 'Correcto.' : 'Todavía no.'}</b> <span>${t}</span>`; };
// Cambiar el texto de un botón mientras se pulsa puede perder el clic: solo se toca si es otro
const rotula = (b: HTMLElement, t: string) => { if (b.textContent !== t) b.textContent = t; };
const barra = () => {
  botones.forEach((b, i) => { b.setAttribute('aria-selected', String(i === n)); b.tabIndex = i === n ? 0 : -1; b.classList.toggle('ok', hecho[i]); rotula(b, hecho[i] ? '✓' : String(i + 1)); b.disabled = i > tope(); });
  uno('[data-cuenta]', caja).textContent = `${hecho.filter(Boolean).length} de ${N}`;
  uno('[data-fin]').hidden = !hecho.every(Boolean);
  todos<HTMLButtonElement>('[data-sigue]', caja).forEach((b, i) => { b.disabled = !hecho[i]; rotula(b, !hecho[i] ? 'Acierta para continuar' : i < N - 1 ? 'Siguiente paso' : 'Ver mi proyecto terminado'); });
  uno('[data-hoja]', caja).innerHTML = resaltarCss(hoja(textos, n));
};
const alDia = (i: number) => {
  textos[i] = editores[i]!.texto(); pinta(); pintarDescartes(uno('[data-descartes]', paneles[i]), descartes(textos[i]));
  clearTimeout(reloj); reloj = window.setTimeout(() => { guardarCodigo(slug, textos.map((t, k) => (t === d.pasos[k].inicio ? null : t))); barra(); }, 250);
};
const comprueba = async (i: number) => {
  const p = d.pasos[i], yo = ++vez, boton = uno<HTMLButtonElement>('[data-comprobar]', paneles[i]);
  boton.disabled = true;
  try {
    const r = await compara(textos, i);
    if (yo !== vez) return;
    if (r) {
      const ver = uno<HTMLButtonElement>('[data-solucion]', paneles[i]);
      if (++fallos[i] >= 2) ver.hidden = false;
      // ¿Fallaría también con la solución de este paso? Entonces lo que cambió está en otro anterior
      const antes = i > 0 && !!(await compara(textos.map((t, k) => (k === i ? p.solucion : t)), i));
      if (yo !== vez) return;
      if (antes) { ver.dataset.todo = '1'; ver.textContent = 'Ver una solución de todos los pasos'; ver.hidden = false; }
      if (vista !== r.id) mira(r.id);
      return dice(i, false, `${p.vistas.length > 1 || r.v.simula.length ? `En la vista <b>${escapar(r.v.nombre)}</b>: ` : ''}${r.difs.slice(0, 2).map(di).join(' ')}${r.difs.length > 2 ? ` Y ${r.difs.length - 2} diferencias más.` : ''}${antes ? ' Algo cambió en un paso anterior: revísalo también.' : ''}`);
    }
    const codigo = limpia(textos[i]), falta = p.pide.find((x) => !new RegExp(x.patron, 'i').test(codigo)) ?? p.prohibe.find((x) => new RegExp(x.patron, 'i').test(codigo));
    if (falta) { if (++fallos[i] >= 2) uno('[data-solucion]', paneles[i]).hidden = false; return dice(i, false, `Se ve igual, pero falta algo. ${falta.mensaje}`); }
    hecho[i] = true; marcarEjercicio(idDe(i)); dice(i, true, p.bien); barra();
  } catch { if (yo === vez) dice(i, false, 'La página del proyecto no respondió. Prueba otra vez.'); } finally { boton.disabled = false; }
};
const prepara = (i: number) => {
  if (paneles[i].dataset.listo) return;
  paneles[i].dataset.listo = 'abriendo';
  if (hecho[i]) dice(i, true, d.pasos[i].bien);
  // El editor pesa: en el teléfono queda más abajo y no hace falta para empezar a leer
  alAcercarse(uno('[data-editor]', paneles[i]), () => void import('./editor').then(({ crearEditor }) => {
    const ed = editores[i] = crearEditor(uno('[data-editor]', paneles[i]), textos[i], 'css', `Tu CSS del paso ${i + 1}`, () => alDia(i));
    todos('[data-signo]', paneles[i]).forEach((b) => { b.onpointerdown = (e) => e.preventDefault(); b.onclick = () => ed.mete(b.dataset.signo!); });
    uno('[data-comprobar]', paneles[i]).onclick = () => void comprueba(i);
    uno('[data-reinicia]', paneles[i]).onclick = () => ed.poner(d.pasos[i].inicio);
    const ver = uno('[data-solucion]', paneles[i]);
    ver.onclick = () => { if (ver.dataset.todo) for (let k = 0; k < i; k++) { textos[k] = soluciones[k]; editores[k]?.poner(soluciones[k]); } ed.poner(soluciones[i]); alDia(i); };
    paneles[i].dataset.listo = '1';
  }, () => { delete paneles[i].dataset.listo; dice(i, false, 'No se pudo abrir el editor. Revisa tu conexión y recarga la página.'); }));
};
const ve = (i: number) => {
  n = i; paneles.forEach((p, k) => { p.hidden = k !== i; }); prepara(i); barra();
  const propias = d.pasos[i].vistas, estrecha = innerWidth < 620 && propias.find((v) => d.vistas[v].ancho < 500);
  todos('[data-vista]', caja).forEach((b) => b.classList.toggle('pide', propias.includes(b.dataset.vista!)));
  mira(estrecha || propias[0]);
};
botones.forEach((b, i) => { b.onclick = () => ve(i); b.onkeydown = (e) => { const k = i + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0); if (k !== i && botones[k] && !botones[k].disabled) { ve(k); botones[k].focus(); } }; });
todos('[data-sigue]', caja).forEach((b, i) => { b.onclick = () => { if (i < N - 1) { ve(i + 1); botones[i + 1].focus({ preventScroll: true }); uno('.pj-p', caja).scrollIntoView({ block: 'start' }); } else uno('[data-fin]').scrollIntoView({ block: 'center' }); }; });

// La descarga es una página suelta: lleva el CSS dentro y las imágenes incrustadas
todos<HTMLButtonElement>('[data-descarga]').forEach((b) => { b.onclick = async () => {
  const texto = b.textContent; b.disabled = true;
  try {
    let html = d.html;
    for (const src of new Set([...html.matchAll(/src="(\/proyectos\/[^"]+)"/g)].map((m) => m[1]))) { const r = await fetch(src); if (!r.ok) throw 0; html = html.replaceAll(`"${src}"`, `"data:image/svg+xml,${encodeURIComponent(await r.text()).replace(/'/g, '%27')}"`); }
    const pagina = `<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${escapar(titulo)}</title>\n<style>\n${hoja(textos, hecho.every(Boolean) ? N - 1 : n)}\n</style>\n</head>\n<body>\n${html}\n</body>\n</html>\n`;
    const url = URL.createObjectURL(new Blob([pagina], { type: 'text/html' })), a = Object.assign(document.createElement('a'), { href: url, download: `${slug}.html` });
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch { b.textContent = 'No se pudo descargar'; setTimeout(() => { b.textContent = texto; }, 2500); } finally { b.disabled = false; }
}; });
ve(tope());
