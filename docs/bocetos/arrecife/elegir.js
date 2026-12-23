// Aplica la paleta y la letra de la dirección (?p=1&t=1) y pone los selectores abajo.
const Q = new URLSearchParams(location.search), nP = Math.min(PALETAS.length, Math.max(1, +Q.get('p') || 1)), nT = Math.min(LETRAS.length, Math.max(1, +Q.get('t') || 1)), P = PALETAS[nP - 1], L = LETRAS[nT - 1];
document.write(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${L.u}&display=swap">`);
{ const r = document.documentElement.style; for (const [k, v] of Object.entries(P)) if (typeof v === 'string' && v[0] === '#') r.setProperty('--' + k, v); r.setProperty('--fh', `"${L.h}",sans-serif`); r.setProperty('--fw', L.w); r.setProperty('--ft', `"${L.x}",sans-serif`); r.setProperty('--fm', `"${L.m}",monospace`); r.setProperty('--t', L.t); }
function barra() {
  const nL = Math.min(LOGOS.length, +Q.get('l') || 0); // con ?l=1 se prueban los logos
  if (nL) { document.querySelector('.marca svg').innerHTML = LOGOS[nL - 1].s; document.head.insertAdjacentHTML('beforeend', `<link rel="icon" href="${fav(nL - 1)}">`); }
  const c = document.querySelector('.ctl'), op = (l, n) => l.map((o, i) => `<option value="${i + 1}"${i + 1 === n ? ' selected' : ''}>${i + 1}. ${o.n}</option>`).join('');
  c.setAttribute('aria-label', 'Elegir paleta y letra');
  c.innerHTML = `<a href="index.html">Todas</a><label>Paleta <select data-q="p">${op(PALETAS, nP)}</select></label><label>Letra <select data-q="t">${op(LETRAS, nT)}</select></label><a href="#" data-v="p">Portada</a><a href="#leccion" data-v="l">Lección</a>`;
  if (nL) c.innerHTML = `<a href="../logos/index.html">Todos</a><label>Logo <select data-q="l">${op(LOGOS, nL)}</select></label><a href="#" data-v="p">Portada</a><a href="#leccion" data-v="l">Lección</a>`;
  document.head.insertAdjacentHTML('beforeend', '<style>.ctl label{display:flex;align-items:center;gap:6px;padding:0 6px}.ctl select{font:inherit;min-height:40px;padding:4px 8px;border:1px solid #999;border-radius:8px;background:#222;color:#fff}@media(max-width:700px){.ctl{flex-wrap:wrap;justify-content:center;width:calc(100% - 16px);border-radius:16px;font-size:13px}.ctl a{padding:9px 10px}}</style>');
  const marca = () => c.querySelectorAll('[data-v]').forEach((a) => (a.dataset.v === 'l') === (location.hash === '#leccion') ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); addEventListener('hashchange', marca); marca();
  // Al cambiar se recarga en el mismo punto de la página.
  c.onchange = (e) => { Q.set(e.target.dataset.q, e.target.value); sessionStorage.y = scrollY; location.replace(`?${Q}${location.hash}`); };
  const y = +sessionStorage.y; delete sessionStorage.y; if (y) document.fonts.ready.then(() => scrollTo(0, y));
}
