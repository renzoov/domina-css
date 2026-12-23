// Revisa la ronda de logos: errores, desbordes y cada logo puesto en la web. Uso: node pruebas/logos.mjs
import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
const D = pathToFileURL(fileURLToPath(new URL('../docs/bocetos/', import.meta.url))).href, T = process.env.TEMP;
const nav = await chromium.launch(), mal = [];
const abre = async (u, w = 1400) => { const p = await nav.newPage({ viewport: { width: w, height: 900 } }); p.on('pageerror', (e) => mal.push(u + ' ' + e)); await p.goto(D + u); await p.waitForTimeout(700); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) mal.push(`${u} se desborda a ${w}`); return p; };
await Promise.all([
  abre('logos/index.html').then((p) => p.screenshot({ path: T + '/logos.png', fullPage: true })), abre('logos/index.html', 390),
  (async () => { const p = await abre('arrecife/13-arrecife.html?foto=1&l=1'); for (let i = 1; i <= 8; i++) { await p.goto(`${D}arrecife/13-arrecife.html?foto=1&l=${i}`); if (await p.evaluate((i) => document.querySelector('.marca svg').childElementCount < 2 || document.querySelector('[data-q=l]').value != i || !document.querySelector('link[rel=icon]'), i)) mal.push('no se pone el logo ' + i); } await p.selectOption('[data-q=l]', '2'); await p.waitForTimeout(700); if (!p.url().includes('l=2')) mal.push('el menú no cambia'); await p.screenshot({ path: T + '/logo-web.png' }); })(),
  abre('arrecife/13-arrecife.html?l=3', 390),
]);
await nav.close(); console.log(mal.length ? 'FALLA: ' + mal.join(' | ') : 'bien');
