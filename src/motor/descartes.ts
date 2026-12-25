// Lo que el navegador descarta en silencio. Él no avisa, así que se lee el texto escrito y se le pregunta
// una por una si entiende cada declaración (`CSS.supports`).

export interface Descarte { linea: number; texto: string; /** Explicación, en HTML ya escapado */ porque: string }

const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cod = (s: string) => `<code>${escapar(s)}</code>`;

// La misma hoja se analiza en cada tecla: cada pregunta al navegador se hace una sola vez
const respuestas = new Map<string, boolean>();
function admite(a: string, b?: string): boolean {
  const clave = b === undefined ? a : `${a}:${b}`;
  let r = respuestas.get(clave);
  if (r === undefined) respuestas.set(clave, (r = b === undefined ? CSS.supports(a) : CSS.supports(a, b)));
  return r;
}

let conocidas: string[] | undefined;
const propiedades = () => {
  if (conocidas) return conocidas;
  const e = document.documentElement.style;
  const nombres = new Set<string>();
  for (const k in e) if (typeof (e as any)[k] === 'string' && k !== 'cssText' && !/^(webkit|moz|ms)/i.test(k)) nombres.add(k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()));
  return (conocidas = [...nombres]);
};
/** Cuántas letras hay que cambiar para pasar de una palabra a otra; cruzar dos letras cuenta como una. */
function distancia(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
const parecida = (p: string) => propiedades().map((x) => [distancia(p, x), x] as const).filter(([n]) => n <= 2).sort((a, b) => a[0] - b[0])[0]?.[1];

// Dentro de estas reglas no hay propiedades normales, sino descriptores propios.
const APARTE = /^@(font-face|property|counter-style|font-palette-values|view-transition|page)\b/i;
const CON_REGLAS = /^@(media|supports|layer|container|scope|starting-style)\b/i;

export function descartes(css: string): Descarte[] {
  const r: Descarte[] = [];
  const linea = (i: number) => css.slice(0, i).split('\n').length;
  const pila: string[] = [];
  let trozo = '', inicio = 0, i = 0;
  const vacia = () => { trozo = ''; inicio = i + 1; };
  const declaracion = () => {
    const t = trozo.trim();
    const donde = linea(inicio + (trozo.length - trozo.trimStart().length));
    if (!t || t.startsWith('@')) return;
    const m = t.match(/^([\w-]+)\s*:\s*([\s\S]*)$/);
    if (!m) return void r.push({ linea: donde, texto: t, porque: 'le faltan los dos puntos entre la propiedad y el valor' });
    const [, propiedad, valor] = m;
    if (propiedad.startsWith('--')) return;
    const limpio = valor.replace(/\s*!\s*important\s*$/i, '').trim();
    const salto = valor.match(/\n\s*([\w-]+)\s*:/);
    if (salto) r.push({ linea: donde, texto: t.split('\n')[0], porque: `falta un punto y coma al final. Por eso también se pierde ${cod(salto[1])}` });
    else if (!limpio) r.push({ linea: donde, texto: t, porque: 'no tiene valor' });
    else if (!admite(propiedad, 'inherit')) {
      const p = parecida(propiedad.toLowerCase());
      r.push({ linea: donde, texto: t, porque: `la propiedad ${cod(propiedad)} no existe en este navegador${p ? `. ¿Querías escribir ${cod(p)}?` : ''}` });
    } else if (!/\b(var|env|attr)\(/.test(limpio) && !admite(propiedad, limpio)) {
      const n = limpio.match(/^-?[\d.]+$/);
      r.push({ linea: donde, texto: t, porque: n && admite(propiedad, `${limpio}px`) ? `al número le falta la unidad, por ejemplo ${cod(`${limpio}px`)}` : `${cod(limpio)} no es un valor de ${cod(propiedad)}` });
    }
  };
  for (; i < css.length; i++) {
    const c = css[i];
    if (c === '/' && css[i + 1] === '*') {
      const fin = css.indexOf('*/', i + 2);
      const hasta = fin < 0 ? css.length : fin + 2;
      // Los comentarios se cambian por espacios: las líneas siguen contando igual
      trozo += css.slice(i, hasta).replace(/[^\n]/g, ' ');
      if (fin < 0) { r.push({ linea: linea(i), texto: '/*', porque: 'el comentario no se cierra, y se traga todo lo que sigue' }); return r; }
      i = hasta - 1;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < css.length && css[j] !== c && css[j] !== '\n') j += css[j] === '\\' ? 2 : 1;
      trozo += css.slice(i, j + 1);
      i = j;
    } else if (c === '(') {
      // Un paréntesis sin cerrar no pasa de su línea; los de if() sí ocupan varias
      let n = 0, j = i;
      const varias = /\bif$/.test(trozo);
      for (; j < css.length && (varias ? css[j] !== '}' : css[j] !== '\n'); j++) { if (css[j] === '(') n++; else if (css[j] === ')' && !--n) break; }
      trozo += css.slice(i, j + 1);
      i = j;
    } else if (c === '{') {
      const s = trozo.trim();
      const donde = linea(inicio + (trozo.length - trozo.trimStart().length));
      const cuadros = pila.some((x) => /^@(-webkit-)?keyframes/i.test(x));
      if (!s.startsWith('@') && !cuadros && !pila.length && !admite(`selector(:is(${s}))`) && !/::/.test(s)) r.push({ linea: donde, texto: s || '{', porque: s ? 'ese selector no es válido, y se pierde la regla entera' : 'falta el selector antes de la llave' });
      pila.push(s);
      vacia();
    } else if (c === '}') {
      const dentro = pila.at(-1);
      if (dentro === undefined) r.push({ linea: linea(i), texto: '}', porque: 'sobra una llave de cierre' });
      else if (!APARTE.test(dentro) && !(CON_REGLAS.test(dentro) && pila.length === 1 && !trozo.trim())) declaracion();
      pila.pop();
      vacia();
    } else if (c === ';') {
      if (pila.length && !APARTE.test(pila.at(-1)!)) declaracion();
      vacia();
    } else trozo += c;
  }
  if (pila.length) r.push({ linea: linea(css.length), texto: '}', porque: 'falta cerrar una llave' });
  else if (trozo.trim() && !trozo.trim().startsWith('@')) r.push({ linea: linea(inicio), texto: trozo.trim().split('\n')[0], porque: 'está fuera de una regla: falta el selector con sus llaves' });
  return r;
}
