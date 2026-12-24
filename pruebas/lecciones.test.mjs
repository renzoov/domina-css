// Recorre las lecciones compiladas como lo haría un alumno: resuelve todos los ejercicios y comprueba
// contra el navegador real lo que las gráficas afirman.
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { load } from 'js-yaml';
import { NAVEGADORES, abrir, contarAtasco, escribir, leer } from './navegadores.mjs';
import { RUTAS, servir } from './servidor.mjs';
import { repartir } from '../src/util/reparto.ts';

// SECCION=selectores prueba solo esas páginas; A_LA_VEZ, cuántas abre cada navegador
const TOCAN = RUTAS.filter((r) => r.includes(process.env.SECCION ?? ''));
const LECCIONES = TOCAN.filter((r) => r.split('/').length === 4);
const ejerciciosDe = (id) => load(readFileSync(`src/content/lecciones/${id}.mdx`, 'utf8').split(/^---$/m)[1]).ejercicios;
let web;
before(async () => { web = await servir(); });
after(() => web.cerrar());

for (const nombre of NAVEGADORES) {
  describe(nombre, { concurrency: +(process.env.A_LA_VEZ ?? 3) }, () => {
    let nav;
    before(async () => { nav = await abrir(nombre); });
    after(() => nav.close());

    for (const ruta of LECCIONES) test(`ejercicios de ${ruta.split('/').pop()}`, async () => {
      const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }), p = await ctx.newPage(), errores = [];
      p.on('pageerror', (e) => errores.push(String(e)));
      await p.goto(web.base + ruta);
      const n = await p.locator('[data-ej]').count(), trampas = ejerciciosDe(ruta.split('/').slice(2).join('/')).map((e) => e.prohibe?.trampa);
      const resuelve = async (i) => {
        const r = p.locator('[data-ej]').nth(i), d = JSON.parse(await r.getAttribute('data-datos')), tipo = await r.getAttribute('data-tipo'), nota = r.locator('.pr-n');
        await r.waitFor();
        const dice = (t) => nota.filter({ hasText: t }).waitFor({ timeout: 6000 });
        assert.ok(await r.locator('.pr-sig').isDisabled(), 'no se puede pasar sin acertar');
        if (tipo === 'opciones') {
          await r.locator(`[data-k="${(d.correcta + 1) % 3}"]`).click();
          await dice('Todavía no');
          await r.locator(`[data-k="${d.correcta}"]`).click();
        } else if (tipo === 'ordenar') {
          const total = await r.locator('[data-k]').count();
          await r.locator('[data-k="1"]').click();
          await dice('Todavía no');
          for (let k = 0; k < total; k++) await r.locator(`[data-k="${k}"]`).click();
        } else if (tipo === 'cascada') {
          await r.locator(`[data-regla="${d.gana ? 0 : 1}"]`).click();
          await dice('Todavía no');
          await r.locator(`[data-regla="${d.gana}"]`).click();
          await r.locator(`[data-razon="${d.porque}"]`).click();
        } else if (tipo === 'caza') {
          for (const [s, t] of [['*', 'que no se pide'], ['..', 'no es válido'], [d.solucion, 'Correcto']]) { await r.locator('input').fill(s); await r.locator('form .bt').click(); await dice(t); }
        } else {
          await p.waitForFunction((k) => document.querySelectorAll('[data-ej]')[k].dataset.listo, i);
          await p.waitForTimeout(150);
          for (let v = 0; v < 2; v++) { await r.locator('[data-comprobar]').click(); await dice('Todavía no'); }
          if (d.prohibe) {
            await escribir(r.locator('.cm-content'), trampas[i]);
            await p.waitForTimeout(150);
            await r.locator('[data-comprobar]').click();
            await p.waitForFunction(([k, t]) => { const e = document.createElement('p'); e.innerHTML = t; return document.querySelectorAll('[data-ej]')[k].querySelector('.pr-n span')?.textContent === e.textContent; }, [i, d.prohibe.mensaje], { timeout: 6000 });
          }
          await r.locator('[data-solucion]').click();
          await p.waitForTimeout(150);
          await r.locator('[data-comprobar]').click();
        }
        await dice('Correcto');
        await r.locator('.pr-sig').click();
      };
      for (let i = 0; i < n; i++) await resuelve(i).catch((e) => contarAtasco(p, e));
      assert.ok(await p.locator('[data-leida]').isChecked(), 'al terminar la práctica, la lección queda leída');
      await p.reload();
      await p.waitForFunction(() => document.querySelector('.les .hecha'));
      assert.deepEqual(errores, []);
      await ctx.close();
    });

    test('«Sé la cascada» dice la verdad', async () => {
      const p = await nav.newPage();
      let n = 0;
      for (const f of globSync('src/content/lecciones/**/*.mdx')) {
        const { ejercicios } = load(readFileSync(f, 'utf8').split(/^---$/m)[1]);
        for (const e of ejercicios.filter((x) => x.tipo === 'cascada')) {
          await p.setContent(`<!doctype html><style>${e.css}</style><body>${e.html}</body>`);
          await p.addScriptTag({ content: leer('cascada.js') });
          const r = await p.evaluate(([q, k]) => Cascada.explicar(document.querySelector(q), k).candidatas.map((c) => ({ s: c.selector, gana: c.gana, por: c.pierdePor })), [e.elemento, e.propiedad]);
          const gana = r.find((c) => c.gana);
          assert.equal(r.length, e.reglas.length, e.id);
          assert.ok(e.reglas[e.gana].includes(`${gana.s} {`), `${e.id}: gana ${gana.s}`);
          assert.ok(r.some((c) => c.por === e.porque), `${e.id}: ${JSON.stringify(r)}`);
          n++;
        }
      }
      assert.ok(n >= 2);
      await p.close();
    });

    test('la gráfica de flex-grow calcula lo mismo que el navegador', async () => {
      const p = await nav.newPage();
      const casos = Array.from({ length: 200 }, (_, i) => ({ ancho: 300 + ((i * 37) % 500), hijos: Array.from({ length: 2 + (i % 3) }, (_, k) => ({ base: 10 + ((i * 13 + k * 29) % 60), crece: [0, 0.25, 1, 2, 3][(i + k * 3) % 5] })) }));
      const real = await p.evaluate((cs) => cs.map((c) => { document.body.innerHTML = `<div style="display:flex;width:${c.ancho}px">${c.hijos.map((h) => `<i style="flex:${h.crece} 0 ${h.base}px"></i>`).join('')}</div>`; return [...document.querySelectorAll('i')].map((e) => e.getBoundingClientRect().width); }), casos);
      casos.forEach((c, i) => repartir(c.ancho, c.hijos).final.forEach((x, k) => assert.ok(Math.abs(x - real[i][k]) < 0.1, JSON.stringify([c, real[i]]))));
      await p.close();
    });

    test('las respuestas de «Predice» y de las imágenes son ciertas', async () => {
      const p = await nav.newPage();
      const ancho = (html) => p.evaluate((h) => { document.body.innerHTML = h; return document.querySelector('#x').getBoundingClientRect().width; }, html);
      assert.equal(await ancho('<div id=x style="box-sizing:border-box;width:60px;padding:40px"></div>'), 80);
      assert.equal(await ancho('<div style="display:flex;width:300px"><div id=x style="width:100px;flex-grow:.5"></div></div>'), 200);
      assert.equal(await p.evaluate(() => { document.body.innerHTML = '<style>.rojo{color:rgb(1,0,0)}.azul{color:rgb(0,0,1)}</style><p class="azul rojo">'; return getComputedStyle(document.querySelector('p')).color; }), 'rgb(0, 0, 1)');
      await p.close();
    });

    test('reconoce el CSS que el navegador descarta', async () => {
      const p = await nav.newPage();
      await p.addScriptTag({ content: stripTypeScriptTypes(leer('descartes.ts')).replace(/export /g, '') });
      const r = (css) => p.evaluate((c) => descartes(c).map((d) => `${d.linea}: ${d.porque.replace(/<[^>]+>/g, '')}`), css);
      for (const bien of ['', '.a{color:red}', '.a{color:red;}\n.b:hover > p::before{content:"}";margin:0 auto !important}', '@media (width > 30em){.a{color:red}}', '@layer a, b;\n@layer a{.x{--y:;color:var(--y)}}', '@keyframes x{from{opacity:0}50%{opacity:.5}}', '.a{color:red;&:hover{color:blue}.b &{margin:0}}', '@font-face{font-family:X;src:url(data:,)}', '.a{background:url(data:image/png;base64,AA==)}', '/* { } */ .a{color:red}', '@container (width > 1px){.a{color:red}}']) assert.deepEqual(await r(bien), [], bien);
      const mal = { '.a{colr:red}': /colr no existe.*color/, '.a{\ncolor:red\nmargin:0}': /^2: falta un punto y coma.*margin/, '.a{width:20}': /unidad.*20px/, '.a{color:rojo}': /rojo no es un valor/, '.a{color:red': /falta cerrar/, '.a{color:red}}': /sobra una llave/, '.a..b{color:red}': /selector no es válido/, 'color:red;': /fuera de una regla|^$/, '.a{color red}': /dos puntos/, '.a{color:red}/* x': /no se cierra/ };
      for (const [css, patron] of Object.entries(mal)) if (css !== 'color:red;') assert.match((await r(css)).join('\n'), patron, css);
      await p.close();
    });

    test('ninguna página se desborda, falla ni enlaza a algo que no existe', async () => {
      const enlaces = new Set();
      await Promise.all([390, 768, 1440].map(async (width) => {
        const p = await nav.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' }), errores = [];
        p.on('pageerror', (e) => errores.push(String(e)));
        for (const ruta of TOCAN) {
          await p.goto(web.base + ruta);
          await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 800) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
          assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${ruta} se desborda a ${width}`);
          // Los de los dibujos de ejemplo van en su propia sombra y no llevan a ningún sitio
          for (const h of await p.$$eval('a[href^="/"]', (as) => as.filter((a) => a.getRootNode() === document).map((a) => a.getAttribute('href')))) enlaces.add(h);
        }
        assert.deepEqual(errores, [], `a ${width}`);
        await p.close();
      }));
      for (const h of enlaces) assert.equal((await fetch(web.base + h)).status, 200, h);
    });
  });
}
