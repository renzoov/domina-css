// Genera las imágenes para redes y revisa la galería. Uso: node pruebas/compartir.mjs
import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
const DIR = fileURLToPath(new URL('../docs/bocetos/compartir/', import.meta.url)), U = pathToFileURL(DIR).href, nav = await chromium.launch(), mal = [];
await Promise.all([1, 2, 3, 4, 5, 6].map(async (i) => { const p = await nav.newPage({ viewport: { width: 1200, height: 630 } }); p.on('pageerror', (e) => mal.push(i + ' ' + e)); await p.goto(`${U}tarjeta.html?i=${i}`); await p.waitForSelector('body[data-lista]', { timeout: 15000 }); await p.screenshot({ path: `${DIR}fotos/${i}.png` }); }));
for (const w of [1300, 390]) { const p = await nav.newPage({ viewport: { width: w, height: 900 } }); p.on('pageerror', (e) => mal.push(String(e))); await p.goto(U + 'index.html'); await p.waitForTimeout(400); if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.images].some((i) => !i.naturalWidth))) mal.push('falla la galería a ' + w); if (w > 999) await p.screenshot({ path: process.env.TEMP + '/og.png', fullPage: true }); }
await nav.close(); console.log(mal.length ? 'FALLA: ' + mal.join(' | ') : 'bien');
