// Agente del marco: vive DENTRO del iframe del ejemplo y obedece a la página por mensajes.
// Se inyecta como texto junto a cascada.js, así que no importa ni exporta nada.
(() => {
  const hoja = document.getElementById('css-del-alumno');

  // Nada de lo que escriba el alumno puede sacar al marco de su página.
  document.addEventListener('click', (e) => e.target.closest?.('a, area') && e.preventDefault(), true);
  document.addEventListener('submit', (e) => e.preventDefault(), true);

  /** Camino estable a un elemento, para que la página pueda volver a pedirlo: [0, 2, 1]. */
  const camino = (el) => {
    const r = [];
    for (; el && el !== document.body; el = el.parentElement) r.unshift([...el.parentElement.children].indexOf(el));
    return r;
  };
  const buscar = (que) => (Array.isArray(que) ? que.reduce((el, i) => el?.children[i], document.body) : document.querySelector(que));

  const lienzo = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  /** Cualquier color, en [r, g, b, a]: así `red`, `#f00` y `oklch(...)` se pueden comparar. */
  const color = (v) => {
    lienzo.canvas.width = lienzo.canvas.height = 1;
    lienzo.fillStyle = v;
    lienzo.fillRect(0, 0, 1, 1);
    return [...lienzo.getImageData(0, 0, 1, 1).data];
  };

  // Capa de dibujo: cajas, ejes y elementos encendidos. Vive fuera de <body> y en su propia sombra,
  // así que ni los selectores del alumno la encuentran ni su CSS la cambia.
  const COLOR = { con: '#ff9a80', rel: '#ffdc5a', bor: '#35d9c4', mar: '#8fb8ff' };
  const capa = document.createElement('div');
  capa.style.cssText = 'all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483647!important';
  const tela = capa.attachShadow({ mode: 'closed' });
  let dibujo = null;
  const lados = (e, p, s = '') => ['top', 'right', 'bottom', 'left'].map((l) => parseFloat(e.getPropertyValue(`${p}-${l}${s}`)) || 0);
  const recta = ([x, y, X, Y]) => `M${x} ${y}H${X}V${Y}H${x}z`;
  const mete = ([x, y, X, Y], [a, b, c, d], signo = 1) => [x + d * signo, y + a * signo, Math.max(x + d * signo, X - b * signo), Math.max(y + a * signo, Y - c * signo)];
  const rotulo = (x, y, t, fondo, ancla = 'middle') => `<text x="${x}" y="${y}" text-anchor="${ancla}" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="${fondo}" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
  const PINTAR = {
    cajas(_, e, r) {
      const caja = [r.left, r.top, r.right, r.bottom], dentro = mete(caja, lados(e, 'border', '-width')), contenido = mete(dentro, lados(e, 'padding')), fuera = mete(caja, lados(e, 'margin'), -1);
      const anillo = (a, b, c) => `<path d="${recta(a)}${recta(b)}" fill="${c}" fill-opacity=".82" fill-rule="evenodd"/>`;
      return anillo(fuera, caja, COLOR.mar) + anillo(caja, dentro, COLOR.bor) + anillo(dentro, contenido, COLOR.rel) + `<path d="${recta(contenido)}" fill="${COLOR.con}" fill-opacity=".5"/>`;
    },
    ejes(el, e, r) {
      if (!/flex$/.test(e.display)) return '';
      const fila = e.flexDirection.startsWith('row'), alReves = e.flexDirection.endsWith('reverse') !== (fila && e.direction === 'rtl'), cy = r.top + r.height / 2, cx = r.left + r.width / 2;
      const flecha = (horizontal, reves, color, t) => {
        const [a, b] = horizontal ? [r.left + 6, r.right - 6] : [r.top + 6, r.bottom - 6], [de, hasta] = reves ? [b, a] : [a, b], d = reves ? 9 : -9;
        return horizontal
          ? `<path d="M${de} ${cy}H${hasta}m${d} -6L${hasta} ${cy}l${d} 6" fill="none" stroke="${color}" stroke-width="3"/>${rotulo(r.right - 14, cy - 9, t, color, 'end')}`
          : `<path d="M${cx} ${de}V${hasta}m-6 ${d}L${cx} ${hasta}l6 ${d}" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="7 5"/>${rotulo(cx + 8, r.top + 18, t, color, 'start')}`;
      };
      const hijos = [...el.children].map((h) => h.getBoundingClientRect()).map((h) => rotulo(h.left + h.width / 2, h.bottom - 5, Math.round(fila ? h.width : h.height), '#04213f')).join('');
      return flecha(!fila, e.flexWrap === 'wrap-reverse', '#0b5cd6', 'eje cruzado') + flecha(fila, alReves, '#c2185b', 'eje principal') + hijos;
    },
    luz: (_, __, r) => `<rect x="${r.left - 3}" y="${r.top - 3}" width="${r.width + 6}" height="${r.height + 6}" rx="7" fill="#ffdc5a" fill-opacity=".45" stroke="#c98a00" stroke-width="3"/>`,
    meta: (_, __, r) => `<rect x="${r.left - 7}" y="${r.top - 7}" width="${r.width + 14}" height="${r.height + 14}" rx="10" fill="none" stroke="#c2185b" stroke-width="2.5" stroke-dasharray="7 5"/>`,
  };
  const redibujar = () => {
    if (!dibujo) return capa.remove();
    if (!capa.isConnected) document.documentElement.append(capa);
    let html = '';
    for (const { modo, que } of dibujo) for (const q of que) {
      const els = Array.isArray(q) ? [buscar(q)] : [...document.body.querySelectorAll(q)];
      for (const el of els) if (el) html += PINTAR[modo](el, getComputedStyle(el), el.getBoundingClientRect());
    }
    tela.innerHTML = `<svg width="100%" height="100%" style="display:block">${html}</svg>`;
  };
  addEventListener('resize', redibujar);
  addEventListener('scroll', redibujar, { passive: true });

  const ordenes = {
    poner({ html, css }) {
      if (html !== undefined) {
        // Se limpia en un documento inerte ANTES de insertarlo: un <meta refresh> actúa al entrar en la página.
        const inerte = new DOMParser().parseFromString(html, 'text/html');
        for (const el of inerte.querySelectorAll('meta, base, link, script, iframe, frame, object, embed')) el.remove();
        // El analizador no monta las sombras escritas en el HTML: se montan aquí, igual de limpias.
        for (const t of inerte.querySelectorAll('template[shadowrootmode]')) {
          for (const el of t.content.querySelectorAll('meta, base, link, script, iframe, frame, object, embed')) el.remove();
          try { t.parentElement.attachShadow({ mode: 'open' }).append(t.content); t.remove(); } catch { /* esa etiqueta no admite sombra */ }
        }
        document.body.replaceChildren(...inerte.body.childNodes);
      }
      if (css !== undefined) hoja.textContent = css;
      redibujar();
    },
    /** Dibuja encima del ejemplo: [{ modo: 'cajas' | 'ejes' | 'luz' | 'meta', que: [selectores o caminos] }]. Con null se borra. */
    dibujar({ capas }) {
      dibujo = capas;
      redibujar();
    },
    explicar({ que, propiedad }) {
      const el = buscar(que);
      if (!el) return null;
      const r = Cascada.explicar(el, propiedad);
      const h = r.heredadoDe;
      return { ...r, heredadoDe: h && { camino: camino(h.elemento), etiqueta: h.elemento.localName, origen: h.origen, ganadora: h.ganadora && { ...h.ganadora, capa: h.ganadora.capa ?? null } } };
    },
    /** Elementos que enciende un selector; `error` si el selector no es válido. */
    encender({ selector }) {
      try {
        return { caminos: [...document.body.querySelectorAll(selector)].map(camino) };
      } catch {
        return { error: true, caminos: [] };
      }
    },
    /** Cajas y estilos calculados de los elementos pedidos, relativos al borde de la página. Con «li::marker», los estilos son los de esa pieza. */
    medir({ elementos, propiedades }) {
      // Una transición a medias daría medidas de paso: se mira su final y se deja seguir por donde iba.
      const pasos = document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => [a, a.currentTime]);
      for (const [a] of pasos) a.currentTime = a.effect.getComputedTiming().endTime;
      const medidas = elementos.map((que) => {
        const [quien, pieza] = que.split(/(?=::)/);
        const el = buscar(quien);
        if (!el) return null;
        const { x, y, width, height } = el.getBoundingClientRect();
        const estilo = getComputedStyle(el, pieza);
        return {
          caja: [x + scrollX, y + scrollY, width, height],
          estilos: propiedades.map((p) => {
            const v = estilo.getPropertyValue(p);
            return /color$|^fill$|^stroke$/.test(p) && CSS.supports('color', v) ? { color: color(v), texto: v } : { texto: v };
          }),
        };
      });
      for (const [a, t] of pasos) a.currentTime = t;
      return medidas;
    },
  };

  // Firefox devuelve los estilos vacíos hasta que dibuja el marco por primera vez. Se espera a tenerlos,
  // y las órdenes se atienden de una en una para que no se adelanten.
  const conEstilos = async () => {
    for (let i = 0; i < 150 && !getComputedStyle(document.body).display; i++) await new Promise((bien) => { setTimeout(bien, 20); });
  };
  const conTamano = async (ancho, alto) => {
    const falta = () => innerWidth !== ancho || innerHeight !== alto || [...document.images].some((m) => !m.complete);
    for (let i = 0; i < 125 && falta(); i++) await new Promise((bien) => { setTimeout(bien, 20); });
  };
  let turno = Promise.resolve();
  const atiende = async ({ id, orden, datos }) => {
    let respuesta;
    try {
      if (orden !== 'poner' && orden !== 'encender') await conEstilos();
      // El cambio de tamaño del marco llega por otro camino que las órdenes: se espera a tenerlo y a las imágenes
      if (datos?.ancho) await conTamano(datos.ancho, datos.alto);
      respuesta = { id, valor: ordenes[orden](datos ?? {}) ?? null };
    } catch (error) {
      respuesta = { id, error: String(error) };
    }
    parent.postMessage(respuesta, '*');
  };
  addEventListener('message', (e) => {
    if (e.source !== parent || !ordenes[e.data?.orden]) return;
    turno = turno.then(() => atiende(e.data));
  });
  parent.postMessage({ listo: true }, '*');
})();
