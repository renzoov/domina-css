// Las piezas de la sección 0: épocas, maquetas, mezcla de 1994, fechas de Baseline y autoevaluación.
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { features } from 'web-features';
import { NAVEGADORES, abrir } from './navegadores.mjs';
import { servir } from './servidor.mjs';
import { mezclar } from '../src/util/mezcla.ts';

const S = '/el-lenguaje/de-1994-a-hoy/';
let web;
before(async () => { web = await servir(); });
after(() => web.cerrar());

for (const nombre of NAVEGADORES) describe(nombre, { concurrency: 3 }, () => {
  let nav;
  before(async () => { nav = await abrir(nombre); });
  after(() => nav.close());
  const ir = async (r) => { const p = await nav.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); await p.goto(web.base + S + r); return p; };

  test('las pestañas cambian el dibujo sin mover la página', async () => {
    const e = await ir('la-web-sin-estilos'), visibles = () => e.$$eval('[data-pestanas] .mu-h', (hs) => hs.map((h) => getComputedStyle(h).visibility === 'visible').flatMap((v, i) => (v ? [i] : [])));
    for (const i of [0, 2, 4]) { await e.locator('[data-pestanas] .seg button').nth(i).click(); assert.deepEqual(await visibles(), [i], 'solo se ve una época'); }
    await e.close();
    const p = await ir('tablas-floats-flexbox-y-grid'), c = p.locator('[data-pestanas]'), alto = (await c.boundingBox()).height;
    const cols = () => c.locator('.vista-p.on .mu-h').evaluate((h) => ['.menu', '.contenido'].map((q) => h.shadowRoot.querySelector(q)?.getBoundingClientRect()).map((r) => r && { x: Math.round(r.x), y: Math.round(r.y), h: Math.round(r.height), w: Math.round(r.width) }));
    for (const [i, iguales] of [[1, false], [2, true], [3, true]]) {
      await c.locator('.seg button').nth(i).click();
      const [m, t] = await cols();
      assert.ok(t.x >= m.x + m.w - 1 && t.y === m.y, 'el contenido va al lado del menú');
      assert.equal(m.h === t.h, iguales, `columnas iguales: ${iguales}`);
      assert.equal((await c.boundingBox()).height, alto);
    }
    await p.close();
  });

  test('el agua de los botones se mueve, y se detiene con «reducir movimiento»', async () => {
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const p = await nav.newPage({ reducedMotion });
      await p.goto(`${web.base}/404`);
      const x = () => p.$$eval('.top svg', (es) => es.map((e) => e.getBoundingClientRect().x));
      const antes = await x();
      await p.waitForTimeout(400);
      (await x()).forEach((v, i) => assert.equal(v !== antes[i], reducedMotion !== 'reduce'));
      await p.close();
    }
  });

  test('si la animación no se descarga, lo dice', async () => {
    const p = await nav.newPage(), errores = [];
    p.on('pageerror', (e) => errores.push(String(e)));
    await p.route('**/gsap*.js', (r) => r.abort());
    await p.goto(`${web.base}/maquetacion-y-movimiento/flexbox/flex-grow`);
    await p.locator('.mandos').first().scrollIntoViewIfNeeded();
    await p.locator('[data-texto]').filter({ hasText: 'No se pudo cargar' }).first().waitFor();
    assert.deepEqual(errores, []);
    await p.close();
  });

  test('cada ruta tiene su página, con sus secciones y por dónde empezar', async () => {
    const c = await nav.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }), p = await c.newPage();
    await p.goto(web.base);
    for (const [i, [ruta, secciones, inicio]] of [['el-lenguaje', 8, S + 'la-web-sin-estilos'], ['maquetacion-y-movimiento', 10, '/maquetacion-y-movimiento/flujo-y-posicion/el-flujo-normal'], ['css-en-el-dia-a-dia', 8, null]].entries()) {
      await p.locator('.top a').nth(i).click(); await p.waitForURL(`**/${ruta}`);
      assert.equal(await p.locator('.top [aria-current=page]').count(), 1);
      assert.equal(await p.locator('.ru-t').count(), secciones, ruta);
      if (inicio) assert.equal(await p.locator('[data-inicia]').getAttribute('href'), inicio); else assert.equal(await p.locator('[data-inicia]').count(), 0);
    }
    // Con una lección leída, los botones siguen por la siguiente
    await p.evaluate(() => localStorage.setItem('domina-css', JSON.stringify({ v: 1, leidas: { 'de-1994-a-hoy/la-web-sin-estilos': '2026-12-23' }, ej: {} })));
    await p.goto(web.base + '/el-lenguaje');
    for (const b of ['[data-inicia]', '#de-1994-a-hoy [data-entra]']) { assert.match(await p.locator(b).textContent(), /^Seguir/); assert.ok((await p.locator(b).evaluate((e) => e.href)).endsWith('la-propuesta-de-hakon-wium-lie')); }
    await p.locator('[data-inicia]').click(); await p.waitForURL('**/la-propuesta-de-hakon-wium-lie');
    await c.close();
  });

  test('los peces cruzan el fondo por detrás del texto, y al pasar de página siguen donde iban', async () => {
    const c = await nav.newContext({ viewport: { width: 1440, height: 900 } }), p = await c.newPage();
    const donde = () => p.evaluate(() => [...document.querySelectorAll('.peces i')].map((e) => e.getBoundingClientRect().x));
    await p.goto(web.base + S + 'la-web-sin-estilos');
    const a = await donde(); await p.waitForTimeout(800); const b = await donde();
    assert.equal(a.length, 5); assert.ok(b.filter((x, i) => Math.abs(x - a[i]) > 4).length >= 4, `${a} | ${b}`);
    const t = Date.now(); await p.goto(web.base + S + 'reto'); const d = await donde(), s = (Date.now() - t) / 1000;
    assert.ok(d.filter((x, i) => Math.abs(x - b[i]) < 60 + s * 60).length >= 4, `${b} | ${d}`);
    await p.goto(web.base); assert.equal((await donde()).length, 0);
    await c.close();
  });

  test('cambiar de página sin parpadeo, y sin cerrar Safari', async () => {
    // Con movimiento: así es como WebKit se cerraba al hacer la transición
    const c = await nav.newContext({ viewport: { width: 1440, height: 900 } }), p = await c.newPage();
    await p.addInitScript(() => { addEventListener('pagereveal', (e) => { window.transicion = !!e.viewTransition; }); });
    await p.goto(web.base + S + 'la-web-sin-estilos'); await p.waitForTimeout(500);
    for (const ruta of ['la-propuesta-de-hakon-wium-lie', 'la-guerra-de-los-navegadores']) {
      await p.locator(`.les a[href$="${ruta}"]`).click(); await p.waitForURL(`**/${ruta}`); await p.waitForTimeout(500);
      const r = await p.evaluate(() => ({ hay: window.transicion, safari: CSS.supports('hanging-punctuation', 'first') }));
      if (r.hay !== undefined) assert.equal(r.hay, !r.safari, ruta);
    }
    await c.close();
  });

  test('la letra no cambia mientras carga la página, ni al pasar a otra', async () => {
    const c = await nav.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }), p = await c.newPage();
    // Si una letra se descargara aparte, llegaría tarde y se vería el salto
    await p.route('**/*.woff2', async (r) => { await new Promise((ok) => { setTimeout(ok, 700); }); await r.continue().catch(() => {}); });
    await p.addInitScript(() => {
      window.anchos = new Set();
      // Solo cuenta lo que se ve: ya dibujado, y sin las letras `block` a medio cargar, que son invisibles
      const mira = () => { if (performance.getEntriesByName('first-contentful-paint').length) for (const q of ['h1', '.pre, .ba', '.logo b, .lat b']) { const e = document.querySelector(q); if (!e) continue; const fam = getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, ''); if ([...document.fonts].some((f) => f.family.replace(/["']/g, '') === fam && f.display === 'block' && f.status === 'loading')) continue; const r = document.createRange(); r.selectNodeContents(e); const w = r.getBoundingClientRect().width; if (w) window.anchos.add(`${q} ${Math.round(w)}`); } };
      setInterval(mira, 15);
    });
    await p.goto(web.base);
    for (const ruta of [null, 'la-web-sin-estilos', 'reto']) {
      if (ruta) await p.goto(web.base + S + ruta);
      await p.waitForTimeout(1200);
      const vistos = await p.evaluate(() => [...window.anchos]);
      assert.equal(new Set(vistos.map((v) => v.replace(/ \d+$/, ''))).size, vistos.length, `${ruta ?? 'portada'}: ${vistos}`);
    }
    await c.close();
  });

  test('la mezcla de 1994 hace la media', async () => {
    const p = await ir('la-propuesta-de-hakon-wium-lie');
    assert.deepEqual([mezclar(100).tam, mezclar(0).tam, mezclar(50).tam, mezclar(50).empate], [44, 24, 34, true]);
    await p.locator('[data-mezcla] input').fill('75');
    assert.equal(await p.locator('[data-mezcla] .mu-h').evaluate((h) => getComputedStyle(h.shadowRoot.querySelector('.t')).fontSize), `${mezclar(75).tam}px`);
    await p.close();
  });

  test('quien lee gana con !important', async () => {
    const p = await ir('bert-bos-y-por-que-se-llama-en-cascada'), t = () => p.locator('[data-prueba] .mu-h').evaluate((h) => getComputedStyle(h.shadowRoot.querySelector('.texto')).fontSize);
    assert.equal(await t(), '13px');
    await p.locator('[data-prueba] .seg button').nth(1).click();
    assert.equal(await t(), '28px');
    await p.close();
  });

  test('los dos anchos de los 90 son los que dice la lección', async () => {
    const p = await ir('la-guerra-de-los-navegadores');
    assert.deepEqual(await p.$$eval('.compara .mu-h', (hs) => hs.map((h) => h.shadowRoot.querySelector('.caja').getBoundingClientRect().width)), [150, 200]);
    await p.close();
  });

  test('las fechas de Baseline son las de web-features', async () => {
    const p = await ir('como-avanza-css-hoy'), r = p.locator('[data-llegada] input'), clase = (t) => p.locator('[data-llegada] li').filter({ hasText: new RegExp(`^${t}`) }).getAttribute('class');
    const pon = async (a, m) => r.fill(String((a - 2015) * 12 + m - 1));
    const [a, m] = features.grid.status.baseline_low_date.replace(/^\D+/, '').split('-').map(Number);
    await pon(a, m - 1); assert.doesNotMatch(await clase('Grid') ?? '', /nueva|amplia/);
    await pon(a, m); assert.match(await clase('Grid'), /nueva/);
    await pon(a + 3, m); assert.match(await clase('Grid'), /amplia/);
    await p.close();
  });

  test('la autoevaluación manda a repasar solo si fallas', async () => {
    const p = await ir('reto'), f = p.locator('[data-auto]').first(), ok = +(await f.getAttribute('data-auto'));
    await f.locator('button').nth(ok ? 0 : 1).click();
    assert.ok(await f.locator('a').isVisible());
    const g = p.locator('[data-auto]').nth(1);
    await g.locator('button').nth(+(await g.getAttribute('data-auto'))).click();
    assert.ok(!(await g.locator('a').isVisible()));
    await p.close();
  });
});
