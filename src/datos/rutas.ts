// Lo que se cuenta de cada ruta y de cada sección en las páginas de ruta. Los dibujos miden 120 × 72.
const A = '#ff9a80', B = '#ffdc5a', C = '#6ff5e2', D = '#8fb8ff', W = '#ffffff', G = '#1c5c94';
const r = (x: number, y: number, w: number, h: number, c: string, rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}"/>`;
const o = (x: number, y: number, w: number, h: number, c: string, raya = false, rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${c}" stroke-width="2.500"${raya ? ' stroke-dasharray="5 4"' : ''}/>`;
const l = (d: string, c: string, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const c = (x: number, y: number, q: number, f: string, mas = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${mas}/>`;
const t = (x: number, y: number, s: string, f: string, z = 18, fuente = 'fh') => `<text x="${x}" y="${y}" fill="${f}" font-size="${z}" font-weight="700" text-anchor="middle" style="font-family:var(--${fuente})">${s}</text>`;

export const RUTAS = [
  { lema: 'De tu primera regla a la tipografía fina.', texto: 'Aquí aprendes cómo piensa CSS: qué regla gana, cuánto mide una caja y de dónde sale cada valor. Es la base de todo lo demás.' },
  { lema: 'Flexbox, grid, diseño adaptable y animación.', texto: 'Aquí colocas las piezas en la página, haces que se adapten a cualquier pantalla y les das movimiento.' },
  { lema: 'Componentes, arquitecturas, rendimiento y depuración.', texto: 'Aquí llevas CSS a proyectos de verdad: piezas que se reutilizan, código ordenado y páginas rápidas.' },
];

/** Por número de sección: qué se aprende y su dibujo */
export const SECCIONES: Record<number, { que: string; dibujo: string }> = {
  0: { que: 'Cómo nació CSS y por qué es como es.', dibujo: o(14, 8, 92, 56, D) + l('M14 21H106', D, 2.5) + c(22, 14.500, 2, A) + c(30, 14.500, 2, B) + t(60, 53, '1994', B, 27) },
  1: { que: 'Qué es una regla, dónde se escribe y cómo la lee el navegador.', dibujo: t(30, 45, '&lt;p&gt;', A, 21, 'fm') + l('M54 38H70M64 32l6 6-6 6', W) + t(96, 46, '{}', C, 27, 'fm') },
  2: { que: 'Cómo señalar justo el elemento que quieres cambiar.', dibujo: [0, 1, 2].map((i) => r(16 + i * 31, 10, 25, 22, i === 1 ? B : G) + r(16 + i * 31, 39, 25, 22, G)).join('') + o(43, 6, 33, 30, W, true, 7) + `<path d="M66 28l4 20 5-7 9-1z" fill="${W}"/>` },
  3: { que: 'Qué regla gana cuando varias quieren lo mismo.', dibujo: r(12, 50, 96, 13, G) + r(22, 33, 76, 13, D) + r(32, 16, 56, 13, B) + l('M52 11l-2-8 6 4 4-5 4 5 6-4-2 8z', A, 2.5) },
  4: { que: 'Píxeles, porcentajes, rem, cálculos y variables.', dibujo: r(10, 34, 100, 24, B) + Array.from({ length: 10 }, (_, i) => l(`M${15 + i * 10} 34v${i % 3 ? 7 : 13}`, '#04213f', 2)).join('') + t(34, 25, 'px', C, 17, 'fm') + t(82, 25, 'rem', A, 17, 'fm') },
  5: { que: 'Contenido, relleno, borde y margen: cuánto mide todo.', dibujo: o(12, 5, 96, 62, W, true) + r(22, 13, 76, 46, C) + r(29, 20, 62, 32, B) + r(39, 28, 42, 16, A) },
  6: { que: 'Colores que combinan, degradados e imágenes de fondo.', dibujo: c(46, 29, 20, A) + c(74, 29, 20, B, 'style="mix-blend-mode:screen"') + c(60, 47, 20, D, 'style="mix-blend-mode:screen"') },
  7: { que: 'Letras, tamaños y espacios para que se lea bien.', dibujo: l('M10 54H110M10 25H110', D, 2) + t(58, 54, 'Aa', W, 48) + l('M98 25V54M94 29l4-4 4 4M94 50l4 4 4-4', A, 2.5) },
  8: { que: 'Cómo se colocan los elementos solos y cómo sacarlos de su sitio.', dibujo: r(18, 8, 62, 14, G) + o(18, 28, 62, 14, W, true) + r(18, 48, 62, 14, G) + r(40, 24, 62, 18, A) },
  9: { que: 'Repartir el espacio en una fila o en una columna.', dibujo: o(8, 12, 104, 40, C, false, 7) + r(14, 18, 18, 28, A) + r(37, 18, 26, 28, B) + r(68, 18, 38, 28, D) + l('M14 61H104M99 57l5 4-5 4', W, 2.5) },
  10: { que: 'Filas y columnas a la vez, con zonas que se nombran.', dibujo: r(12, 7, 96, 14, A) + r(12, 25, 28, 40, B) + r(44, 25, 30, 18, D) + r(78, 25, 30, 18, D) + r(44, 47, 64, 18, C) },
  11: { que: 'Páginas completas uniendo las dos formas de maquetar.', dibujo: o(12, 5, 96, 62, W) + r(18, 11, 84, 9, A, 3) + r(18, 25, 18, 36, G, 3) + [0, 1, 2].map((i) => r(41 + i * 21, 25, 18, 21, i === 1 ? B : C, 3)).join('') + r(41, 51, 60, 10, G, 3) },
  12: { que: 'Una sola página que se ve bien en el teléfono y en la pantalla grande.', dibujo: o(8, 8, 70, 44, D) + r(15, 15, 16, 30, A, 3) + r(35, 15, 16, 30, B, 3) + r(55, 15, 16, 30, C, 3) + l('M32 61H54', D) + o(87, 14, 25, 46, W, false, 6) + r(92, 20, 15, 9, A, 2) + r(92, 32, 15, 9, B, 2) + r(92, 44, 15, 9, C, 2) },
  13: { que: 'Mensajes y menús que siguen al elemento que los abre.', dibujo: r(34, 46, 52, 18, A, 9) + `<path d="M22 8h76a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H67l-7 8-7-8H22a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5z" fill="${C}"/>` + l('M28 17H92M28 24H70', '#04213f', 3) },
  14: { que: 'Sombras, filtros, recortes y mezclas.', dibujo: r(29, 21, 50, 42, G, 9) + r(20, 11, 50, 42, D, 9) + `<path d="M91 14l6 12 13 2-10 9 3 13-12-6-12 6 3-13-10-9 13-2z" fill="${B}"/>` },
  15: { que: 'Girar, mover y agrandar, y pasar de un estado a otro con suavidad.', dibujo: o(20, 18, 36, 36, W, true) + `<g transform="rotate(24 82 36)">${r(64, 18, 36, 36, A, 6)}</g>` + l('M40 11Q58 2 74 9M68 5l6 4-5 6', C, 2.5) },
  16: { que: 'Movimiento por pasos, con su ritmo.', dibujo: l('M10 60Q36-14 60 42T110 24', D, 2) + c(14, 50, 5, A, 'opacity=".35"') + c(31, 22, 6, A, 'opacity=".55"') + c(53, 29, 7, A, 'opacity=".75"') + c(82, 53, 9, A) },
  17: { que: 'Efectos al bajar por la página y al cambiar de una vista a otra.', dibujo: o(16, 6, 74, 60, D) + r(24, 14, 50, 13, A) + r(24, 32, 50, 13, B) + r(24, 50, 50, 10, C) + r(80, 14, 5, 22, W, 2.5) + l('M103 16V56M97 50l6 6 6-6', W) },
  18: { que: 'Botones, tarjetas, menús y ventanas, listos para usar.', dibujo: r(10, 10, 46, 20, A, 10) + r(10, 42, 40, 20, C, 10) + c(40, 52, 7, '#04213f') + r(66, 10, 44, 52, D, 7) + r(71, 15, 34, 20, B, 4) + l('M73 43H102M73 52H92', '#04213f', 3) },
  19: { que: 'Que cualquiera pueda usar tu página, también con teclado.', dibujo: r(18, 23, 54, 26, A, 13) + o(11, 16, 68, 40, B, false, 20) + c(98, 36, 13, W) + '<path d="M98 23a13 13 0 0 1 0 26z" fill="#04213f"/>' },
  20: { que: 'BEM, ITCSS, utilidades y otras formas de poner nombres y orden.', dibujo: r(44, 6, 32, 16, B) + l('M60 22V34M26 46V34H94V46M60 34V46', W, 2.5) + r(10, 46, 32, 18, A) + r(46, 46, 28, 18, C) + r(78, 46, 32, 18, D) },
  21: { que: 'Capas, archivos y ámbitos para que el CSS no se enrede.', dibujo: [[44, D], [30, C], [16, A]].map(([y, f]) => `<path d="M60 ${y as number - 12}l46 16-46 16-46-16z" fill="${f}" stroke="#04213f" stroke-width="2"/>`).join('') },
  22: { que: 'Sass, PostCSS, Tailwind y lo que aporta cada una.', dibujo: o(8, 18, 38, 36, A) + t(27, 41, 'scss', A, 14, 'fm') + l('M53 36H67M62 31l5 5-5 5', W) + r(74, 18, 38, 36, C) + t(93, 41, 'css', '#04213f', 15, 'fm') },
  23: { que: 'El recorrido del código hasta que se ve en la pantalla.', dibujo: c(20, 18, 6, A) + c(11, 46, 6, A) + c(29, 46, 6, A) + l('M18 23 13 40M22 23l5 17', A, 2) + l('M39 34h8M44 30l4 4-4 4M77 34h8M82 30l4 4-4 4', W, 2) + o(53, 18, 20, 14, B, false, 2) + o(53, 38, 20, 14, B, false, 2) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => r(91 + (i % 3) * 8, 23 + (i / 3 | 0) * 8, 7, 7, [C, D, A][(i * 2) % 3], 1)).join('') },
  24: { que: 'Páginas que cargan antes y se mueven sin tirones.', dibujo: l('M18 58A42 42 0 0 1 39 21.600', A, 9) + l('M46 18.500A42 42 0 0 1 74 18.500', B, 9) + l('M81 21.600A42 42 0 0 1 102 58', C, 9) + l('M60 58 84 38', W, 4) + c(60, 58, 6, W) },
  25: { que: 'Encontrar por qué algo no se ve como esperabas.', dibujo: r(12, 10, 60, 11, G) + r(12, 28, 42, 11, A) + r(12, 46, 52, 11, G) + c(72, 34, 19, '#0a3d6bcc', `stroke="${B}" stroke-width="4"`) + l('M86 48l17 16', B, 7) + t(72, 42, '?', W, 23) },
};
