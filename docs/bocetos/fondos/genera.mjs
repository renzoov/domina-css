// Ocho fondos para las lecciones, puestos detrás de una lección real. Uso: node docs/bocetos/fondos/genera.mjs (con la web compilada)
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { servir } from '../../../pruebas/servidor.mjs';
const s = await servir(), nav = await chromium.launch(), p = await nav.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(s.base + '/el-lenguaje/la-caja/el-modelo-de-caja-y-box-sizing'); await p.waitForTimeout(1200);
let html = await p.evaluate(async () => {
  let css = ''; for (const l of document.querySelectorAll('link[rel=stylesheet]')) css += await (await fetch(l.href)).text();
  document.querySelectorAll('script,link').forEach((e) => e.remove());
  for (const i of document.images) { const b = await (await fetch(i.src)).blob(); i.removeAttribute('srcset'); i.src = await new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }); }
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  return '<!doctype html>' + document.documentElement.getHTML({ serializableShadowRoots: true }).replace(/^/, '<html lang="es">') + '</html>';
});
await nav.close(); s.cerrar?.();

// Números repetibles: el mismo boceto sale igual cada vez
let n = 7; const az = (a, b) => { n = (n * 16807) % 2147483647; return a + (n / 2147483647) * (b - a); };
const r1 = (v) => Math.round(v * 10) / 10;
const lienzo = (d, extra = '') => `<svg class="ll" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" ${extra}>${d}</svg>`;

const rayos = (op = 1) => `<div class="rayos" style="opacity:${op}">${[[6, 9, 17], [21, 5, 13], [34, 12, 9], [52, 7, 5], [66, 13, 1], [84, 6, -4]].map(([x, w, g], i) => `<i style="left:${x}%;width:${w}%;rotate:${g}deg;--t:${7 + i * 1.3}s;--d:-${i * 2}s"></i>`).join('')}</div>`;

const coral = (x, h, c, a = 1) => { let d = ''; const rama = (x0, y0, l, ang, g) => { const x1 = x0 + Math.cos(ang) * l, y1 = y0 - Math.sin(ang) * l; d += `<path d="M${r1(x0)} ${r1(y0)}L${r1(x1)} ${r1(y1)}" stroke-width="${r1(g)}"/>`; if (g > 6) { rama(x1, y1, l * az(.66, .82), ang + az(.3, .55), g * .72); rama(x1, y1, l * az(.66, .82), ang - az(.3, .55), g * .72); } }; rama(x, 1010, h, 1.57, h * .3); return `<g stroke="${c}" stroke-linecap="round" fill="none" opacity="${a}">${d}</g>`; };
const alga = (x, h, c, i) => { let d = `M${x} 1010`; for (let k = 1; k <= 6; k++) d += `Q${x + (k % 2 ? 26 : -26)} ${r1(1010 - h * (k - .5) / 6)} ${x} ${r1(1010 - h * k / 6)}`; return `<path class="alga" style="--t:${5 + i % 3}s;transform-origin:${x}px 1010px" d="${d}" stroke="${c}" stroke-width="15" stroke-linecap="round" fill="none"/>`; };
const abanico = (x, y, r, c) => `<g fill="${c}">${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i + .5) / 9; return `<ellipse cx="${r1(x + Math.cos(a) * r * .55)}" cy="${r1(y - Math.sin(a) * r * .55)}" rx="${r1(r * .5)}" ry="${r1(r * .12)}" transform="rotate(${r1(-a * 57.3)} ${r1(x + Math.cos(a) * r * .55)} ${r1(y - Math.sin(a) * r * .55)})"/>`; }).join('')}</g>`;
const arrecife = () => lienzo(`<path d="M0 860q200-70 420-20t460-10 420-10 300 0V1000H0Z" fill="#0b4a7c"/>${coral(150, 74, '#0f5f97')}${coral(1130, 66, '#0f5f97')}${alga(330, 250, '#0d6a86', 0)}${alga(372, 180, '#0d6a86', 1)}${alga(1420, 270, '#0d6a86', 2)}${alga(1464, 190, '#0d6a86', 0)}
<path d="M0 930q180-60 380-20t420 0 460-20 340 20V1000H0Z" fill="#083a63"/>${coral(520, 52, '#b4583f', .8)}${coral(1290, 60, '#b4583f', .8)}${coral(60, 50, '#a98a2e', .75)}${abanico(800, 960, 120, '#1a8f97')}${abanico(1540, 965, 130, '#a98a2e')}<path d="M0 972q260-34 560-8t560-6 480 6V1000H0Z" fill="#052a4c"/>`);

// Celdas redondeadas: la luz es lo que queda entre ellas
const caustica = () => { const N = 11, M = 9, P = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) P.push([(i + (j % 2) * .5 - .5) * 1700 / N + az(-46, 46), j * 1060 / M - 30 + az(-34, 34)]); const at = (i, j) => P[j * (N + 1) + i]; let d = 'M-60-60H1660V1060H-60Z';
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], cx = q.reduce((a, b) => a + b[0], 0) / 4, cy = q.reduce((a, b) => a + b[1], 0) / 4, k = az(.93, .99), c = q.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]), t = (a, b, f) => `${r1(a[0] + (b[0] - a[0]) * f)} ${r1(a[1] + (b[1] - a[1]) * f)}`; d += `M${t(c[0], c[1], .4)}`; for (let m = 0; m < 4; m++) { const a = c[m], b = c[(m + 1) % 4], e = c[(m + 2) % 4]; d += `L${t(a, b, .6)}Q${r1(b[0])} ${r1(b[1])} ${t(b, e, .4)}`; } d += 'Z'; }
  return `<div class="caus">${lienzo(`<path d="${d}" fill="#9be7ff" fill-rule="evenodd" opacity=".17"/>`)}</div>`; };

const burbujas = (cuantas = 30) => lienzo(Array.from({ length: cuantas }, (_, i) => { const x = r1(az(20, 1580)), y = r1(az(30, 970)), g = i % 3 === 0 ? az(26, 50) : az(6, 18), sg = ['{', '}', ';', '#', ':', '*', '@', '%', '&', '>'][(i / 3) % 10 | 0]; return `<g class="bu" style="--t:${r1(az(9, 17))}s;--d:-${r1(az(0, 12))}s"><circle cx="${x}" cy="${y}" r="${r1(g)}" fill="#8fdcff0f" stroke="#8fdcff" stroke-opacity=".34" stroke-width="2.5"/><path d="M${r1(x - g * .6)} ${r1(y - g * .15)}A${r1(g * .62)} ${r1(g * .62)} 0 0 1 ${r1(x - g * .1)} ${r1(y - g * .61)}" stroke="#fff" stroke-opacity=".4" stroke-width="2.5" fill="none" stroke-linecap="round"/>${g > 24 ? `<text x="${x}" y="${r1(y + g * .32)}" text-anchor="middle" font-family="Red Hat Mono Variable" font-weight="700" font-size="${r1(g * .95)}" fill="#ffdc5a" fill-opacity=".42">${sg.replace('&', '&amp;').replace('>', '&gt;')}</text>` : ''}</g>`; }).join(''));

const olas = () => lienzo([['#0c5c94', 150, 46], ['#0a4f83', 330, 40], ['#084272', 510, 44], ['#063660', 690, 38], ['#042a4e', 860, 34]].map(([c, y, a], i) => `<path class="ola" style="--t:${11 + i * 2}s;--d:-${i * 3}s" d="M-400 ${y}${Array.from({ length: 6 }, () => `q100 ${-a} 200 0t200 0`).join('')}V1010H-400Z" fill="${c}"/>`).join(''));

const curvas = () => lienzo([[330, 260, 1], [1240, 700, 1.25], [1480, 120, .7], [620, 900, .8]].map(([cx, cy, e]) => Array.from({ length: 8 }, (_, k) => { const R = (40 + k * 46) * e, N = 14, P = Array.from({ length: N }, (_, i) => { const a = i / N * 6.283, w = R * (1 + .16 * Math.sin(a * 3 + cx) + .09 * Math.cos(a * 5 + cy)); return [cx + Math.cos(a) * w * 1.35, cy + Math.sin(a) * w]; }); const m = (a, b) => [r1((a[0] + b[0]) / 2), r1((a[1] + b[1]) / 2)]; let d = `M${m(P[N - 1], P[0])}`; P.forEach((q, i) => { d += `Q${r1(q[0])} ${r1(q[1])} ${m(q, P[(i + 1) % N])}`; }); return `<path d="${d}Z" fill="#1f7fc0" fill-opacity=".045" stroke="#6ff5e2" stroke-opacity="${k % 4 ? .2 : .42}" stroke-width="${k % 4 ? 1.6 : 2.6}"/>`; }).join('')).join(''));

const pez = (x, y, e, c, a) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(e)})" opacity="${a}"><path d="M-30 0Q0-24 34 0Q0 24-30 0Z" fill="${c}"/><path d="M-26 0L-50-17Q-42 0-50 17Z" fill="${c}"/><circle cx="19" cy="-4" r="3.2" fill="#04213f"/></g>`;
const cardumen = () => lienzo([[430, 190, 17, '#2f8fd0', .36, 1.1], [1190, 470, 24, '#1f9fae', .4, 1.3], [380, 780, 15, '#c4664c', .36, 1.2]].map(([cx, cy, m, c, a, e], j) => `<g class="cd" style="--t:${16 + j * 4}s;--d:-${j * 5}s">${Array.from({ length: m }, (_, i) => { const t = i * 2.4, R = 34 * Math.sqrt(i); return pez(cx + Math.cos(t) * R * 2.1, cy + Math.sin(t) * R, e * az(.7, 1.15), c, a); }).join('')}</g>`).join(''));

const FONDOS = [
  ['Rayos de sol', 'La luz entra desde la superficie y se pierde al bajar', rayos()],
  ['Arrecife al fondo', 'Corales y algas asomando abajo, siempre a la vista', arrecife()],
  ['Reflejos del agua', 'La red de luz que se ve en el fondo de una piscina', caustica()],
  ['Burbujas con signos', 'Las mismas burbujas del 1994 de la portada', burbujas()],
  ['Olas en capas', 'El azul se oscurece por capas, como la profundidad', olas()],
  ['Mapa del fondo marino', 'Curvas de nivel, como en una carta de navegación', curvas()],
  ['Cardumen', 'Tres grupos de peces detrás del contenido', cardumen()],
  ['Todo junto', 'Rayos arriba, unas burbujas y el arrecife abajo', rayos(.8) + burbujas(15) + arrecife()],
];
const css = `
.fondo{position:fixed;inset:0 0 0 var(--lado);overflow:hidden;pointer-events:none;z-index:0}.fondo>div{position:absolute;inset:0;visibility:hidden}.fondo>div.on{visibility:visible}
.todo{isolation:isolate}.todo>.fondo{z-index:-1}.ll{position:absolute;inset:0;width:100%;height:100%}
.rayos{position:absolute;inset:0;mask:linear-gradient(#000,#000a 45%,#0000 92%)}.rayos i{position:absolute;top:-12%;height:125%;transform-origin:50% 0;background:linear-gradient(90deg,#0000,#9be7ff2e 30%,#9be7ff2e 70%,#0000);animation:rayo var(--t) var(--d) ease-in-out infinite alternate}
.caus{position:absolute;inset:-6%;animation:vaiven 14s ease-in-out infinite alternate}
.alga{animation:mece var(--t) ease-in-out infinite alternate}.bu{animation:sube var(--t) var(--d) ease-in-out infinite alternate}.ola{animation:ola var(--t) var(--d) linear infinite}.cd{animation:nada var(--t) var(--d) ease-in-out infinite alternate}
@keyframes rayo{from{opacity:.45}to{opacity:1;transform:skewX(-3deg)}}@keyframes vaiven{to{transform:translate(2.5%,2%) scale(1.04)}}@keyframes mece{from{transform:skewX(-4deg)}to{transform:skewX(5deg)}}@keyframes sube{to{transform:translateY(-70px)}}@keyframes ola{to{transform:translateX(400px)}}@keyframes nada{to{transform:translate(120px,-26px)}}
body:not(.mueve) .fondo *{animation-play-state:paused!important}@media(prefers-reduced-motion:reduce){.fondo *{animation:none!important}}
.elige{position:fixed;z-index:9;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:5px 6px;padding:6px 10px;background:#02152be6;border-top:2px solid var(--a2);font:600 .82rem var(--ft)}
.elige button{min-height:34px;padding:2px 10px;border:2px solid var(--a3);border-radius:13px;background:#0a3d6b;color:#fff;font:inherit;cursor:pointer}.elige button[aria-pressed=true]{background:var(--a2);border-color:var(--a2);color:#04213f}.elige #mv{border-color:var(--a1)}.elige #mv[aria-pressed=true]{background:var(--a1);color:#3a0d06}.elige p{flex-basis:100%;margin:0;text-align:center;color:var(--a2)}
.fondo{bottom:var(--barra,60px)}.cuerpo pre{background-color:#02152b!important}body{padding-bottom:70px}@media(max-width:860px){.fondo{left:0}}`;
const capa = `<div class="fondo" aria-hidden="true">${FONDOS.map(([, , d]) => `<div>${d}</div>`).join('')}</div>`;
const barra = `<div class="elige"><p id="que"></p>${FONDOS.map(([t], i) => `<button data-i="${i}">${i + 1}. ${t}</button>`).join('')}<button data-i="8">Sin fondo</button><button id="mv" aria-pressed="false">Con movimiento</button></div>
<script>const D=${JSON.stringify(FONDOS.map(([t, x]) => `${t}: ${x}`))},v=(i)=>{document.querySelectorAll('.fondo>div').forEach((e,k)=>e.classList.toggle('on',k===i));document.querySelectorAll('.elige [data-i]').forEach((b)=>b.setAttribute('aria-pressed',+b.dataset.i===i));que.textContent=D[i]??'Como está hoy';history.replaceState(null,'','#'+(i+1))};
document.querySelectorAll('.elige [data-i]').forEach((b)=>b.onclick=()=>v(+b.dataset.i));mv.onclick=()=>mv.setAttribute('aria-pressed',document.body.classList.toggle('mueve'));new ResizeObserver(()=>document.body.style.setProperty('--barra',document.querySelector('.elige').offsetHeight+'px')).observe(document.querySelector('.elige'));addEventListener('keydown',(e)=>{if(/^[1-8]$/.test(e.key))v(e.key-1)});document.querySelectorAll('.lat a,.cuerpo a').forEach((a)=>a.onclick=(e)=>e.preventDefault());v((parseInt(location.hash.slice(1))||1)-1)</script>`;
html = html.replace('</head>', () => `<style>${css}</style></head>`).replace(/<(\w+)[^>]*class="[^"]*\btodo\b[^"]*"[^>]*>/, (m) => m + capa).replace('</body>', () => barra + '</body>');
writeFileSync(new URL('./index.html', import.meta.url), html);
process.exit();
