// Fotos de la web compilada, para revisarla a ojo. Uso: node pruebas/fotos.mjs carpeta [ruta que contenga]
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { RUTAS, servir } from './servidor.mjs';
const [, , carpeta, filtro = ''] = process.argv;
mkdirSync(carpeta, { recursive: true });
const s = await servir(), nav = await chromium.launch();
await Promise.all(RUTAS.filter((r) => r.includes(filtro)).flatMap((ruta) => [1440, 390].map(async (w) => {
  const p = await nav.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce', hasTouch: w < 500, isMobile: w < 500 });
  p.on('pageerror', (e) => console.log(ruta, w, String(e)));
  p.on('console', (m) => m.type() === 'error' && console.log(ruta, w, m.text()));
  await p.goto(s.base + ruta);
  const alto = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < alto; y += 700) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(70); }
  await p.waitForTimeout(500);
  const ancho = await p.evaluate(() => document.documentElement.scrollWidth);
  if (ancho > w) console.log(ruta, w, 'se desborda', ancho);
  await p.addStyleTag({ content: '.lat,.prac{position:static!important;height:auto!important;max-height:none!important}.cu-v{position:static!important}' });
  await p.evaluate(() => scrollTo(0, 0));
  const total = await p.evaluate(() => document.documentElement.scrollHeight), nombre = ruta.split('/').pop() || 'portada';
  for (let y = 0, i = 0; y < total; y += 1700, i++) await p.screenshot({ path: `${carpeta}/${nombre}-${w}-${i}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(1700, total - y) } });
  await p.close();
})));
await nav.close(); s.cerrar();
