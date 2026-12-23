// Estructura común de los diez bocetos. Cada uno llama a boceto({...}) con su mundo.
const LISTA = [['04-papel','Papel recortado'],['11-azulejos','Azulejos'],['12-origami','Origami'],['13-arrecife','Arrecife'],['14-ciudad','Ciudad de noche'],['15-selva','Selva'],['16-plastilina','Plastilina'],['17-picado','Papel picado'],['18-geometria','Geometría'],['19-desplegable','Libro desplegable']];
const LISTAS_V1 = new Set([0, 1, 2, 3, 5, 9]);
const QUE = ['De tu primera regla a la tipografía fina.', 'Flexbox, grid, diseño adaptable y animación.', 'Componentes, arquitecturas, rendimiento y depuración.'];
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, TAU = Math.PI * 2;
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/`/g, '');
const az = (a = 1, b = 0) => b + Math.random() * (a - b), mez = (a, b, f) => a + (b - a) * f;
/** Colorea una regla: selector, propiedad y valor. */
const pinta = (css) => esc(css).replace(/^([^{}\n]+)(?= \{)/gm, '<span class="se">$1</span>').replace(/^(\s+)([\w-]+): ([^;\n]+);/gm, '$1<span class="pr">$2</span>: <span class="va">$3</span>;');
const total = (l) => l.s.reduce((a, s) => a + s.l.length, 0);

/** Dibuja en un canvas solo mientras se ve; con «reducir movimiento», un cuadro fijo. */
function lienzo(c, dibuja, maxDpr = 1.5) {
  const x = c.getContext('2d'); let w = 0, h = 0, id = 0, ve = false, antes = 0;
  const cuadro = (t, dt) => { x.setTransform(c.width / w, 0, 0, c.height / h, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); dibuja(x, w, h, t, dt); };
  const bucle = (t) => { if (!ve || quieto) return; id = requestAnimationFrame(bucle); if (w) cuadro(t / 1000, Math.min(.05, (t - antes) / 1000)); antes = t; };
  new ResizeObserver(() => { w = c.clientWidth; h = c.clientHeight; if (!w || !h) return; const d = Math.min(devicePixelRatio, maxDpr); c.width = w * d; c.height = h * d; if (quieto) for (let i = 1; i < 90; i++) cuadro(i / 30, 1 / 30); }).observe(c);
  new IntersectionObserver(([e]) => { ve = e.isIntersecting; cancelAnimationFrame(id); if (ve) id = requestAnimationFrame(bucle); }).observe(c);
}
/** Puntos que forman «1994», centrados en 0,0 y en unidades del ancho total. */
function puntos(paso, fuente) {
  const c = document.createElement('canvas'); c.width = 1000; c.height = 360; const g = c.getContext('2d', { willReadFrequently: true });
  g.font = fuente.replace('$', '300px'); g.textAlign = 'center'; g.textBaseline = 'middle'; const k = Math.min(1, 940 / g.measureText('1994').width); g.setTransform(k, 0, 0, k, 500, 190); g.fillText('1994', 0, 0);
  const d = g.getImageData(0, 0, 1000, 360).data, P = [];
  for (let y = paso / 2 | 0; y < 360; y += paso) for (let q = paso / 2 | 0; q < 1000; q += paso) if (d[(y * 1000 + q) * 4 + 3] > 128) P.push([(q - 500) / 1000, (y - 180) / 1000]);
  return P;
}

function boceto(d) {
  const yo = LISTA.findIndex((x) => location.pathname.includes(x[0]));
  const nom = (n) => { let i = 0; return `<span class="nom" aria-hidden="true">${n.split(' ').map((p) => `<span class="w">${[...p].map((c) => `<i style="--i:${i++}">${c}</i>`).join('')}</span>`).join(' ')}</span><span class="oculto">${n}</span>`; };
  const menu = (k, ab) => { const L = TEMARIO[k]; return `<p class="lt">${L.n}</p><p class="ln">0 de ${total(L)} lecciones leídas</p><div class="av"><i></i></div><ol class="secs">${L.s.map((s) => { const ya = LISTAS_V1.has(s.n); return `<li><details${s.n === ab ? ' open' : ''}${ya ? '' : ' class="pronto"'}><summary><i class="nodo"></i><span class="nu">${s.n}</span><span>${esc(s.t)}</span><span class="co">${ya ? `0/${s.l.length}` : 'en camino'}</span></summary><ol class="les">${s.l.map((l, i) => `<li><a href="#leccion"${s.n === 5 && ab === 5 && !i ? ' aria-current="page"' : ''}>${esc(l)}</a></li>`).join('')}</ol></details></li>`; }).join('')}</ol><div class="cam"><p>Para el camino</p><a href="#">Novedades de CSS</a><a href="#">Atlas visual</a><a href="#">Mi progreso</a></div>`; };
  document.body.insertAdjacentHTML('afterbegin', `
<aside class="lat"><a class="marca" href="#"><svg viewBox="0 0 44 44" aria-hidden="true">${d.logo}</svg><span>domina<b>.css</b><small>${d.lema}</small></span></a><button class="abrir" aria-expanded="false">Temario y buscador</button><div class="in"><div class="busca">Buscar un tema<kbd>/</kbd></div><nav aria-label="Temario" id="menu"></nav></div></aside>
<div class="todo"><header class="top" role="group" aria-label="Líneas del curso">${TEMARIO.map((l, i) => `<button data-k="${i}">${l.n}</button>`).join('')}</header>
<main id="portada">
<section class="hero"><div class="escena" aria-hidden="true">${d.fondo || ''}</div><div><h1>${d.titulo}</h1><p class="ba">${d.bajada}</p><div class="bts"><a class="bt" href="#leccion">Empezar</a><a class="bt d" href="#camino">Ver el camino</a></div><p class="no">26 secciones y 210 lecciones. Gratis y sin cuentas.</p></div>
<div class="vis"><div class="panel viste"><div class="barra"><span>${d.panel}</span><output></output></div><div class="hoja"></div><pre class="regla" aria-live="off"></pre><div class="md"><button class="bt d" data-v="-1">Anterior</button><button class="bt" data-v="1">Siguiente regla</button><button class="bt d" data-v="0">Pausar</button></div></div></div></section>
<section class="bl"><h2>¿Por qué cuesta CSS?</h2><ul class="tres">
<li><h3>Falla en silencio</h3><pre>${pinta('.aviso {\n  colr: red;\n}')}</pre><p>Una letra de menos y no pasa nada: ni color, ni error.</p><p class="aqui">Aquí ves qué se descartó y por qué.</p></li>
<li><h3>Unas propiedades dependen de otras</h3><pre>${pinta('.foto {\n  height: 100%;\n}')}</pre><p>¿El 100 % de qué? Depende de la altura del padre.</p><p class="aqui">Aquí mueves un valor y ves qué cambia con él.</p></li>
<li><h3>Las reglas que deciden no se ven</h3><pre>${pinta('#menu a {\n  color: gold;\n}')}\n<s>${pinta('.enlace {\n  color: red;\n}')}</s></pre><p>Escribes un color y sale otro. Algo le ganó.</p><p class="aqui">Aquí ves quién compitió y quién ganó.</p></li></ul></section>
<section class="bl"><h2>Pruébalo aquí</h2><div class="dosc" id="juega"><div class="ctrls panel" style="padding:20px"><label><span>padding<output></output></span><input type="range" min="0" max="60" value="22" data-p="padding"></label><label><span>border-radius<output></output></span><input type="range" min="0" max="60" value="10" data-p="border-radius"></label><div><p style="font-weight:600;margin-bottom:6px">justify-content</p><div class="seg"><button data-j="flex-start">flex-start</button><button data-j="center">center</button><button data-j="flex-end">flex-end</button></div></div></div><div><div class="demo"><b>Muéveme</b></div><pre class="cod"></pre></div></div></section>
<section class="au" aria-label="Quiénes crearon CSS"><h2>Quiénes crearon ${nom('CSS')}</h2><div class="an" role="img" aria-label="CSS nació en 1994">${d.anio}</div><ul class="pub"><li>Primera propuesta: <b>octubre de 1994</b></li><li>Nació en el <b>CERN</b>, igual que la web</li><li>CSS1: <b>diciembre de 1996</b></li></ul><ul class="duo"><li><h3>${nom('Håkon Wium Lie')}</h3><p>Propuso las hojas de estilo en cascada mientras trabajaba en el CERN, donde Tim Berners-Lee había creado la web y HTML.</p></li><li><h3>${nom('Bert Bos')}</h3><p>Se unió muy pronto a la propuesta. Juntos diseñaron CSS1, la primera versión del lenguaje.</p></li></ul></section>
<section class="bl" id="camino"><h2>El camino: tres líneas</h2><div class="lin">${TEMARIO.map((l, i) => { const ya = l.s.filter((s) => LISTAS_V1.has(s.n)).length; return `<button data-k="${i}"><b>${l.n}</b><span>${QUE[i]}</span><em>${l.s.length} secciones, ${total(l)} lecciones</em><span>${ya ? `${ya} ${ya > 1 ? 'secciones listas' : 'sección lista'}, el resto en camino` : 'En camino'}</span></button>`; }).join('')}</div></section></main>
<main id="lec" class="lec" hidden><div class="cuerpo"><header><h1>El modelo de caja y <em>box-sizing</em></h1><p class="pre">Le pides 240 píxeles de ancho a un elemento y mide 304. ¿De dónde salen los otros 64?</p></header>
<section><h2>Míralo</h2><div class="panel"><div class="miralo"><div class="y">width: 240px</div><div class="x">width: 240px, pero mide 304px</div></div><p class="suma">Las dos cajas tienen el mismo <code class="i">width</code>. La segunda lleva, además, relleno y borde.</p></div></section>
<section><h2>Pruébalo: abre la caja</h2><div class="panel" id="caja"><div class="caja3"><div class="vista"><div class="pila"><div class="capa mar" style="--z:0">margen</div><div class="capa bor" style="--z:1">borde</div><div class="capa rel" style="--z:2">relleno</div><div class="capa con" style="--z:3">contenido</div></div></div><div class="lado"><label style="--c:var(--k-con)"><span>width<output></output></span><input type="range" min="60" max="160" value="120" data-c="con"></label><label style="--c:var(--k-rel)"><span>padding<output></output></span><input type="range" min="0" max="36" value="24" data-c="rel"></label><label style="--c:var(--k-bor)"><span>border<output></output></span><input type="range" min="0" max="24" value="20" data-c="bor"></label><label style="--c:var(--k-mar)"><span>margin<output></output></span><input type="range" min="0" max="36" value="22" data-c="mar"></label><div class="seg"><button data-s="0">Cerrada</button><button data-s="1">Por capas</button></div></div></div><p class="suma" aria-live="polite"></p></div></section>
<section><h2>La idea</h2><p>Todo elemento es una caja con cuatro capas: <strong>contenido</strong>, <strong>relleno</strong>, <strong>borde</strong> y <strong>margen</strong>. De entrada, <code class="i">width</code> mide solo el contenido, y lo demás se suma por fuera.</p><p>Con <code class="i">box-sizing: border-box</code>, <code class="i">width</code> pasa a medir hasta el borde. El relleno y el borde se descuentan hacia dentro.</p></section>
<section><h2>El código</h2><div class="panel edit"><textarea spellcheck="false" autocapitalize="off" aria-label="CSS del ejemplo"></textarea><iframe sandbox="" title="Resultado"></iframe></div></section>
<section class="ojo"><h2>¿Por qué no funciona?</h2><p>Pones <code class="i">width: 100%</code> y un relleno, y la caja se sale de su padre. El 100 % ya ocupaba todo, y el relleno se sumó por fuera. Se arregla con <code class="i">box-sizing: border-box</code>.</p></section>
<section><h2>En resumen</h2><ul class="res"><li>Una caja tiene contenido, relleno, borde y margen.</li><li>De entrada, <code class="i">width</code> mide solo el contenido.</li><li>Con <code class="i">border-box</code>, mide también el relleno y el borde.</li></ul></section></div>
<aside class="prac panel"><h2>¡A practicar!</h2><ol aria-label="Ejercicio 1 de 4"><li class="ya">1</li><li>2</li><li>3</li><li>4</li></ol><p>Una caja lleva <code>width: 100px</code>, <code>padding: 10px</code> y <code>border: 5px solid</code>. ¿Cuánto ocupa a lo ancho, sin contar el margen?</p><div class="ops"><button>100 px</button><button>115 px</button><button data-si>130 px</button></div><p class="di" aria-live="polite"></p></aside></main>
<footer class="pie"><p><b>domina.css</b>: CSS a fondo, en español y gratis. Tu progreso se guarda solo en este navegador.</p><p>Creado por <b>@renzoov</b></p></footer></div>
<nav class="ctl" aria-label="Bocetos"><a href="index.html">Todos</a><a data-ir="${(yo + 9) % 10}" aria-label="Anterior">‹</a><a data-ir="${(yo + 1) % 10}" aria-label="Siguiente">›</a><a href="#" data-v="p">Portada</a><a href="#leccion" data-v="l">Lección</a><a class="n">${+LISTA[yo][0].slice(0, 2)}. ${LISTA[yo][1]}</a></nav>`);

  // menú y vistas
  const linea = (k, ab = -1) => { $('#menu').innerHTML = menu(k, ab); $$('.top button').forEach((b, i) => b.setAttribute('aria-pressed', i === k)); };
  $$('[data-k]').forEach((b) => { b.onclick = () => { linea(+b.dataset.k); if (b.closest('.lin')) scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' }); }; });
  $('.abrir').onclick = (e) => e.target.setAttribute('aria-expanded', $('.lat').classList.toggle('ab'));
  const ver = () => { const l = location.hash === '#leccion'; $('#portada').hidden = l; $('#lec').hidden = !l; if (location.hash !== '#camino') scrollTo(0, 0); else $('#camino').scrollIntoView(); linea(0, l ? 5 : -1); $$('[data-ir]').forEach((a) => { a.href = LISTA[a.dataset.ir][0] + '.html' + (l ? '#leccion' : ''); }); $$('.ctl [data-v]').forEach((a) => (a.dataset.v === 'l') === l ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
  addEventListener('hashchange', ver); ver();

  // la página que se viste: el CSS que se lee es el mismo que se aplica
  const m = d.mini, REGLAS = [`.pagina {\n  background: ${m.fondo};\n  color: ${m.tinta};\n  font-family: ${m.fuente};\n}`, `.pagina {\n  padding: 20px 26px;\n}`, `.menu {\n  display: flex;\n  gap: 20px;\n}`, `h1 {\n  margin: 18px 0 8px;\n  font-size: 40px;\n  line-height: 1;\n}`, `.boton {\n  padding: 10px 20px;\n  border: 0;\n  background: ${m.acento};\n  color: ${m.sobre};\n}`, `.platos {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 10px;\n}`, `.plato {\n  padding: 12px;\n  background: ${m.carta};\n  ${m.toque};\n}`];
  const sombra = $('.hoja').attachShadow({ mode: 'open' }); let paso = 0, reloj = 0;
  sombra.innerHTML = `<style>:host{all:initial;display:block;height:330px;overflow:hidden;background:#fff;color:#000;font:16px/1.4 "Times New Roman",serif}.pagina{min-height:330px;box-sizing:border-box;padding:8px}*{transition:${quieto ? 'none' : 'padding .5s,margin .5s,font-size .5s,background-color .5s,color .5s,gap .5s'}}.menu,.platos{list-style:none;margin:0;padding:0}.platos{margin-top:14px}</style><style id="r"></style><div class="pagina"><ul class="menu"><li>Inicio</li><li>Carta</li><li>Contacto</li></ul><h1>Café Luna</h1><p style="margin:0 0 12px">Pan recién hecho y café de altura.</p><button class="boton" style="font:inherit" tabindex="-1">Reservar</button><div class="platos"><div class="plato">Medialuna</div><div class="plato">Tostado</div><div class="plato">Cortado</div></div></div>`;
  const viste = () => { $('#r', sombra).textContent = REGLAS.slice(0, paso).join('\n'); $('.regla').innerHTML = paso ? pinta(REGLAS[paso - 1]) : 'HTML sin estilos: así lo muestra el navegador.'; $('.viste output').textContent = `${paso} de ${REGLAS.length} reglas`; d.alVestir?.(paso, REGLAS.length); };
  const para = () => { clearInterval(reloj); reloj = 0; $('[data-v="0"]').textContent = 'Reproducir'; };
  const anda = () => { reloj = setInterval(() => { paso = (paso + 1) % (REGLAS.length + 1); viste(); }, 2100); $('[data-v="0"]').textContent = 'Pausar'; };
  $$('.viste button').forEach((b) => { b.onclick = () => { const v = +b.dataset.v; if (!v) return reloj ? para() : anda(); para(); paso = Math.max(0, Math.min(REGLAS.length, paso + v)); viste(); }; });
  paso = new URLSearchParams(location.search).get('foto') || quieto ? REGLAS.length : 0; viste(); if (paso) para(); else anda();

  // pruébalo aquí
  let justo = 'center'; const J = $('#juega'), juega = () => { const v = Object.fromEntries($$('input', J).map((i) => [i.dataset.p, i.value + 'px'])); $$('input', J).forEach((i) => { $('output', i.parentElement).textContent = i.value + 'px'; }); $('.demo', J).style.justifyContent = justo; Object.assign($('.demo b', J).style, { padding: v.padding, borderRadius: v['border-radius'] }); $$('[data-j]', J).forEach((b) => b.setAttribute('aria-pressed', b.dataset.j === justo)); $('.cod', J).innerHTML = pinta(`.marco {\n  display: flex;\n  justify-content: ${justo};\n}\n.boton {\n  padding: ${v.padding};\n  border-radius: ${v['border-radius']};\n}`); };
  J.oninput = juega; $$('[data-j]', J).forEach((b) => { b.onclick = () => { justo = b.dataset.j; juega(); }; }); juega();

  // la caja por capas
  const C = $('#caja'); let sep = 1; const caja = () => { const v = Object.fromEntries($$('input', C).map((i) => [i.dataset.c, +i.value])); $$('input', C).forEach((i) => { $('output', i.parentElement).textContent = i.value + 'px'; }); let w = v.con, h = 70; for (const k of ['con', 'rel', 'bor', 'mar']) { if (k !== 'con') { w += v[k] * 2; h += v[k] * 2; } Object.assign($('.capa.' + k, C).style, { width: w + 'px', height: h + 'px', lineHeight: Math.min(18, k === 'con' ? 18 : v[k]) + 'px', fontSize: k !== 'con' && v[k] < 14 ? '0' : '' }); } $('.pila', C).style.setProperty('--s', sep); $$('[data-s]', C).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.s === sep)); $('.suma[aria-live]', C).innerHTML = `Ocupa a lo ancho <b>${v.con} + ${v.rel * 2} + ${v.bor * 2} = ${v.con + v.rel * 2 + v.bor * 2}px</b>, y el margen la separa ${v.mar}px de sus vecinas.`; };
  C.oninput = caja; $$('[data-s]', C).forEach((b) => { b.onclick = () => { sep = +b.dataset.s; caja(); }; }); caja();

  // cuadro de código
  const T = $('.edit textarea'); T.value = `.tarjeta {\n  width: 240px;\n  padding: 24px;\n  border: 8px solid ${m.acento};\n  /* box-sizing: border-box; */\n}`;
  const corre = () => { $('.edit iframe').srcdoc = `<!doctype html><style>body{font:16px/1.4 system-ui;margin:16px}.regla{width:240px;border-bottom:3px solid #111;margin-bottom:8px}</style><style>${T.value.replace(/<\//g, '')}</style><div class="regla">240px</div><div class="tarjeta">Quita los signos del comentario y mira cómo cambia.</div>`; }; T.oninput = corre; corre();
  $$('.ops button').forEach((b) => { b.onclick = () => { const s = 'si' in b.dataset; $$('.ops button').forEach((x) => { x.className = ''; }); b.className = s ? 'si' : 'mal'; $('.di').textContent = s ? 'Correcto: 100 + 20 de relleno + 10 de borde.' : 'Todavía no. El relleno y el borde van a los dos lados.'; $$('.prac ol li')[1].classList.toggle('ya', s); }; });
  document.fonts.ready.then(() => d.listo?.());
}
/** Escribe «1994» lo más grande que quepa; se usa como molde para rellenarlo con el material de cada mundo. */
function molde(x, w, h, fuente, color, dx = 0, dy = 0) {
  x.font = fuente.replace('$', '100px'); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const a = x.measureText('1994'), alto = a.actualBoundingBoxAscent;
  const s = Math.min(w * .84 / a.width, h * .76 / alto); x.font = fuente.replace('$', 100 * s + 'px'); x.fillStyle = color; x.fillText('1994', w / 2 + dx, h / 2 + alto * s / 2 + dy); return s;
}
