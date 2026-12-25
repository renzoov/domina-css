// Tiempo entre escribir y ver la explicación. Va aparte y sola: con otros navegadores trabajando, la medida no vale.
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { NAVEGADORES, abrir, escribir } from './navegadores.mjs';
import { RUTAS, servir } from './servidor.mjs';

// Sin freno de CPU: el que simula Chromium daba de 21 a 134 ms con el mismo código. El límite es unas tres veces lo normal en cada uno.
const LIMITE = { chromium: 30, firefox: 45, webkit: 100 };

let base, web;
before(async () => { web = await servir(); base = web.base; });
after(() => web.cerrar());

for (const nombre of NAVEGADORES) {
  describe(nombre, { concurrency: false }, () => {
    let nav, pag;
    before(async () => {
      nav = await abrir(nombre);
      pag = await nav.newPage({ viewport: { width: 390, height: 844 } });
      await pag.goto(base + RUTAS[1]);
      await pag.locator('.cuadro').scrollIntoViewIfNeeded();
      await pag.waitForSelector('.cuadro[data-listo] li.gana');
    });
    after(() => nav.close());
    const css = '.cuadro [data-editor=css] .cm-content';
    const espera = (texto, donde = '.cuadro [data-gana]') => pag.waitForFunction(([d, t]) => document.querySelector(d).textContent.includes(t), [donde, texto], { timeout: 5000 });

    test('es rápido', async (t) => {
      await pag.reload();
      await pag.locator('.cuadro').scrollIntoViewIfNeeded();
      await pag.waitForSelector('.cuadro[data-listo] li.gana');
      const relleno = Array.from({ length: 150 }, (_, i) => `.clase-${i} > p:hover{color:red;margin:0}`).join('\n');
      await escribir(pag.locator(css), `${relleno}\n.boton{background:rgb(0,0,0)}`);
      await espera('rgb(0, 0, 0)');
      // Se escribe un espacio al final, como haría una persona, y se mide hasta que la explicación se vuelve a pintar
      await pag.focus(css);
      await pag.keyboard.press('Control+End');
      const tiempos = await pag.evaluate(async () => {
        const caja = document.querySelector('.cuadro [data-gana]'), r = [];
        for (let i = 0; i < 25; i++) {
          const listo = new Promise((ok) => new MutationObserver((_, o) => { o.disconnect(); ok(); }).observe(caja, { childList: true }));
          const t0 = performance.now();
          document.execCommand('insertText', false, ' ');
          await listo;
          r.push(performance.now() - t0);
        }
        return r.sort((a, b) => a - b);
      });
      t.diagnostic(`escribir → explicación, con 151 reglas: mediana ${tiempos[12].toFixed(1)} ms, peor ${tiempos[24].toFixed(1)} ms`);
      assert.ok(tiempos[12] < LIMITE[nombre], `${tiempos[12]} ms, y el límite es ${LIMITE[nombre]}`);
    });
  });
}
