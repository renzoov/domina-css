// Convierte las fichas compiladas en los PDF que se descargan. Uso: npm run fichas (compila, los genera y los deja también en dist).
// Guarda una huella de cada una: pruebas/fichas.test.mjs avisa si una lección cambió y su PDF se quedó viejo.
import { createHash } from 'node:crypto';
import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const raiz = new URL('../', import.meta.url);
export const HUELLAS = new URL('pruebas/huellas-fichas.json', raiz);
export const hechas = () => globSync('*.html', { cwd: fileURLToPath(new URL('dist/ficha/', raiz)) }).map((f) => basename(f, '.html')).sort();
export const huella = (s) => createHash('sha256').update(/<main[\s\S]*<\/main>/.exec(readFileSync(new URL(`dist/ficha/${s}.html`, raiz), 'utf8'))[0]).digest('hex').slice(0, 16);
// Medidas de la hoja A4 con 11 mm de margen, en píxeles
const ANCHO = (188 / 25.4) * 96, ALTO = (275 / 25.4) * 96;

/** Reparte las tarjetas en orden, columna a columna, en las menos páginas posibles y con las columnas parejas. Devuelve cuántas páginas hacen falta. */
function reparte({ alto, max }) {
  const main = document.querySelector('main'), cabeza = main.querySelector('header'), pie = main.querySelector('footer'), tarjetas = [...main.querySelectorAll('article')];
  const hoja = () => { const d = document.createElement('div'); d.className = 'pag'; d.append(document.createElement('div'), document.createElement('div')); return d; };
  main.querySelectorAll('.pag,.cols').forEach((x) => x.replaceWith(...x.querySelectorAll('article')));
  const prueba = hoja();
  cabeza.after(prueba);
  prueba.firstChild.append(...tarjetas);
  const AIRE = 14, medidas = tarjetas.map((t) => t.getBoundingClientRect().height + AIRE);
  const deCabeza = cabeza.getBoundingClientRect().height + 18, dePie = pie.getBoundingClientRect().height + 16;
  const columnas = (tope) => {
    const cs = [[]];
    let queda = tope - deCabeza;
    for (const [i, m] of medidas.entries()) {
      if (m > queda) { cs.push([]); queda = tope - (cs.length < 3 ? deCabeza : 0); if (m > queda) return; }
      cs.at(-1).push(i);
      queda -= m;
    }
    return cs;
  };
  const lleno = alto - dePie, primera = columnas(lleno), n = primera ? Math.ceil(primera.length / 2) : 99;
  if (n > max) return n;
  // Se baja el tope mientras quepan en las mismas páginas: así quedan parejas
  let mejor = primera;
  for (let tope = lleno; tope > 0; tope -= 8) { const cs = columnas(tope); if (!cs || cs.length > n * 2) break; mejor = cs; }
  let tras = cabeza;
  for (let k = 0; k < mejor.length; k += 2) {
    const h = hoja();
    [0, 1].forEach((j) => h.children[j].append(...(mejor[k + j] ?? []).map((i) => tarjetas[i])));
    tras.after(h);
    tras = h;
  }
  prueba.replaceWith();
  return n;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = await import('playwright'), { servir } = await import('./servidor.mjs');
  const web = await servir(), nav = await chromium.launch(), cola = hechas(), huellas = Object.fromEntries(cola.map((s) => [s, huella(s)]));
  for (const d of ['public/fichas/', 'dist/fichas/']) mkdirSync(new URL(d, raiz), { recursive: true });
  await Promise.all([1, 2, 3].map(async () => {
    const p = await nav.newPage({ viewport: { width: 947, height: 1400 }, deviceScaleFactor: 3, reducedMotion: 'reduce' });
    await p.emulateMedia({ media: 'print' });
    const cabe = async (scale, max) => { await p.setViewportSize({ width: Math.floor(ANCHO / scale), height: 1400 }); return p.evaluate(reparte, { alto: ALTO / scale - 6, max }); };
    for (let s; (s = cola.shift()); ) {
      await p.setViewportSize({ width: 947, height: 1400 });
      await p.goto(`${web.base}/ficha/${s}`);
      await p.evaluate(() => document.fonts.ready);
      // Los dibujos van como imagen: filtros, máscaras y mezclas no se ven igual en todos los lectores de PDF
      const fotos = [];
      for (const d of await p.$$('.mu-h')) fotos.push((await d.screenshot()).toString('base64'));
      await p.evaluate((fs) => Promise.all([...document.querySelectorAll('.mu-h')].map((e, k) => {
        const i = new Image();
        i.src = `data:image/png;base64,${fs[k]}`; i.alt = e.getAttribute('aria-label') ?? ''; i.className = 'foto';
        e.replaceWith(i);
        return i.decode();
      })), fotos);
      // La letra más grande que no gaste una página de más
      const PASOS = [0.75, 0.73, 0.71, 0.69, 0.67], n = await cabe(PASOS.at(-1), 9);
      let scale;
      for (scale of PASOS) if ((await cabe(scale, n)) <= n) break;
      const b = await p.pdf({ preferCSSPageSize: true, printBackground: true, scale, tagged: true });
      const hojas = (b.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) ?? []).length;
      if (hojas !== n) throw new Error(`${s}: se esperaban ${n} páginas y salieron ${hojas}`);
      for (const d of ['public', 'dist']) writeFileSync(new URL(`${d}/fichas/domina-css-${s}.pdf`, raiz), b);
      console.log(s, n, n > 1 ? 'páginas' : 'página', scale, Math.round(b.length / 1024), 'kB');
    }
  }));
  await nav.close();
  web.cerrar();
  writeFileSync(HUELLAS, JSON.stringify(huellas, null, 2) + '\n');
}
