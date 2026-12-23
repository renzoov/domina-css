/** Media ponderada como la proponía el borrador de 1994. El lector quiere 44 px, azul y Georgia; el autor, 24 px, rojo y Helvetica. */
export function mezclar(lector: number) {
  const p = lector / 100, media = (a: number, b: number) => a * p + b * (1 - p);
  const color = `rgb(${[[20, 200], [70, 30], [200, 40]].map(([a, b]) => Math.round(media(a, b))).join(', ')})`;
  return { tam: Math.round(media(44, 24) * 10) / 10, color, letra: lector >= 50 ? 'Georgia' : 'Helvetica', empate: lector === 50 };
}
