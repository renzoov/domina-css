// Sirve docs/bocetos en http://localhost:4330 (solo en este equipo). Uso: node pruebas/ver-bocetos.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = normalize(fileURLToPath(new URL('../docs/bocetos/', import.meta.url)));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
createServer(async (req, res) => {
  try {
    const ruta = join(DIR, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!ruta.startsWith(DIR)) throw 0;
    const archivo = ruta.endsWith(sep) ? join(ruta, 'index.html') : ruta;
    const datos = await readFile(archivo);
    res.writeHead(200, { 'content-type': TIPOS[extname(archivo)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(datos);
  } catch { res.writeHead(404).end('No existe'); }
}).listen(4330, '127.0.0.1', () => console.log('http://localhost:4330'));
