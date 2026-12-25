// Mapa del sitio para los buscadores: todas las páginas menos la 404 y Mi progreso, que es de cada cual.
import type { APIRoute } from 'astro';
import { PROYECTOS } from '../datos/proyectos';
import { abiertas, lineas } from '../datos/temario';
export const GET: APIRoute = ({ site }) => {
  const rutas = ['/', '/proyectos', ...PROYECTOS.map((p) => `/proyectos/${p.slug}`), '/novedades', '/atlas', '/glosario', ...lineas.map((l) => `/${l.slug}`), ...abiertas.map((t) => t.leccion.url)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rutas.map((r) => `<url><loc>${new URL(r, site)}</loc></url>`).join('\n')}\n</urlset>\n`, { headers: { 'content-type': 'application/xml' } });
};
