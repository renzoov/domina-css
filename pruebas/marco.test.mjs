// Prueba el cuadro de código de la lección 3.1 ya compilada, en los tres navegadores y con medidas de teléfono.
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { NAVEGADORES, abrir, escribir } from './navegadores.mjs';
import { RUTAS, servir } from './servidor.mjs';

let base, web;
before(async () => { web = await servir(); base = web.base; });
after(() => web.cerrar());

for (const nombre of NAVEGADORES) {
  describe(nombre, { concurrency: false }, () => {
    let nav, pag, peticiones = [], errores = [];
    before(async () => {
      nav = await abrir(nombre);
      pag = await nav.newPage({ viewport: { width: 390, height: 844 } });
      pag.on('request', (r) => peticiones.push(r.url()));
      pag.on('pageerror', (e) => errores.push(String(e)));
      await pag.goto(base + RUTAS[1]);
      await pag.locator('.cuadro').scrollIntoViewIfNeeded();
      await pag.waitForSelector('.cuadro[data-listo] li.gana');
    });
    after(() => nav.close());
    const css = '.cuadro [data-editor=css] .cm-content';
    const respuesta = () => pag.textContent('.cuadro [data-gana]');
    const espera = (texto, donde = '.cuadro [data-gana]') => pag.waitForFunction(([d, t]) => document.querySelector(d).textContent.includes(t), [donde, texto], { timeout: 5000, polling: 50 });
    const dentro = async () => (await pag.$('.cuadro iframe')).contentFrame();

    test('espera a que el marco esté dibujado antes de responder', async () => {
      const p = await nav.newPage();
      await p.goto(base + RUTAS[1]);
      await p.locator('.cuadro').scrollIntoViewIfNeeded();
      await p.waitForFunction(() => document.querySelector('.cuadro[data-listo] li.gana'), null, { polling: 50 });
      await p.evaluate(async () => {
        const c = document.querySelector('.cuadro'), f = c.querySelector('iframe');
        f.style.display = 'none';
        await new Promise((r) => setTimeout(r, 200));
        c.querySelector('[data-gana]').textContent = '';
        c.querySelector('[data-propiedad]').dispatchEvent(new Event('change'));
        await new Promise((r) => setTimeout(r, 400));
        f.style.display = '';
      });
      await p.waitForFunction(() => document.querySelector('.cuadro [data-gana] li'), null, { polling: 50, timeout: 6000 });
      assert.match(await p.textContent('.cuadro [data-gana]'), /rgb\(255, 215, 0\)/);
      await p.close();
    });

    test('explica quién gana al escribir', async () => {
      await espera('rgb(255, 215, 0)');
      await escribir(pag.locator(css), '.boton{background-color:red} #comprar{background-color:lime}');
      await espera('rgb(0, 255, 0)');
      assert.match(await respuesta(), /menos específico/);
    });

    test('avisa de lo que el navegador descarta en silencio', async () => {
      await escribir(pag.locator(css), '.boton{backgroud:red}');
      await espera('¿Querías escribir background?', '.cuadro [data-descartes]');
      await escribir(pag.locator(css), '.boton{background:red}');
      await pag.waitForFunction(() => document.querySelector('.cuadro [data-descartes]').hidden);
    });

    test('CSS a medio escribir no rompe nada', async () => {
      for (const c of ['.boton{', '.boton{background', '}}}{{', '.boton{background:lime', '@media', '</style><script>alert(1)</script>', '.boton{background:blue}']) await escribir(pag.locator(css), c);
      await espera('rgb(0, 0, 255)');
    });

    test('el marco está aislado', async () => {
      await pag.evaluate(() => { document.cookie = 'secreto=1'; });
      const f = await dentro();
      const r = await f.evaluate(async () => {
        const intenta = async (g) => { try { await g(); return 'pudo'; } catch { return 'no pudo'; } };
        return [await intenta(() => localStorage.length), await intenta(() => parent.document.title), await intenta(() => { if (!document.cookie.includes('secreto')) throw 0; }), await intenta(() => fetch(location.ancestorOrigins?.[0] ?? 'http://example.com'))];
      });
      assert.deepEqual(r, ['no pudo', 'no pudo', 'no pudo', 'no pudo']);
    });

    test('ni el HTML ni el CSS del alumno ejecutan código, navegan o descargan de fuera', async () => {
      const f = await dentro();
      peticiones = [];
      // La misma orden que envía la web cuando el alumno escribe.
      await pag.evaluate(() => {
        document.querySelector('.cuadro iframe').contentWindow.postMessage({ id: -1, orden: 'poner', datos: {
          html: '<img src=x onerror="window.malo=1"><meta http-equiv=refresh content="0;url=http://fuera.test/"><script>window.malo=1<\/script><iframe src="http://fuera.test/"></iframe><a id=e href="http://fuera.test/">x</a><img src="http://fuera.test/a.png">',
          css: '@import "http://fuera.test/a.css"; body{background:url(http://fuera.test/b.png)}',
        } }, '*');
      });
      await f.waitForSelector('#e');
      await f.evaluate(() => document.querySelector('#e').click());
      await pag.waitForTimeout(700);
      assert.equal(await f.evaluate(() => window.malo), undefined);
      assert.ok(await f.$('#e'), 'el marco sigue en su página');
      // Las peticiones bloqueadas por la política pueden anunciarse, pero ninguna puede terminar.
      const fuera = await f.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.includes('fuera.test') && e.responseEnd > 0 && e.transferSize > 0).length);
      assert.equal(fuera, 0);
    });

    test('la página no se desborda en un teléfono ni da errores', async () => {
      assert.ok(await pag.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.deepEqual(errores, []);
    });
  });
}
