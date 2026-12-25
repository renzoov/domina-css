// Sirve la web compilada como lo hará Cloudflare Pages: sin «.html» en las direcciones.
import { createServer } from 'node:http';
import { globSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const DIST = normalize(fileURLToPath(new URL('../dist', import.meta.url)));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.xml': 'application/xml', '.txt': 'text/plain' };
export const RUTAS = ['/', '/el-lenguaje/cascada-especificidad-y-herencia/quien-gana', '/el-lenguaje/la-caja/el-modelo-de-caja-y-box-sizing', '/maquetacion-y-movimiento/flexbox/flex-grow', '/progreso', '/404'];
// Las demás páginas compiladas, detrás de las fijas: las pruebas usan las primeras por su posición
for (const f of globSync('**/*.html', { cwd: DIST })) { const r = '/' + f.replaceAll('\\', '/').replace(/(^|\/)index\.html$|\.html$/, ''); if (!RUTAS.includes(r)) RUTAS.push(r); }
export async function servir(puerto = 0, anfitrion = '127.0.0.1') {
  const s = createServer(async (req, res) => {
    const ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const archivo = normalize(join(DIST, ruta === '/' ? 'index.html' : extname(ruta) ? ruta : `${ruta}.html`));
    try {
      if (!archivo.startsWith(DIST)) throw 0;
      const cuerpo = await readFile(archivo);
      // Igual que public/_headers
      if (ruta.startsWith('/_astro/')) res.setHeader('cache-control', 'public, max-age=31536000, immutable');
      res.setHeader('content-type', TIPOS[extname(archivo)] ?? 'application/octet-stream').end(cuerpo);
    } catch { res.writeHead(404, { 'content-type': TIPOS['.html'] }).end(await readFile(join(DIST, '404.html')).catch(() => 'No existe')); }
  });
  await new Promise((r) => s.listen(puerto, anfitrion, r));
  return { base: `http://${anfitrion}:${s.address().port}`, cerrar: () => s.close() };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) console.log('Web compilada en', (await servir(+process.argv[2] || 4340)).base);
