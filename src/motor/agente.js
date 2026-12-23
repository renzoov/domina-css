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

  const ordenes = {
    poner({ html, css }) {
      if (html !== undefined) {
        // Se limpia en un documento inerte ANTES de insertarlo: un <meta refresh> actúa al entrar en la página.
        const inerte = new DOMParser().parseFromString(html, 'text/html');
        for (const el of inerte.querySelectorAll('meta, base, link, script, iframe, frame, object, embed')) el.remove();
        document.body.replaceChildren(...inerte.body.childNodes);
      }
      if (css !== undefined) hoja.textContent = css;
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
    /** Cajas y estilos calculados de los elementos pedidos, relativos al borde de la página. */
    medir({ elementos, propiedades }) {
      return elementos.map((que) => {
        const el = buscar(que);
        if (!el) return null;
        const { x, y, width, height } = el.getBoundingClientRect();
        const estilo = getComputedStyle(el);
        return {
          caja: [x + scrollX, y + scrollY, width, height],
          estilos: propiedades.map((p) => {
            const v = estilo.getPropertyValue(p);
            return /color$|^fill$|^stroke$/.test(p) && CSS.supports('color', v) ? { color: color(v), texto: v } : { texto: v };
          }),
        };
      });
    },
  };

  addEventListener('message', (e) => {
    if (e.source !== parent || !ordenes[e.data?.orden]) return;
    const { id, orden, datos } = e.data;
    let respuesta;
    try {
      respuesta = { id, valor: ordenes[orden](datos ?? {}) ?? null };
    } catch (error) {
      respuesta = { id, error: String(error) };
    }
    parent.postMessage(respuesta, '*');
  });
  parent.postMessage({ listo: true }, '*');
})();
