// Fotografía los bocetos y comprueba que no den errores ni se desborden.
// Uso: node pruebas/fotos-bocetos.mjs [01 02 ...]
import { chromium } from 'playwright';
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const DIR = fileURLToPath(new URL('../docs/bocetos/', import.meta.url));
const pide = process.argv.slice(2);
const lista = readdirSync(DIR).filter((f) => /^\d\d-.*\.html$/.test(f) && (!pide.length || pide.includes(f.slice(0, 2))));
const nav = await chromium.launch();
const una = async (f) => {
  const n = f.slice(0, 2), fallos = [], url = pathToFileURL(DIR + f).href;
  const p = await nav.newPage({ viewport: { width: 1440, height: 900 } });
  p.on('pageerror', (e) => fallos.push(String(e)));
  const foto = (v) => p.screenshot({ path: `${DIR}comun/fotos/${n}-${v}.jpg`, type: 'jpeg', quality: 78 });
  const cabe = async (d) => { const s = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (s > 0) fallos.push(`${d}: se desborda ${s}px`); };
  await p.goto(url + '?foto=1'); await p.waitForTimeout(1800); await foto('p'); await cabe('portada');
  await p.evaluate(() => document.querySelector('.au').scrollIntoView({ block: 'center' })); await p.waitForTimeout(1300); await foto('a');
  await p.goto(url + '?foto=1#leccion'); await p.waitForTimeout(900);
  await p.evaluate(() => scrollTo(0, document.querySelector('#caja').getBoundingClientRect().top - 330)); await p.waitForTimeout(700); await foto('l'); await cabe('lección');
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300); await cabe('lección en teléfono');
  await p.goto(url + '?foto=1'); await p.waitForTimeout(700); await cabe('portada en teléfono');
  await p.screenshot({ path: `${process.env.TEMP}/movil-${n}.png` });
  await p.close(); console.log(n, fallos.length ? fallos.join(' | ') : 'bien');
};
for (let i = 0; i < lista.length; i += 4) await Promise.all(lista.slice(i, i + 4).map(una));
await nav.close();
