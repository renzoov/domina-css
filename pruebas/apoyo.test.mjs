// Atlas, glosario, novedades y Mi progreso.
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { features } from 'web-features';
import { NAVEGADORES, abrir } from './navegadores.mjs';
import { servir } from './servidor.mjs';
let web;
before(async () => { web = await servir(); });
after(() => web.cerrar());
const visibles = (p) => p.locator('article:visible').count();
const DATOS = { chromium: 'chrome', firefox: 'firefox', webkit: 'safari' };
// Lo principal funciona antes de la fecha oficial: a las anclas solo les faltaba un valor de position-visibility.
// Y el WebKit de Playwright para Windows no pinta las barras de desplazamiento como Safari.
const APARTE = { chromium: ['anchor-positioning'], firefox: ['anchor-positioning'], webkit: ['scrollbar-color'] };
// El WebKit de Playwright lleva ya lo de las versiones menores que vienen: solo se compara la mayor
const version = (nav, nombre) => (nombre === 'webkit' ? `${parseInt(nav.version())}.99` : nav.version());
const antes = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); return x[0] - y[0] || (x[1] ?? 0) - (y[1] ?? 0); };

for (const nombre of NAVEGADORES) describe(nombre, { concurrency: 2 }, () => {
  let nav;
  before(async () => { nav = await abrir(nombre); });
  after(() => nav.close());
  const pagina = async (ruta, datos) => {
    const c = await nav.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }), p = await c.newPage(), errores = [];
    // WebKit avisa si al hacer clic se corta la precarga de esa misma página. No es un fallo: la página llega
    p.on('pageerror', (e) => { if (!(nombre === 'webkit' && /^(Error: )?Fetch API cannot load .* due to access control checks\.$/.test(String(e)))) errores.push(String(e)); });
    if (datos) await p.addInitScript((d) => { if (!localStorage.getItem('domina-css')) localStorage.setItem('domina-css', d); }, JSON.stringify(datos));
    await p.goto(web.base + ruta);
    return { p, fin: async () => { assert.deepEqual(errores, []); await c.close(); } };
  };

  test('el atlas busca, filtra y abre un dibujo escondido', async () => {
    const { p, fin } = await pagina('/atlas'), todos = await p.locator('article').count();
    assert.ok(todos > 180, `${todos}`);
    await p.locator('[data-busca]').fill('clip-path');
    assert.ok(await p.locator('#efectos-visuales--recortar').isVisible());
    const n = await visibles(p); assert.ok(n > 0 && n < 20, `${n}`);
    await p.locator('[data-busca]').fill('zzzz'); assert.ok(await p.locator('[data-nada]').isVisible()); assert.equal(await p.locator('[data-g]:visible').count(), 0);
    await p.locator('[data-busca]').fill('');
    await p.locator('.filtra [data-f="1"]').click(); assert.ok(!(await p.locator('#seccion-1').isVisible())); assert.ok(await p.locator('#seccion-9').isVisible());
    await p.evaluate(() => { location.hash = 'color-y-fondos--oklch'; });
    await p.locator('#color-y-fondos--oklch').waitFor({ state: 'visible' });
    await fin();
  });

  test('Proyectos: se llega desde arriba, no lleva menú y se vuelve al inicio con el logo y el botón', async () => {
    const { p, fin } = await pagina('/atlas');
    for (const sel of ['.cab .marca', '.cab .a-py']) {
      await p.goto(web.base + '/atlas'); await p.locator('.cab .a-py').click(); await p.waitForURL('**/proyectos'); await p.waitForLoadState('networkidle');
      assert.equal(await p.locator('.lat, .top').count(), 0); assert.equal(await p.locator('.bento>li').count(), 9);
      await p.locator(sel).click(); await p.waitForURL((u) => u.pathname === '/'); await p.waitForLoadState('networkidle'); assert.equal(await p.locator('.lat').count(), 1);
    }
    await p.goto(web.base + '/proyectos');
    for (const width of [390, 768, 1100, 1440, 1920]) {
      await p.setViewportSize({ width, height: 900 });
      const mal = await p.evaluate(() => [document.documentElement.scrollWidth > innerWidth && 'la página se desborda', ...[...document.querySelectorAll('.bento>li')].flatMap((l) => { const h = l.querySelector('.mu-h'), t = l.querySelector('h2').textContent; return [(h.scrollHeight > h.clientHeight + 1 || h.scrollWidth > h.clientWidth + 1) && `dibujo cortado: ${t}`, l.scrollHeight > l.clientHeight + 1 && `tarjeta desbordada: ${t}`]; })].filter(Boolean));
      assert.deepEqual(mal, [], `a ${width}`);
    }
    const ids = await p.$$eval('.py-a', (as) => as.map((a) => a.getAttribute('href')));
    for (const h of ids) { const [r, id] = h.split('#'); assert.ok((await (await fetch(web.base + r)).text()).includes(`id="${id}"`), h); }
    await fin();
  });

  test('ningún dibujo del atlas sale vacío', async () => {
    const { p, fin } = await pagina('/atlas');
    const vacios = await p.evaluate(() => [...document.querySelectorAll('.mu-h')].filter((h) => { const r = h.shadowRoot; return !r || ![...r.children].some((e) => e.tagName !== 'STYLE'); }).map((h) => h.getAttribute('aria-label')));
    assert.deepEqual(vacios, []);
    await fin();
  });

  test('el glosario busca sin tildes y en inglés, y su juego corrige', async () => {
    const { p, fin } = await pagina('/glosario');
    for (const [q, id] of [['stacking', 'contexto-de-apilamiento'], ['mascara', 'mascara'], ['cascade', 'cascada']]) { await p.locator('[data-busca]').fill(q); assert.ok(await p.locator(`#${id}`).isVisible(), q); }
    await p.locator('[data-busca]').fill('');
    const botones = p.locator('[data-ops] button'); assert.equal(await botones.count(), 4);
    await p.locator('[data-ops] [data-bien="1"]').click(); assert.match(await p.locator('[data-racha]').textContent(), /Racha: 1/);
    await p.locator('[data-otra]').click(); await p.locator('[data-ops] [data-bien=""]').first().click(); assert.match(await p.locator('[data-racha]').textContent(), /Racha: 0/); assert.equal(await p.locator('[data-ops] .si').count(), 1);
    // Los dibujos caben en su marco y los enlaces al atlas llevan a algo
    const cortos = await p.evaluate(() => [...document.querySelectorAll('.mu-h')].filter((h) => h.scrollHeight > h.clientHeight + 1 || h.scrollWidth > h.clientWidth + 1).map((h) => h.getAttribute('aria-label')));
    assert.deepEqual(cortos, []);
    const anclas = await p.$$eval('a[href^="/atlas#"]', (as) => as.map((a) => a.getAttribute('href').split('#')[1]));
    await p.goto(web.base + '/atlas');
    assert.deepEqual(await p.evaluate((ids) => ids.filter((i) => !document.getElementById(i)), anclas), []);
    await fin();
  });

  test('novedades: lo que dice de este navegador coincide con los datos', async () => {
    const { p, fin } = await pagina('/novedades'), mia = version(nav, nombre);
    const dice = await p.$$eval('article[data-si]', (as) => as.map((a) => [a.id, a.dataset.mio]));
    const mal = dice.filter(([k]) => !APARTE[nombre].includes(k)).filter(([k, mio]) => { const v = features[k].status.support[DATOS[nombre]]; return (mio === 'si') !== (!!v && antes(mia, v) >= 0); }).map(([k, mio]) => `${k}: la página dice «${mio}», los datos ${features[k].status.support[DATOS[nombre]] ?? 'que no'} y esto es ${mia}`);
    assert.deepEqual(mal, []);
    const falta = dice.filter(([, m]) => m === 'no').length;
    await p.locator('[data-f=falta]').click(); assert.equal(await visibles(p), falta);
    await p.locator('[data-f=camino]').click(); assert.equal(await visibles(p), dice.filter(([k]) => !features[k].status.baseline).length);
    await fin();
  });

  test('Mi progreso cuenta lecciones, abre la sección que toca y pinta un pez por Reto', async () => {
    const { p, fin } = await pagina('/progreso', { v: 1, leidas: { 'de-1994-a-hoy/reto': '2026-12-24', 'de-1994-a-hoy/la-web-sin-estilos': '2026-12-24' }, ej: {} });
    assert.equal(await p.locator('[data-pez]').count(), 26); assert.equal(await p.locator('[data-pez].si').count(), 1);
    assert.equal(await p.locator('[data-n=pez]').textContent(), '1'); assert.equal(await p.locator('[data-n=lec]').textContent(), '2');
    assert.equal(await p.locator('.pl details[open]').count(), 1); assert.match(await p.locator('.pl details[open] [data-suma]').textContent(), /^2 de 8$/);
    assert.match(await p.locator('[data-sigue]').getAttribute('href'), /la-propuesta-de-hakon-wium-lie$/);
    await p.locator('[data-borra]').click(); await p.locator('[data-borra]').click(); assert.equal(await p.locator('[data-pez].si').count(), 0);
    await fin();
  });
});
