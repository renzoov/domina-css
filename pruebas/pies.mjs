// Revisa la ronda del pie: errores, desbordes, movimiento, «reducir movimiento» y los menús. Uso: node pruebas/pies.mjs
import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
const U = pathToFileURL(fileURLToPath(new URL('../docs/bocetos/pies/index.html', import.meta.url))).href, T = process.env.TEMP;
const nav = await chromium.launch(), mal = [];
const abre = async (o) => { const p = await (await nav.newContext({ viewport: { width: 1400, height: 3000 }, ...o })).newPage(); p.on('pageerror', (e) => mal.push(String(e))); await p.goto(U + '?f=3&r=1'); await p.waitForTimeout(4000); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) mal.push('se desborda a ' + p.viewportSize().width); return p; };
// Compara el contenido de cada lienzo en dos momentos.
const quietos = async (p) => { const lee = () => p.evaluate(() => [...document.querySelectorAll('canvas')].map((c) => c.toDataURL())); const a = await lee(); await p.waitForTimeout(500); const b = await lee(); return a.map((v, i) => v === b[i]); };
await Promise.all([
  (async () => { const p = await abre({}); (await quietos(p)).forEach((q, i) => q && mal.push(`el lienzo ${i} no se mueve`)); await p.screenshot({ path: T + '/pies.png', fullPage: true }); await p.selectOption('#s1', '5'); await p.selectOption('#s2', '2'); if (!p.url().endsWith('?f=6&r=3')) mal.push('los menús no cambian'); await p.click('#fi button >> nth=3'); if (!p.url().endsWith('?f=6&r=4')) mal.push('el botón no pone la firma'); })(),
  (async () => { const p = await abre({ reducedMotion: 'reduce' }); (await quietos(p)).forEach((q, i) => q || mal.push(`el lienzo ${i} se mueve con «reducir movimiento»`)); })(),
  (async () => { const p = await abre({ viewport: { width: 390, height: 844 } }); await p.screenshot({ path: T + '/pies-m.png' }); })(),
]);
await nav.close(); console.log(mal.length ? 'FALLA: ' + mal.join(' | ') : 'bien');
