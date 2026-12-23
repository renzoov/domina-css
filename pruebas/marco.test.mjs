// Prueba la página /prueba ya compilada, en los tres navegadores y con medidas de teléfono.
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NAVEGADORES, abrir } from './navegadores.mjs';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const servidor = createServer(async (req, res) => {
  const ruta = new URL(req.url, 'http://x').pathname;
  try {
    const archivo = extname(ruta) ? ruta : join(ruta, 'index.html');
    res.setHeader('content-type', TIPOS[extname(archivo)] ?? 'application/octet-stream').end(await readFile(join(DIST, archivo)));
  } catch { res.writeHead(404).end(); }
});
let base;
before(() => new Promise((r) => servidor.listen(0, '127.0.0.1', () => { base = `http://127.0.0.1:${servidor.address().port}`; r(); })));
after(() => servidor.close());

for (const nombre of NAVEGADORES) {
  describe(nombre, { concurrency: false }, () => {
    let nav, pag, peticiones = [], errores = [];
    before(async () => {
      nav = await abrir(nombre);
      pag = await nav.newPage({ viewport: { width: 390, height: 844 } });
      pag.on('request', (r) => peticiones.push(r.url()));
      pag.on('pageerror', (e) => errores.push(String(e)));
      await pag.goto(`${base}/prueba/`);
      await pag.waitForSelector('#cuadro li.gana');
    });
    after(() => nav.close());
    const css = '#cuadro textarea';
    const respuesta = () => pag.textContent('#cuadro .respuesta');
    const espera = (texto, donde = '#cuadro .respuesta') => pag.waitForFunction(([d, t]) => document.querySelector(d).textContent.includes(t), [donde, texto], { timeout: 5000 });
    const dentro = async () => (await pag.$('#cuadro iframe')).contentFrame();

    test('explica quién gana al escribir', async () => {
      await espera('Valor final: rgb(255, 255, 255)');
      await pag.fill(css, '.boton{color:red} #enviar{color:lime}');
      await espera('Valor final: rgb(0, 255, 0)');
      assert.match(await respuesta(), /menos específico/);
    });

    test('CSS a medio escribir no rompe nada', async () => {
      for (const c of ['.boton{', '.boton{color', '}}}{{', '.boton{color:lime', '@media', '</style><script>alert(1)</script>', '.boton{color:blue}']) await pag.fill(css, c);
      await espera('Valor final: rgb(0, 0, 255)');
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
        document.querySelector('#cuadro iframe').contentWindow.postMessage({ id: -1, orden: 'poner', datos: {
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

    test('Iguala el diseño acepta soluciones distintas y rechaza las malas', async () => {
      const donde = '#igualar .respuesta';
      const probar = async (codigo, texto) => {
        await pag.fill('#igualar textarea', codigo);
        await pag.click('#igualar button');
        await espera(texto, donde);
      };
      await probar('', '.caja: x es 0px');
      await probar('.marco{display:flex;justify-content:center;align-items:center}', '¡Igual');
      await probar('.marco{display:flex;justify-content:center}', '.caja: y es');
      await probar('.marco{position:relative}.caja{position:absolute;inset:0;margin:auto}', '¡Igual');
      await probar('.marco{display:grid}.caja{margin:auto;background:oklch(0 0 0)}', 'background-color');
      await probar('.marco{display:flex}.caja{margin:auto;background:rgb(194 24 91)}', '¡Igual');
    });

    test('la página no se desborda en un teléfono ni da errores', async () => {
      assert.ok(await pag.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.deepEqual(errores, []);
    });

    test('es rápido', async (t) => {
      if (nombre === 'chromium') await (await pag.context().newCDPSession(pag)).send('Emulation.setCPUThrottlingRate', { rate: 6 });
      await pag.reload();
      await pag.waitForSelector('#cuadro li.gana');
      const tiempos = await pag.evaluate(async () => {
        const c = document.querySelector('#cuadro textarea');
        const caja = document.querySelector('#cuadro .respuesta');
        const relleno = Array.from({ length: 150 }, (_, i) => `.clase-${i} > p:hover{color:red;margin:0}`).join('\n');
        const r = [];
        for (let i = 1; i <= 25; i++) {
          const listo = new Promise((ok) => new MutationObserver((_, o) => caja.textContent.includes(`rgb(${i}, 0, 0)`) && (o.disconnect(), ok())).observe(caja, { childList: true, subtree: true }));
          const t0 = performance.now();
          c.value = `${relleno}\n.boton{color:rgb(${i},0,0)}`;
          c.dispatchEvent(new Event('input', { bubbles: true }));
          await listo;
          r.push(performance.now() - t0);
        }
        return r.sort((a, b) => a - b);
      });
      t.diagnostic(`escribir → explicación, con 151 reglas: mediana ${tiempos[12].toFixed(1)} ms, peor ${tiempos[24].toFixed(1)} ms`);
      assert.ok(tiempos[12] < 100);
    });
  });
}
