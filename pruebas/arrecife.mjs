// Contraste, errores, letras cargadas y fotos de la ronda de paletas y tipografías. Uso: node pruebas/arrecife.mjs [p1 t2 ...]
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const DIR = fileURLToPath(new URL('../docs/bocetos/arrecife/', import.meta.url));
const { PALETAS, LETRAS } = new Function(readFileSync(DIR + 'opciones.js', 'utf8') + ';return { PALETAS, LETRAS }')();
const luz = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0);
const con = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
for (const p of PALETAS) { const mal = [], ve = (q, a, b, m = 4.5) => con(a, b) < m && mal.push(`${q} ${con(a, b).toFixed(1)}`);
  for (const a of ['a1', 'a2', 'a3']) { for (const f of ['fondo', 'lat', 'pan']) ve(`${a} en ${f}`, p[a], p[f]); ve(`${a} arriba`, p[a], p.top, 3); ve(`sobre ${a}`, p.sobre, p[a]); }
  ve('blanco arriba', '#ffffff', p.top); ve('mini texto', p.mini[1], p.mini[0]); ve('mini botón', p.sobre, p.mini[2]); ve('mini carta', p.n === 'Abismo' ? p.sobre : p.mini[1], p.mini[3]);
  console.log('contraste', p.n, mal.length ? 'FALLA: ' + mal.join(', ') : 'bien'); }
const nav = await chromium.launch(), pide = process.argv.slice(2);
const una = async (c) => {
  const mal = [], p = await nav.newPage({ viewport: { width: 1440, height: 900 } }), url = pathToFileURL(DIR + '13-arrecife.html').href + `?foto=1&${c[0]}=${c[1]}`;
  p.on('pageerror', (e) => mal.push(String(e)));
  const cabe = async (q) => { const s = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (s > 0) mal.push(`${q}: se desborda ${s}px`); };
  await p.goto(url); await p.waitForTimeout(1500);
  const l = c[0] === 't' ? LETRAS[c[1] - 1] : LETRAS[0];
  mal.push(...await p.evaluate((f) => f.filter((n) => ![...document.fonts].some((x) => x.family.replace(/"/g, '') === n && x.status === 'loaded')).map((n) => 'no carga ' + n), [l.h, l.x, l.m]));
  await p.screenshot({ path: `${DIR}fotos/${c}-p.jpg`, type: 'jpeg', quality: 80 }); await cabe('portada');
  await p.evaluate(() => document.querySelector('.au').scrollIntoView({ block: 'center' })); await p.waitForTimeout(1000); await p.screenshot({ path: `${DIR}fotos/${c}-a.jpg`, type: 'jpeg', quality: 80 });
  await p.goto(url + '#leccion'); await p.waitForTimeout(500); await cabe('lección'); await p.evaluate(() => scrollTo(0, document.querySelector('#caja').getBoundingClientRect().top - 330)); await p.waitForTimeout(500); await p.screenshot({ path: `${DIR}fotos/${c}-l.jpg`, type: 'jpeg', quality: 80 });
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300); await cabe('lección en teléfono'); await p.goto(url); await p.waitForTimeout(500); await cabe('portada en teléfono');
  await p.screenshot({ path: `${process.env.TEMP}/arr-${c}.png` });
  if (c === 'p1') { await p.selectOption('[data-q=p]', '3'); await p.waitForTimeout(600); if (await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--fondo')) !== PALETAS[2].fondo) mal.push('el menú de paletas no cambia'); }
  await p.close(); console.log(c, mal.length ? 'FALLA: ' + mal.join(' | ') : 'bien');
};
const T = ['p', 't'].flatMap((k) => [1, 2, 3, 4, 5, 6].map((i) => k + i)).filter((c) => !pide.length || pide.includes(c));
for (let i = 0; i < T.length; i += 4) await Promise.all(T.slice(i, i + 4).map(una));
await nav.close();
