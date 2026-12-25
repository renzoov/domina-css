// Las fichas descargables: una por sección. Las ideas y el dibujo salen del resumen de cada lección; el código, de su primer bloque corto.
// Aquí solo se escribe el código de las lecciones que no tienen uno que sirva para copiar. '' es «sin código».
import { getCollection } from 'astro:content';
import { lineas, type Seccion } from './temario';
import { leerFichas, type FichaLeida } from '../util/fichas';

const CODIGO: Record<string, string> = {
  'accesibilidad/el-orden-visual-frente-al-del-teclado': '/* Solo cambia el dibujo, no el teclado */\n.foto { order: -1; }',
  'accesibilidad/ocultar-bien': '.solo-lector {\n  position: absolute;\n  clip-path: inset(50%);\n  width: 1px; height: 1px;\n  overflow: hidden; white-space: nowrap;\n}',
  'accesibilidad/contraste-y-tamano-del-texto': 'body { font-size: 1rem; }\nh1 { font-size: clamp(1.8rem, 1.2rem + 3vw, 3rem); }',
  'animaciones/keyframes': '@keyframes latir {\n  50% { scale: 1.2; }\n}\n.corazon {\n  animation: latir 1s ease-in-out infinite;\n}',
  'animaciones/movimiento-con-sentido-y-cuando-no-animar': 'h1 { animation: subir 0.3s backwards; }\n@keyframes subir { from { translate: 0 12px; } }',
  'arquitecturas-css/atomic-css-y-las-utilidades': '.p-4 { padding: 1rem; }\n.fondo-cielo { background: lightblue; }\n.redondo { border-radius: 12px; }',
  'arquitecturas-css/cube-css': '.pila > * + * { margin-top: 1rem; }\n.tarjeta[data-tipo="oferta"] { background: gold; }',
  'arquitecturas-css/oocss': '.boton { padding: 10px 20px; border-radius: 99px; }\n.piel-oro { background: gold; color: black; }',
  'cascada-especificidad-y-herencia/capas': '@layer base, piezas, utilidades;\n\n@layer piezas {\n  .boton { background: gold; }\n}',
  'cascada-especificidad-y-herencia/especificidad-sin-calculadora': '#menu a { }    /* 1-0-1 */\n.menu a { }    /* 0-1-1 */\n:where(.menu) a { }    /* 0-0-1 */',
  'cascada-especificidad-y-herencia/quien-gana': '.boton { background: gold; }\n.boton { background: teal; }  /* gana: va después */',
  'antes-de-empezar/por-que-css-no-da-errores': '.nota {\n  colr: red;      /* se salta: mal escrita */\n  margin: 20;     /* se salta: falta la unidad */\n  padding: 16px;  /* se aplica */\n}',
  'color-y-fondos/degradados': 'background: linear-gradient(in oklch, teal, gold);\nbackground: radial-gradient(circle, gold, tomato);\nbackground: conic-gradient(teal 25%, gold 0);',
  'color-y-fondos/fondos-e-imagenes': '.portada {\n  background: url("pan.jpg") center / cover;\n}',
  'color-y-fondos/nombres-hex-rgb-y-hsl': 'color: tomato;\ncolor: #ff6347;\ncolor: rgb(255 99 71);\ncolor: hsl(9 100% 64%);',
  'color-y-fondos/transparencia-y-currentcolor': '.caja { background: rgb(4 33 63 / 70%); }\n.icono { border: 2px solid currentColor; }',
  'componentes-reales/cursor-seleccion-de-texto-y-eventos-del-puntero': '.adorno { pointer-events: none; }\n.codigo { user-select: all; }\n.mapa { touch-action: none; }',
  'componentes-reales/el-select-personalizable': 'select, ::picker(select) {\n  appearance: base-select;\n}',
  'componentes-reales/estilos-para-imprimir': '@media print {\n  nav, video { display: none; }\n  figure { break-inside: avoid; }\n  h2 { break-after: avoid; }\n}',
  'componentes-reales/formularios': 'form { accent-color: coral; }\ninput, textarea { font: inherit; }\ntextarea { field-sizing: content; }',
  'depurar-css/los-fallos-mas-comunes-y-su-causa': '',
  'diseno-adaptable/consultas-de-estilo': '@container style(--tema: noche) {\n  .tarjeta { background: navy; color: white; }\n}',
  'diseno-adaptable/container-queries': '.hueco { container-type: inline-size; }\n@container (width > 25rem) {\n  .tarjeta { display: flex; }\n}',
  'diseno-adaptable/unidades-de-contenedor': '.hueco { container-type: inline-size; }\n.titulo { font-size: clamp(1rem, 6cqi, 2rem); }',
  'efectos-visuales/recortar': 'clip-path: circle(40%);\nclip-path: inset(10px round 12px);\nclip-path: polygon(50% 0, 100% 100%, 0 100%);',
  'efectos-visuales/sombras': '/* a los lados, abajo, desenfoque, tamaño */\nbox-shadow: 0 8px 16px -4px #04213f40;\nfilter: drop-shadow(0 4px 6px #04213f40);',
  'efectos-visuales/filtros-y-backdrop-filter': '.agotado { filter: grayscale(1) opacity(0.5); }\n.cristal { backdrop-filter: blur(8px); }',
  'efectos-visuales/texto-alrededor-de-una-forma': '.foto {\n  float: left;\n  shape-outside: circle();\n  shape-margin: 16px;\n}',
  'flexbox/alinear-en-el-eje-cruzado': '.fila { display: flex; align-items: center; }\n.uno { align-self: flex-end; }',
  'flexbox/centrar-cualquier-cosa': '.caja {\n  display: grid;\n  place-items: center;\n  min-height: 200px;\n}',
  'flexbox/flex-grow': '.buscador { flex-grow: 1; }\n.iguales > * { flex: 1; }',
  'flexbox/gap-y-margenes-automaticos': '.barra { display: flex; gap: 16px; }\n.salir { margin-left: auto; }',
  'flexbox/la-idea': '.fila { display: flex; }',
  'flexbox/los-dos-ejes-y-flex-direction': '.columna {\n  display: flex;\n  flex-direction: column;\n}',
  'flexbox/por-que-un-elemento-no-se-encoge': '.texto {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}',
  'flexbox/orden-visual-y-accesibilidad': '.adorno { order: -1; }',
  'la-caja/propiedades-logicas': '.caja {\n  margin-inline: auto;   /* a los lados */\n  padding-block: 20px;   /* arriba y abajo */\n}',
  'flexbox/saltar-de-linea': '.etiquetas {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n}',
  'flexbox-y-grid-en-la-practica/una-barra-superior-que-no-se-rompe': '.barra {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px 16px;\n}',
  'flexbox-y-grid-en-la-practica/una-galeria-que-se-acomoda-sola': '.galeria {\n  display: grid;\n  gap: 16px;\n  grid-template-columns:\n  repeat(auto-fill, minmax(min(200px, 100%), 1fr));\n}',
  'flujo-y-posicion/display': '.enlace { display: inline-block; }\n.menu { display: flex; }\n.pagina { display: grid; }\n.fuera { display: none; }',
  'flujo-y-posicion/la-capa-superior': 'dialog::backdrop { background: rgb(0 0 0 / 60%); }\n[popover]:popover-open { display: grid; }',
  'grid/alinear': '.cuadricula {\n  justify-items: start;   /* a lo ancho */\n  align-items: center;    /* a lo alto */\n  justify-content: center; /* las columnas */\n}',
  'grid/auto-fit-y-auto-fill': '.galeria {\n  display: grid;\n  grid-template-columns:\n  repeat(auto-fill, minmax(min(200px, 100%), 1fr));\n}',
  'grid/areas-con-nombre': '.pagina {\n  grid-template-areas:\n    "cabeza cabeza"\n    "menu   carta";\n}\nheader { grid-area: cabeza; }',
  'grid/fr': 'grid-template-columns: 1fr 1fr;\ngrid-template-columns: 1fr 2fr;\ngrid-template-columns: 200px 1fr;',
  'grid/mamposteria': '.fotos {\n  display: grid-lanes;\n  grid-template-columns:\n    repeat(auto-fill, minmax(12rem, 1fr));\n}',
  'grid/subgrid': '.tarjeta {\n  display: grid;\n  grid-row: span 3;\n  grid-template-rows: subgrid;\n}',
  'herramientas/baseline-y-supports': 'height: 100vh;    /* para todos */\nheight: 100dvh;   /* si lo entiende */\n\n@supports (display: grid-lanes) { }',
  'herramientas/sass-hoy': '@use "colores";\n.boton { background: colores.$oro; }',
  'la-caja/desaparecer': '.a { display: none; }       /* no está */\n.b { visibility: hidden; }  /* deja su hueco */\n.c { opacity: 0; }          /* está y se pulsa */',
  'la-caja/relleno-borde-y-margen': 'padding: 12px 20px;   /* arriba-abajo, lados */\nborder: 2px solid teal;\nmargin: 0 auto 24px;  /* arriba, lados, abajo */',
  'organizar-el-css/css-en-componentes-web': ':host { display: block; }\n::slotted(img) { border-radius: 12px; }\n\n/* desde fuera */\nmi-carta::part(boton) { background: gold; }',
  'organizar-el-css/tokens-de-diseno-y-temas': ':root { --oro: #ffd84d; --fondo: var(--oro); }\n[data-tema="noche"] { --fondo: #8fb8ff; }\n.boton { background: var(--fondo); }',
  'organizar-el-css/un-reinicio-moderno': '*, ::before, ::after { box-sizing: border-box; }\n* { margin: 0; }\nimg, video { display: block; max-width: 100%; }\ninput, button, select { font: inherit; }',
  'rendimiento/animar-sin-trabar-la-pagina': '.panel { transition: translate 0.3s, opacity 0.3s; }',
  'rendimiento/css-que-bloquea-la-carga': '<link rel="stylesheet"\n      href="papel.css" media="print">',
  'rendimiento/evitar-saltos-de-diseno': 'img { max-width: 100%; height: auto; }\n.anuncio { min-height: 250px; }',
  'scroll-y-transiciones-de-vista/desplazamiento-suave-y-scroll-snap': '.carrusel {\n  overflow-x: auto;\n  scroll-snap-type: x mandatory;\n}\n.foto { scroll-snap-align: center; }',
  'selectores/pseudo-elementos': '.nuevo::before { content: "★ "; color: orange; }\nli::marker { color: teal; }',
  'selectores/tipo-clase-e-id': 'p { }        /* etiqueta */\n.plato { }   /* clase */\n#titulo { }  /* id */',
  'tipografia/interlineado-y-medida': '.articulo {\n  max-width: 65ch;\n  line-height: 1.6;\n}',
  'transformaciones-y-transiciones/animar-al-aparecer': '.aviso {\n  transition: opacity 0.3s;\n  @starting-style { opacity: 0; }\n}',
  'transformaciones-y-transiciones/animar-display-y-la-altura-automatica': '.menu {\n  opacity: 0; display: none;\n  transition: 0.3s allow-discrete;\n  transition-property: opacity, display;\n}\n.menu.abierto { opacity: 1; display: block; }',
  'transformaciones-y-transiciones/curvas-de-aceleracion-y-linear': 'transition: translate 0.3s ease-out;\ntransition: scale 0.4s cubic-bezier(.2, 1.6, .4, 1);',
  'transformaciones-y-transiciones/mover-rotar-escalar-e-inclinar': 'translate: 20px 10px;\nrotate: 20deg;\nscale: 1.3;\ntransform: skewX(-20deg);',
  'transformaciones-y-transiciones/transformaciones-en-3d': '.escena { perspective: 900px; }\n.carta { transform-style: preserve-3d; }\n.carta.girada { rotate: y 180deg; }\n.cara { backface-visibility: hidden; }',
  'transformaciones-y-transiciones/transiciones': '.boton { transition: background 0.2s ease-out; }\n.boton:hover { background: orange; }',
  'valores-unidades-y-variables/porcentajes': '.mitad { width: 50%; }    /* del ancho del padre */\n.alto { height: 100%; }   /* del alto del padre */',
  'valores-unidades-y-variables/px-em-y-rem': 'html { font-size: 100%; }\nh1 { font-size: 2rem; }\n.boton { padding: 0.6em 1.2em; }\n.caja { border: 2px solid; }',
  'valores-unidades-y-variables/variables': ':root { --color: teal; }\n.boton { background: var(--color, navy); }\n.oferta { --color: crimson; }',
};

/** Lo más larga que puede ser una línea de código sin partirse en el papel */
const LARGO = 52;
export interface Apunte { n: number; titulo: string; url: string; ideas: string[]; dibujo?: FichaLeida; /** Resumen con gráfica propia */ propio?: 'cascada' | 'caja' | 'crecer'; codigo: string; html: boolean }
const textos = new Map((await getCollection('lecciones')).map((e) => [e.id, e.body ?? '']));
for (const id in CODIGO) if (!textos.has(id)) throw new Error(`Ficha: no existe la lección «${id}»`);

function corto(texto: string): string {
  const cabe = (c: string) => { const l = c.split('\n'); return l.length <= 7 && l.every((x) => x.length <= LARGO); };
  const todos = [...texto.matchAll(/^```(css|html)[^\n]*\n([\s\S]*?)^```/gm)].map((m) => ({ tipo: m[1], c: m[2].trimEnd() })).filter((x) => cabe(x.c));
  return (todos.find((x) => x.tipo === 'css') ?? todos[0])?.c ?? '';
}
function apuntes(s: Seccion): Apunte[] {
  return s.lecciones.filter((l) => l.publicada && !l.reto).map((l) => {
    const texto = textos.get(l.id)!, resumen = /<Resumen>([\s\S]*?)<\/Resumen>/.exec(texto)?.[1] ?? '';
    const ideas = [...resumen.matchAll(/^- (.+)$/gm)].map((m) => m[1].trim());
    if (!ideas.length) throw new Error(`Ficha: «${l.id}» no tiene ideas en su resumen`);
    const codigo = CODIGO[l.id] ?? corto(texto);
    const larga = codigo.split('\n').find((x) => x.length > LARGO);
    if (larga) throw new Error(`Ficha: en «${l.id}» no cabe «${larga}»`);
    return { n: l.n, titulo: l.titulo, url: l.url, ideas, dibujo: leerFichas(texto).find((f) => f.slot === 'dibujo'), propio: /<Resumenes de="(\w+)"/.exec(resumen)?.[1] as Apunte['propio'], codigo, html: codigo.startsWith('<') };
  });
}
/** La sección 0 es historia: no tiene nada que consultar mientras se escribe CSS. */
export const fichas = lineas.flatMap((l, k) => l.secciones.map((s) => ({ k, linea: l, seccion: s }))).filter((x) => x.seccion.n > 0 && x.seccion.lecciones.some((l) => l.publicada)).map((x) => ({ ...x, pdf: pdf(x.seccion.slug), apuntes: apuntes(x.seccion) }));
export function pdf(slug: string) { return `/fichas/domina-css-${slug}.pdf`; }
