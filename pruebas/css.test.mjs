// Todo el CSS que enseñan las lecciones: que el navegador lo entienda y que cada control cambie el dibujo.
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { stripTypeScriptTypes } from 'node:module';
import { NAVEGADORES, abrir, leer } from './navegadores.mjs';
import { RUTAS, servir } from './servidor.mjs';

const LECCIONES = RUTAS.filter((r) => r.split('/').length === 4 && r.includes(process.env.SECCION ?? ''));
/** Fallos a propósito y novedades que aún no entienden todos: la lección lo avisa. */
const APOSTA = [[/formas-de-esquina$/, /corner-shape/], [/altura-automatica$/, /interpolate-size/], [/animar-con-el-scroll$|animaciones\/reto/, /animation-(timeline|range)|scroll\(|view\(/], [/barras-de-desplazamiento/, /scrollbar-color/], [/carruseles/, /scroll-(marker|button)/], [/el-select-personalizable$/, /base-select|picker|checkmark/], [/formularios$/, /field-sizing/], [/herramientas\/(reto|sass-hoy|stylelint)/, /\$oro|@include|pading|ffd70|16xp|backgroud|bakground|12345/], [/refactorizar-css-antiguo$/, /-ms-transform/], [/organizar-el-css\/(if|function)$/, /if\(|--doble\(|@function|result/], [/desplazamiento-suave|barras-de/, /overscroll-behavior/], [/auto-fit-y-auto-fill$/, /auto-fit, 1fr/], [/definir-columnas-y-filas$/, /1fr, 1fr/], [/mamposteria$/, /grid-lanes/], [/variables\/reto/, /0\.5em\+4px/], [/anatomia-de-una-regla/, /punto y coma/], [/por-que-css-no-da-errores|antes-de-empezar\/reto/, /./], [/quien-gana$/, /backgroud/], [/\/random$/, /random/], [/text-wrap|tipografia\/reto/, /pretty/], [/capital/, /initial-letter/]];
/** Comparaciones que se ven iguales a propósito. */
const IGUALES = /quien-gana$|nombres-hex|inherit-initial/;
let web;
before(async () => { web = await servir(); });
after(() => web.cerrar());

/** Reparte la lista entre varias páginas del navegador. */
const enPaginas = async (nav, n, hace) => {
  const cola = [...LECCIONES], fallos = [];
  await Promise.all(Array.from({ length: n }, async () => {
    const p = await nav.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    for (let r; (r = cola.shift());) { await p.goto(web.base + r); await hace(p, r, (t) => fallos.push(`${r.split('/').slice(2).join('/')}: ${t}`)); }
    await p.close();
  }));
  return fallos;
};

for (const nombre of NAVEGADORES) describe(nombre, () => {
  let nav;
  before(async () => { nav = await abrir(nombre); });
  after(() => nav.close());

  test('el navegador entiende todo el CSS de las lecciones', async () => {
    const codigo = stripTypeScriptTypes(leer('descartes.ts')).replace(/export /g, '');
    const fallos = await enPaginas(nav, 2, async (p, ruta, falla) => {
      await p.addScriptTag({ content: codigo });
      const malos = await p.evaluate(() => {
        const css = [...document.querySelectorAll('.mu-h')].map((h) => h.shadowRoot.querySelector('#r').textContent);
        for (const e of document.querySelectorAll('[data-prueba]')) {
          const d = JSON.parse(e.dataset.prueba), r = e.querySelector('input');
          for (const v of r ? [r.min + d.unidad, r.max + d.unidad] : [...e.querySelectorAll('[data-v]')].map((b) => b.dataset.v)) css.push(d.base + d.css.replaceAll('{{v}}', v));
        }
        for (const e of document.querySelectorAll('[data-cuadro]')) css.push(JSON.parse(e.dataset.cuadro).css);
        for (const e of document.querySelectorAll('[data-ej]')) { const d = JSON.parse(e.dataset.datos); for (const k of ['css', 'base', 'inicio', 'solucion']) if (d[k] && !(k === 'solucion' && e.dataset.tipo === 'caza')) css.push(d[k]); }
        return [...new Set(css.flatMap((c) => descartes(c.replace(/:host(\([^)]*\))?/g, 'html')).map((x) => `${x.texto} (${x.porque})`)))];
      });
      for (const m of malos) if (!APOSTA.some(([r, t]) => r.test(ruta) && t.test(m))) falla(m);
    });
    assert.deepEqual(fallos, []);
  });

  if (nombre === 'chromium') test('cada control cambia el dibujo', async () => {
    const fallos = await enPaginas(nav, 3, async (p, ruta, falla) => {
      // Lo que se mueve acaba igual con casi todos los valores: ahí se comparan los estilos del movimiento
      const foto = async (l, mueve) => createHash('md5').update(mueve ? await l.evaluate((h) => { h.dataset.va = ''; return JSON.stringify([...h.shadowRoot.querySelectorAll('*:not(style)')].map((x) => { const s = getComputedStyle(x); return Object.values(s).filter((k) => /^(animation|transition|offset|transform)/.test(k)).map((k) => s.getPropertyValue(k)); })) + [...h.shadowRoot.querySelector('#r').sheet.cssRules].filter((r) => r.type === 7).map((r) => r.cssText); }) : await l.screenshot({ animations: 'disabled' })).digest('hex');
      for (const e of await p.locator('[data-prueba]').all()) {
        const que = await e.locator('.pu-t').first().innerText(), m = e.locator('.mu-h'), mueve = await e.getAttribute('data-repite') !== null, vistas = [await foto(m, mueve)], r = e.locator('.pu-c input[type=range]');
        if (await r.count()) { for (const k of ['min', 'max']) { await r.fill(await r.getAttribute(k)); vistas.push(await foto(m, mueve)); } if (new Set(vistas).size < 2) falla(`el deslizador «${que}» no cambia nada`); continue; }
        const bs = await e.locator('[data-v]').all(), fotos = [];
        for (const b of bs) { await b.click(); fotos.push(await foto(m, mueve)); }
        if (new Set(fotos).size < 2) falla(`«${que}» no cambia nada`);
      }
      for (const [q, que] of [['.compara', 'Compara'], ['.predice', 'Predice'], ['.imagenes', 'opciones con imagen'], ['.ficha', 'Ficha']]) for (const e of await p.locator(q).all()) {
        if (!(await e.isVisible()) || (q !== '.predice' && q !== '.imagenes' && IGUALES.test(ruta))) continue;
        const fotos = await Promise.all((await e.locator('.mu-h').all()).map(async (m) => m.evaluate((h) => { const f = [...h.shadowRoot.querySelectorAll('*:not(style)')].map((x) => { const r = x.getBoundingClientRect(), b = h.getBoundingClientRect(), s = getComputedStyle(x), a = ['::before', '::after', '::marker', '::first-letter', '::first-line', '::selection'].map((k) => { const t = getComputedStyle(x, k); return [t.content, t.color, t.fontSize, t.backgroundColor].join(); }); return [r.x - b.x, r.y - b.y, r.width, r.height, ...a, ...[...s].map((k) => s.getPropertyValue(k))].join(); }); return h.shadowRoot.host.textContent + h.shadowRoot.innerHTML.replace(/<style[\s\S]*?<\/style>/g, '') + f.join('|'); })));
        if (q === '.compara' ? fotos.length > 1 && fotos[0] === fotos[1] : new Set(fotos).size < fotos.length) falla(`${que}: hay dos dibujos iguales`);
      }
      const cortadas = await p.$$eval('.mu-h', (hs) => hs.flatMap((h) => { const r = h.getBoundingClientRect(); if (!r.width) return []; return [...h.shadowRoot.querySelectorAll('*:not(style)')].filter((e) => { const c = e.getBoundingClientRect(); return c.width && c.right > r.right + 2 && c.left < r.right; }).slice(0, 1).map((e) => `${h.getAttribute('aria-label') ?? 'sin descripción'} [${e.className || e.localName}]`); }));
      for (const c of cortadas) console.log('se corta:', ruta.split('/').slice(2).join('/'), c);
    });
    assert.deepEqual(fallos, []);
  });
});
