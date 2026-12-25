// Prepara la página de un proyecto para mirarla de una manera: con el ratón encima, impresa, en oscuro…
// Dentro de un marco aislado eso no se puede provocar, así que se cambia la condición del CSS por otra que se cumple o no.
import type { Vista } from '../content.config';
const SI = '(min-width: 0)', NO = '(max-width: 0)';
export function cssPara(css: string, { simula }: Pick<Vista, 'simula'>, midiendo: boolean): string {
  const hay = (x: Vista['simula'][number]) => simula.includes(x);
  let r = css;
  if (hay('encima')) r = r.replace(/:hover\b/g, '._encima');
  if (hay('foco')) r = r.replace(/:focus(-visible)?(?![\w-])/g, '._foco');
  if (hay('tocado')) r = r.replace(/:user-(in)?valid\b/g, ':$1valid');
  if (hay('impreso')) r = r.replace(/@media\s+print\b/gi, '@media all').replace(/@media\s+screen\b/gi, '@media not all');
  // Al medir, las preferencias de quien mira no cuentan: los dos marcos se comparan igual en cualquier computadora
  if (midiendo || hay('oscuro')) r = r.replace(/\(\s*prefers-color-scheme\s*:\s*(dark|light)\s*\)/gi, (_, q: string) => ((q.toLowerCase() === 'dark') === hay('oscuro') ? SI : NO));
  if (midiendo || hay('calma')) r = r.replace(/\(\s*prefers-reduced-motion\s*:\s*(reduce|no-preference)\s*\)/gi, (_, q: string) => ((q.toLowerCase() === 'reduce') === hay('calma') ? SI : NO));
  if (hay('oscuro')) r += '\n:root{color-scheme:dark!important}';
  if (midiendo) r += '\n*,*::before,*::after{animation-play-state:paused!important}';
  return r;
}
export function htmlPara(html: string, { pon }: Pick<Vista, 'pon'>): string {
  if (!Object.keys(pon).length) return html;
  const d = new DOMParser().parseFromString(html, 'text/html');
  for (const [sel, que] of Object.entries(pon)) for (const e of d.querySelectorAll(sel)) { if (que.startsWith('.')) e.classList.add(que.slice(1)); else e.setAttribute(que, ''); }
  return d.body.innerHTML;
}
