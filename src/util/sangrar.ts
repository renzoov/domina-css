// MDX quita los espacios al principio de cada línea en los textos de varias líneas. Aquí se vuelven a poner.
const poner = (texto: string, cambio: (l: string) => [antes: number, despues: number]) => {
  let nivel = 0;
  return texto.split('\n').map((l) => {
    const t = l.trim();
    const [antes, despues] = cambio(t);
    nivel = Math.max(0, nivel + antes);
    const r = t ? '  '.repeat(nivel) + t : '';
    nivel = Math.max(0, nivel + despues);
    return r;
  }).join('\n');
};
const cuantas = (l: string, r: RegExp) => (l.match(r) ?? []).length;
export const sangrarCss = (css: string) => poner(css, (l) => {
  const cierra = l.startsWith('}') ? 1 : 0;
  return [-cierra, cuantas(l, /\{(?!\{)/g) - cuantas(l, /(?<!\})\}/g) + cierra];
});
const SOLAS = /<(img|input|br|hr|meta|link|source|wbr)\b[^>]*>/gi;
export const sangrarHtml = (html: string) => poner(html, (l) => {
  const s = l.replace(SOLAS, '');
  const cierra = s.startsWith('</') ? 1 : 0;
  return [-cierra, cuantas(s, /<[a-z]/gi) - cuantas(s, /<\//g) + cierra];
});
