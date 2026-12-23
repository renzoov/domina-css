// Colorea HTML y CSS sin depender de nada. Sirve al compilar y también en el navegador.
export const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const marca = (clase: string, s: string) => s.split('\n').map((l) => (l ? `<span class="${clase}">${escapar(l)}</span>` : '')).join('\n');

/** Clases: se = selector, pr = propiedad, va = valor, co = comentario, ar = regla con @. */
export function resaltarCss(css: string): string {
  let html = '';
  const TROZO = /(\/\*[\s\S]*?(?:\*\/|$))|(@[\w-]+)([^{;}]*)|([^{}/;]+?)(\s*)(?=\{)|([\w-]+)(\s*:\s*)([^;{}]+)/g;
  let i = 0;
  for (const m of css.matchAll(TROZO)) {
    html += escapar(css.slice(i, m.index));
    i = m.index + m[0].length;
    if (m[1]) html += marca('co', m[1]);
    else if (m[2]) html += marca('ar', m[2]) + escapar(m[3]);
    else if (m[4]) html += marca('se', m[4]) + m[5];
    else html += marca('pr', m[6]) + m[7] + marca('va', m[8]);
  }
  return html + escapar(css.slice(i));
}
export function resaltarHtml(h: string): string {
  let html = '';
  let i = 0;
  for (const m of h.matchAll(/(<!--[\s\S]*?-->)|(<\/?)([\w-]+)((?:\s+[\w-]+(?:="[^"]*")?)*)(\s*\/?>)/g)) {
    html += escapar(h.slice(i, m.index));
    i = m.index + m[0].length;
    if (m[1]) html += marca('co', m[1]);
    else html += escapar(m[2]) + marca('se', m[3]) + m[4].replace(/([\w-]+)(?:(=)("[^"]*"))?/g, (_, a, b, c) => marca('pr', a) + (b ? '=' + marca('va', c) : '')) + escapar(m[5]);
  }
  return html + escapar(h.slice(i));
}
/** Texto corto con `código`, **negrita** y nada más. */
export const enLinea = (t: string) => escapar(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
