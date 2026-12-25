// Las fichas: hay un PDF por sección, está al día, y el botón lo descarga.
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NAVEGADORES, abrir } from './navegadores.mjs';
import { HUELLAS, hechas, huella } from './pdf.mjs';
import { servir } from './servidor.mjs';
let web;
before(async () => { web = await servir(); });
after(() => web.cerrar());

test('cada sección tiene su PDF, y ninguno está viejo', () => {
  const todas = hechas(), antes = JSON.parse(readFileSync(HUELLAS, 'utf8'));
  assert.equal(todas.length, 25);
  assert.deepEqual(todas.filter((s) => huella(s) !== antes[s]), [], 'Una lección cambió: ejecuta «npm run fichas»');
  for (const s of todas) assert.equal(readFileSync(new URL(`../dist/fichas/domina-css-${s}.pdf`, import.meta.url)).subarray(0, 5).toString(), '%PDF-', s);
});

for (const nombre of NAVEGADORES) describe(nombre, () => {
  let nav;
  before(async () => { nav = await abrir(nombre); });
  after(() => nav.close());

  test('se descarga desde la ruta, el Reto y el atlas', async () => {
    const p = await nav.newPage();
    for (const [r, n] of [['/maquetacion-y-movimiento', 10], ['/maquetacion-y-movimiento/flexbox/reto', 1], ['/atlas', 25], ['/ficha/flexbox', 1]]) {
      await p.goto(web.base + r);
      assert.equal(await p.locator('a[download][href^="/fichas/"]').count(), n, r);
      const a = p.locator('a[download][href$="-flexbox.pdf"]');
      // En el atlas los dibujos calculan su alto al llegar: se pulsa cuando el enlace deja de moverse, como una persona
      await a.evaluate(async (e) => { for (let quieto = 0, antes; quieto < 10;) { e.scrollIntoView({ block: 'center' }); await new Promise(requestAnimationFrame); const y = e.getBoundingClientRect().top; quieto = y === antes ? quieto + 1 : 0; antes = y; } });
      const [d] = await Promise.all([p.waitForEvent('download'), a.click()]);
      assert.equal(d.suggestedFilename(), 'domina-css-flexbox.pdf');
    }
    await p.close();
  });

  test('en papel, ninguna línea de código se parte y ningún dibujo se sale', async () => {
    const p = await nav.newPage({ viewport: { width: 947, height: 1300 } }), mal = [];
    await p.emulateMedia({ media: 'print' });
    for (const s of hechas()) {
      await p.goto(`${web.base}/ficha/${s}`);
      mal.push(...await p.evaluate((s) => [...document.querySelectorAll('article')].flatMap((a) => {
        const t = `${s}: ${a.querySelector('h2').textContent}`, c = a.querySelector('pre code'), r = [];
        if (c) { const alto = parseFloat(getComputedStyle(c).lineHeight); if (Math.round(a.querySelector('pre').clientHeight - 18) > Math.ceil(c.textContent.split('\n').length * alto) + 3) r.push(t + ', código partido'); }
        if ([...a.querySelectorAll('.mu-h')].some((h) => h.scrollWidth > h.clientWidth + 1)) r.push(t + ', dibujo cortado');
        return r;
      }), s));
    }
    assert.deepEqual(mal, []);
    await p.close();
  });
});
