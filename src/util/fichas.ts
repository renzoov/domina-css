// Lee las fichas visuales (<Ficha … />) del texto de una lección. Se escriben una vez, en la lección, y el atlas las toma de ahí.
export interface Valor { v: string; css: string; nota?: string; html?: string; describe?: string }
export interface FichaLeida { html: string; base?: string; valores: Valor[]; fondo?: string; ancha?: boolean; slot?: string }

/** Dónde se cierra la llave que se abre en «i», sin contar las que van dentro de textos. */
function cierre(t: string, i: number): number {
  let hondo = 0, comilla = '';
  for (let k = i; k < t.length; k++) {
    const c = t[k];
    if (comilla) { if (c === '\\') k++; else if (c === comilla) comilla = ''; }
    else if ('"\'`'.includes(c)) comilla = c;
    else if (c === '{') hondo++;
    else if (c === '}' && !--hondo) return k;
  }
  throw new Error(`Ficha sin cerrar: ${t.slice(i, i + 80)}`);
}

export function leerFichas(texto: string): FichaLeida[] {
  // Los textos que la lección comparte entre varias piezas: export const foto = `…`;
  const comunes = [...texto.matchAll(/^export const (\w+) = (`[^`]*`);/gm)].map((m) => `const ${m[1]}=${m[2]};`).join('');
  // Solo se evalúa el contenido del propio curso, y solo al compilar
  const vale = (codigo: string) => new Function(`${comunes}return (${codigo})`)();
  const fichas: FichaLeida[] = [];
  for (let i = texto.indexOf('<Ficha'); i >= 0; i = texto.indexOf('<Ficha', i + 6)) {
    const p: Record<string, unknown> = {};
    let j = i + 6;
    for (;;) {
      while (/\s/.test(texto[j])) j++;
      const nombre = /^[\w-]+/.exec(texto.slice(j, j + 40))?.[0];
      if (!nombre) break;
      j += nombre.length;
      if (texto[j] !== '=') { p[nombre] = true; continue; }
      const abre = texto[++j], fin = abre === '{' ? cierre(texto, j) : texto.indexOf(abre, j + 1), dentro = texto.slice(j + 1, fin);
      p[nombre] = abre === '{' ? vale(dentro) : dentro;
      j = fin + 1;
    }
    fichas.push(p as unknown as FichaLeida);
  }
  return fichas;
}
