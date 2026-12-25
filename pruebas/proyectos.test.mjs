// Hace cada proyecto como un alumno. WebKit agota los clics con varias páginas a la vez: va de una en una. PROYECTO=menu prueba solo los que llevan esa palabra.
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { NAVEGADORES, abrir, escribir } from './navegadores.mjs';
import { servir } from './servidor.mjs';
const SLUGS = readdirSync('src/content/proyectos').map((f) => f.replace('.yaml', '')).filter((s) => s.includes(process.env.PROYECTO ?? ''));
let web;
before(async () => { web = await servir(); });
after(() => web.cerrar());
for (const nombre of NAVEGADORES) describe(nombre, { concurrency: +(process.env.A_LA_VEZ ?? (nombre === 'webkit' ? 1 : 3)) }, () => {
  let nav;
  before(async () => { nav = await abrir(nombre); });
  after(() => nav.close());
  const abre = async (slug, width = 1440) => {
    const c = await nav.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', acceptDownloads: true }), p = await c.newPage(), errores = [];
    p.on('pageerror', (e) => errores.push(String(e)));
    await p.goto(`${web.base}/proyectos/${slug}`);
    const paso = async (i) => { const r = p.locator('[data-paso]').nth(i); await p.waitForFunction((k) => document.querySelectorAll('[data-paso]')[k].dataset.listo === '1', i); return r; };
    const comprueba = async (r, t) => { await r.locator('[data-comprobar]').click(); await p.waitForFunction((e) => !e.disabled, await r.locator('[data-comprobar]').elementHandle()); const n = await r.locator('.pr-n').textContent(); assert.match(n, t, `${slug}, ${await r.getAttribute('data-paso')}: ${n}`); return n; };
    return { p, paso, comprueba, fin: async () => { assert.deepEqual(errores, []); await c.close(); } };
  };

  for (const slug of SLUGS) test(slug, async () => {
    const d = load(readFileSync(`src/content/proyectos/${slug}.yaml`, 'utf8')), { p, paso, comprueba, fin } = await abre(slug);
    for (const [i, x] of d.pasos.entries()) {
      const r = await paso(i);
      assert.ok(await r.locator('[data-sigue]').isDisabled());
      await comprueba(r, /^Todavía no/); await comprueba(r, /^Todavía no/);
      await r.locator('[data-solucion]').click();
      await comprueba(r, /^Correcto/);
      assert.ok(await r.locator('[data-descartes]').isHidden(), `${x.id}: el navegador descarta algo de la solución: ${await r.locator('[data-descartes]').textContent()}`);
      if (i < d.pasos.length - 1) { assert.ok(await p.locator('[data-fin]').isHidden()); await r.locator('[data-sigue]').click(); }
    }
    await p.locator('[data-fin]').waitFor();
    const [baja] = await Promise.all([p.waitForEvent('download'), p.locator('[data-fin] [data-descarga]').click()]);
    assert.equal(baja.suggestedFilename(), `${slug}.html`);
    const pagina = readFileSync(await baja.path(), 'utf8');
    for (const x of d.pasos) assert.ok(pagina.includes(x.solucion), x.id);
    assert.ok(!/src="\/|<script/.test(pagina));
    // La página descargada se abre sola, con sus imágenes, y cabe en cualquier pantalla
    const q = await p.context().newPage();
    for (const width of [320, 768, 1280]) {
      await q.setViewportSize({ width, height: 800 }); await q.setContent(pagina);
      assert.ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `la página terminada se desborda a ${width}`);
      assert.ok(await q.evaluate(async () => { await Promise.all([...document.images].map((m) => m.decode().catch(() => {}))); return [...document.images].every((m) => m.naturalWidth); }), 'falta una imagen');
    }
    await q.close();
    // Firefox a veces se atasca si se recarga a medio cargar los marcos (también en las lecciones): se espera un poco
    await p.waitForTimeout(1500); await p.reload(); await p.locator('[data-fin]').waitFor();
    assert.equal(await p.locator('[data-cuenta]').textContent(), `${d.pasos.length} de ${d.pasos.length}`);
    await p.goto(`${web.base}/proyectos`); await p.getByText('Terminado: volver a verlo').waitFor();
    await fin();
  });

  if (!process.env.PROYECTO) test('acepta otra solución, guarda lo escrito y avisa si se rompe un paso anterior', async () => {
    const { p, paso, comprueba, fin } = await abre('tarjeta-de-perfil');
    let r = await paso(0);
    await escribir(r.locator('.cm-content'), '.perfil { inline-size: min(100%, 20rem); margin-inline: auto; padding-block-end: 1.5rem; border-radius: 1.5rem; background: #fff; text-align: center }');
    await comprueba(r, /^Correcto/);
    await p.waitForTimeout(400); await p.reload();
    r = await paso(1); await p.locator('.pr-pasos button').first().click();
    r = await paso(0); assert.match(await r.locator('.cm-content').textContent(), /inline-size/);
    await escribir(r.locator('.cm-content'), '.perfil { max-width: 200px }');
    // Una pulsación lenta: la página se pone al día entre medias y el clic no se puede perder
    await p.locator('.pr-pasos button').nth(1).click({ delay: 500 }); assert.ok(await p.locator('[data-paso]').nth(1).isVisible(), 'se perdió el clic'); r = await paso(1);
    assert.match(await comprueba(r, /^Todavía no/), /paso anterior/);
    await r.locator('[data-solucion]').click(); await comprueba(r, /^Correcto/);
    await fin();
  });

  test('las páginas de proyecto caben en el teléfono y comparan con el modelo', async () => {
    for (const width of [360, 768, 1100, 1440]) {
      const { p, fin } = await abre(SLUGS[0], width);
      for (const s of SLUGS) { await p.goto(`${web.base}/proyectos/${s}`); /* el editor se abre al acercarse */ await p.locator('[data-paso] [data-editor]').first().scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.querySelector('[data-paso]').dataset.listo === '1'); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${s} se desborda a ${width}`); }
      await p.locator('[data-modo=comparar]').click(); assert.ok(await p.locator('[data-corte]').isVisible());
      await fin();
    }
  });
});
