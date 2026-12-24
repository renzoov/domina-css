// Motor de la cascada: explica qué regla ganó en un elemento y por qué.
//
// El navegador da el valor final de cada propiedad, pero no dice de dónde salió. Este archivo
// recorre las hojas de estilo ya leídas por el navegador y repite la cascada paso a paso.
//
// Corre DENTRO del iframe del ejemplo: se inyecta como texto (import ... '?raw'), así que no puede
// importar ni exportar nada. Deja una sola variable global: `Cascada`.
//
// Regla de la casa: si aparece algo que el motor no sabe explicar, lo dice en `avisos`. Nunca adivina.

var Cascada = (() => {
  // ---------- Selectores ----------

  /** Salta una cadena, un escape o un bloque () [] que empieza en i. Devuelve la posición siguiente. */
  function saltar(s, i) {
    const c = s[i];
    if (c === '\\') return i + 2;
    if (c === '"' || c === "'") {
      for (i++; i < s.length && s[i] !== c; i++) if (s[i] === '\\') i++;
      return i + 1;
    }
    if (c === '(' || c === '[') {
      const fin = c === '(' ? ')' : ']';
      for (i++; i < s.length && s[i] !== fin; ) i = saltar(s, i);
      return i + 1;
    }
    return i + 1;
  }

  /** Separa una lista de selectores por sus comas de primer nivel. */
  function separar(lista) {
    const partes = [];
    let desde = 0;
    for (let i = 0; i < lista.length; ) {
      if (lista[i] === ',') {
        partes.push(lista.slice(desde, i).trim());
        desde = ++i;
      } else i = saltar(lista, i);
    }
    partes.push(lista.slice(desde).trim());
    return partes.filter(Boolean);
  }

  /** Cambia un trozo (`&` o `:scope`) por otro, sin tocar cadenas ni escapes. */
  function reemplazar(s, buscado, nuevo) {
    let r = '';
    for (let i = 0; i < s.length; ) {
      const c = s[i];
      if (c === '\\' || c === '"' || c === "'" || c === '[') {
        const j = saltar(s, i);
        r += s.slice(i, j);
        i = j;
      } else if (s.startsWith(buscado, i) && !/[\w-]/.test(buscado === '&' ? '' : (s[i + buscado.length] ?? ''))) {
        r += nuevo;
        i += buscado.length;
      } else {
        r += c;
        i++;
      }
    }
    return r;
  }

  const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const comparar3 = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
  const maxima = (lista) => separar(lista).map(especificidad).reduce((a, b) => (comparar3(a, b) >= 0 ? a : b), [0, 0, 0]);

  const NOMBRE = /^(?:\\.|[^\s\\"'()[\]{}.,:;#>+~*&|=!@$%^/?<`])+/;
  const PSEUDO_ELEMENTO_VIEJO = /^(before|after|first-line|first-letter)$/i;

  /** Especificidad de UN selector (sin comas): [ids, clases, tipos]. */
  function especificidad(sel) {
    let e = [0, 0, 0];
    for (let i = 0; i < sel.length; ) {
      const c = sel[i];
      if (c === '#' || c === '.') {
        e = suma(e, c === '#' ? [1, 0, 0] : [0, 1, 0]);
        i += 1 + (NOMBRE.exec(sel.slice(i + 1))?.[0].length ?? 0);
      } else if (c === '[') {
        e = suma(e, [0, 1, 0]);
        i = saltar(sel, i);
      } else if (c === ':') {
        const doble = sel[i + 1] === ':';
        i += doble ? 2 : 1;
        const nombre = NOMBRE.exec(sel.slice(i))?.[0] ?? '';
        i += nombre.length;
        let dentro = null;
        if (sel[i] === '(') {
          const j = saltar(sel, i);
          dentro = sel.slice(i + 1, j - 1);
          i = j;
        }
        const n = nombre.toLowerCase();
        if (doble) {
          e = suma(e, [0, 0, 1]);
          if (n === 'slotted' && dentro) e = suma(e, maxima(dentro));
        } else if (PSEUDO_ELEMENTO_VIEJO.test(n)) e = suma(e, [0, 0, 1]);
        else if (n === 'where') continue;
        else if ((n === 'is' || n === 'not' || n === 'has' || n === '-webkit-any' || n === '-moz-any') && dentro !== null) e = suma(e, maxima(dentro));
        else {
          e = suma(e, [0, 1, 0]);
          const de = (n === 'nth-child' || n === 'nth-last-child') && dentro && /\sof\s+([\s\S]+)$/i.exec(dentro);
          if (de) e = suma(e, maxima(de[1]));
          if ((n === 'host' || n === 'host-context') && dentro) e = suma(e, maxima(dentro));
        }
      } else {
        const nombre = NOMBRE.exec(sel.slice(i))?.[0];
        if (nombre) {
          i += nombre.length;
          // En `svg|a`, lo de antes de la barra es el espacio de nombres y no cuenta.
          if (!(sel[i] === '|' && sel[i + 1] !== '|')) e = suma(e, [0, 0, 1]);
        } else i++;
      }
    }
    return e;
  }

  const coincide = (el, sel) => {
    try {
      return el.matches(sel);
    } catch {
      return false;
    }
  };

  // ---------- Capas ----------

  /** Cada capa guarda su lugar entre sus hermanas. Se anotan en orden de aparición. */
  function crearCapas() {
    const raiz = { hijas: new Map() };
    let anonimas = 0;
    return (padre, nombre) => {
      let nodo = padre ? padre.nodo : raiz;
      const lugar = padre ? [...padre.lugar] : [];
      const ruta = padre ? [padre.nombre] : [];
      for (const parte of nombre ? nombre.split('.') : [`(anónima ${++anonimas})`]) {
        if (!nodo.hijas.has(parte)) nodo.hijas.set(parte, { hijas: new Map(), indice: nodo.hijas.size });
        nodo = nodo.hijas.get(parte);
        lugar.push(nodo.indice);
        ruta.push(parte);
      }
      return { nodo, lugar, nombre: ruta.join('.') };
    };
  }

  /** > 0 si la capa a gana a la b entre reglas normales. Sin capa gana a cualquier capa. */
  function compararCapas(a, b) {
    const x = a?.lugar ?? [];
    const y = b?.lugar ?? [];
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      // Lo que está directamente en una capa gana a lo que está en sus subcapas.
      if (x[i] === undefined) return 1;
      if (y[i] === undefined) return -1;
      if (x[i] !== y[i]) return x[i] - y[i];
    }
    return 0;
  }

  // ---------- Lectura de las hojas ----------

  const tipoDe = (regla) => regla.constructor.name;
  const IGNORADAS = new Set([
    'CSSKeyframesRule', 'CSSFontFaceRule', 'CSSPropertyRule', 'CSSNamespaceRule', 'CSSPageRule', 'CSSCounterStyleRule',
    'CSSFontFeatureValuesRule', 'CSSFontPaletteValuesRule', 'CSSStartingStyleRule', 'CSSViewTransitionRule', 'CSSPositionTryRule',
  ]);

  /** Lista plana de bloques de declaraciones que aplican ahora, con su contexto. */
  function leerReglas(doc, avisos) {
    const lista = [];
    const capa = crearCapas();
    let orden = 0;

    const recorrer = (reglas, ctx) => {
      for (const regla of reglas) {
        switch (tipoDe(regla)) {
          case 'CSSStyleRule': {
            const visible = regla.selectorText;
            const selector = resolver(visible, ctx);
            const propio = { ...ctx, selector, visible };
            lista.push({ ...propio, estilo: regla.style, orden: orden++ });
            if (regla.cssRules?.length) recorrer(regla.cssRules, { ...propio, padre: selector });
            break;
          }
          case 'CSSNestedDeclarations':
            // Declaraciones sueltas después de una regla anidada: valen como si fueran del padre.
            lista.push({
              ...ctx,
              selector: ctx.selector ?? ':where(:scope)',
              visible: ctx.visible ?? ':scope',
              estilo: regla.style,
              orden: orden++,
            });
            break;
          case 'CSSMediaRule':
            if (doc.defaultView.matchMedia(regla.media.mediaText).matches) recorrer(regla.cssRules, ctx);
            break;
          case 'CSSSupportsRule':
            if (doc.defaultView.CSS.supports(regla.conditionText)) recorrer(regla.cssRules, ctx);
            break;
          case 'CSSContainerRule':
            // Depende de cada elemento: se apunta la condición y `cumplen` pregunta al navegador.
            recorrer(regla.cssRules, { ...ctx, contenedores: [...(ctx.contenedores ?? []), `${regla.containerName ?? ''} ${regla.containerQuery ?? regla.conditionText}`.trim()] });
            break;
          case 'CSSLayerStatementRule':
            for (const nombre of regla.nameList) capa(ctx.capa, nombre);
            break;
          case 'CSSLayerBlockRule':
            recorrer(regla.cssRules, { ...ctx, capa: capa(ctx.capa, regla.name) });
            break;
          case 'CSSScopeRule': {
            if (ctx.alcance) {
              avisos.add('@scope dentro de otro @scope');
              break;
            }
            const inicio = regla.start ? resolver(regla.start, ctx) : null;
            const alcance = { inicio, fin: regla.end, dueno: regla.parentStyleSheet.ownerNode?.parentElement ?? doc.documentElement };
            recorrer(regla.cssRules, { ...ctx, alcance, padre: null, selector: null, visible: null });
            break;
          }
          default:
            if (!IGNORADAS.has(tipoDe(regla))) avisos.add(tipoDe(regla));
        }
      }
    };
    for (const hoja of doc.styleSheets) {
      if (hoja.disabled || (hoja.media.mediaText && !doc.defaultView.matchMedia(hoja.media.mediaText).matches)) continue;
      recorrer(hoja.cssRules, {});
    }
    return lista;
  }

  /** De las condiciones de `@container`, cuáles se cumplen en este elemento. Lo contesta el navegador, con una hoja de sondeo. */
  function cumplen(el, bloques) {
    const todas = [...new Set(bloques.flatMap((b) => b.contenedores ?? []))];
    if (!todas.length) return new Set();
    const doc = el.ownerDocument, hoja = new doc.defaultView.CSSStyleSheet(), antes = [...doc.adoptedStyleSheets];
    hoja.replaceSync(todas.map((c, i) => `*{--sonda-${i}:0!important}@container ${c}{*{--sonda-${i}:1!important}}`).join(''));
    doc.adoptedStyleSheets = [...antes, hoja];
    const estilo = doc.defaultView.getComputedStyle(el);
    const si = new Set(todas.filter((_, i) => estilo.getPropertyValue(`--sonda-${i}`).trim() === '1'));
    doc.adoptedStyleSheets = antes;
    return si;
  }

  /** Selector suelto dentro de @scope. Sin `&` ni `:scope` busca descendientes: la raíz misma no entra. */
  function enAlcance(s) {
    const nombraLaRaiz = !/^[>+~]/.test(s) && (reemplazar(s, '&', '') !== s || reemplazar(s, ':scope', '') !== s);
    return nombraLaRaiz ? reemplazar(s, '&', ':where(:scope)') : `:where(:scope) ${s}`;
  }

  /** Escribe un selector anidado como lo entiende el navegador: `&` es `:is(padre)`. */
  function resolver(lista, ctx) {
    if (!ctx.padre) {
      if (!ctx.alcance) return lista;
      return separar(lista)
        .map(enAlcance)
        .join(', ');
    }
    const padre = `:is(${ctx.padre})`;
    return separar(lista)
      .map((s) => {
        const con = reemplazar(s, '&', padre);
        return con !== s ? (/^[>+~]/.test(s) ? `${padre} ${con}` : con) : `${padre} ${s}`;
      })
      .join(', ');
  }

  const MARCA = 'data-raiz-de-alcance';

  /** Parte de la lista que elige al elemento con más especificidad, o null si ninguna lo elige. */
  function elegir(el, bloque) {
    const partes = separar(bloque.selector);
    const mejor = (prueba) => {
      let r = null;
      for (const parte of partes) {
        if (!prueba(parte)) continue;
        const e = especificidad(parte);
        if (!r || comparar3(e, r.especificidad) > 0) r = { parte, especificidad: e };
      }
      return r;
    };
    if (!bloque.alcance) return mejor((p) => coincide(el, p));

    // @scope: se prueba con cada raíz posible, de la más cercana a la más lejana.
    const { inicio, fin, dueno } = bloque.alcance;
    let distancia = 0;
    for (let raiz = el; raiz; raiz = raiz.parentElement, distancia++) {
      if (inicio ? !coincide(raiz, inicio) : raiz !== dueno) continue;
      const conRaiz = (s) => reemplazar(s, ':scope', `[${MARCA}]`);
      raiz.setAttribute(MARCA, '');
      try {
        let fuera = false;
        if (fin) {
          const limites = separar(fin).map((s) => conRaiz(enAlcance(s)));
          for (let x = el; x && !fuera; x = x === raiz ? null : x.parentElement) fuera = limites.some((s) => coincide(x, s));
        }
        const r = !fuera && mejor((p) => coincide(el, conRaiz(p)));
        if (r) return { ...r, distancia };
      } finally {
        raiz.removeAttribute(MARCA);
      }
    }
    return null;
  }

  // ---------- Propiedades ----------

  const LADO = { top: 'block-start', bottom: 'block-end', left: 'inline-start', right: 'inline-end' };

  /** Nombre lógico de una propiedad física (y al revés), en escritura horizontal de izquierda a derecha. */
  const GEMELAS = new Map();
  for (const [f, l] of Object.entries(LADO)) {
    const pares = [[`margin-${f}`, `margin-${l}`], [`padding-${f}`, `padding-${l}`], [f, `inset-${l}`]];
    for (const p of ['width', 'style', 'color']) pares.push([`border-${f}-${p}`, `border-${l}-${p}`]);
    for (const [a, b] of pares) GEMELAS.set(a, b).set(b, a);
  }
  for (const m of ['', 'min-', 'max-']) {
    for (const [a, b] of [['width', 'inline-size'], ['height', 'block-size']]) GEMELAS.set(m + a, m + b).set(m + b, m + a);
  }

  /** Prueba valores en un elemento, sin dejar rastro, y devuelve cómo queda la propiedad con cada uno. */
  function medir(el, prop, valores) {
    const estilo = el.ownerDocument.defaultView.getComputedStyle(el);
    const previo = el.getAttribute('style');
    el.style.setProperty('transition', 'none', 'important');
    const medidas = valores.map((v) => {
      el.style.setProperty(prop, v, 'important');
      return estilo.getPropertyValue(prop);
    });
    // Leer el atributo antes de quitarlo: si no, Chrome y WebKit dejan un style="" vacío.
    if (previo === null) el.getAttribute('style'), el.removeAttribute('style');
    else el.setAttribute('style', previo);
    return medidas;
  }

  /** ¿Esta propiedad se hereda? Se le pregunta al navegador: `unset` hereda solo si la propiedad se hereda. */
  function seHereda(el, prop) {
    const [suelta, heredada, inicial] = medir(el, prop, ['unset', 'inherit', 'initial']);
    // Si heredar y no heredar dan lo mismo, no se puede distinguir, y tampoco cambia el resultado.
    return heredada !== inicial && suelta === heredada;
  }

  /** Declaración de `prop` en un bloque, o null. Si el atajo lleva var(), el valor se lee del atajo. */
  function leer(estilo, nombres) {
    let hallada = null;
    for (let i = 0; i < estilo.length; i++) {
      const nombre = estilo[i];
      if (!nombres.includes(nombre)) continue;
      let valor = estilo.getPropertyValue(nombre).trim();
      let escrita = nombre;
      if (!valor && !nombre.startsWith('--')) {
        const partes = nombre.split('-');
        while (!valor && partes.length > 1) {
          partes.pop();
          escrita = partes.join('-');
          valor = estilo.getPropertyValue(escrita).trim();
        }
        if (!valor) escrita = nombre;
      }
      const importante = estilo.getPropertyPriority(nombre) === 'important';
      // Dentro de un mismo bloque: gana la importante y, si empatan, la última.
      if (!hallada || importante || !hallada.importante) hallada = { propiedad: escrita, valor, importante };
    }
    return hallada;
  }

  // ---------- La cascada ----------

  /** Compara dos declaraciones. Devuelve [resultado, criterio]; resultado > 0 si gana a. */
  function competir(a, b) {
    if (a.importante !== b.importante) return [a.importante ? 1 : -1, 'importancia'];
    if (a.enLinea !== b.enLinea) return [a.enLinea ? 1 : -1, 'en-linea'];
    const capas = compararCapas(a.capa, b.capa);
    // Con !important el orden de las capas se invierte.
    if (capas) return [a.importante ? -capas : capas, 'capa'];
    const esp = comparar3(a.especificidad, b.especificidad);
    if (esp) return [esp, 'especificidad'];
    const cerca = (b.distancia ?? Infinity) - (a.distancia ?? Infinity);
    if (cerca) return [cerca, 'cercania'];
    return [a.orden - b.orden, 'orden'];
  }

  const PALABRAS = new Set(['inherit', 'initial', 'unset', 'revert', 'revert-layer']);

  /** ¿La hoja de estilos del navegador dice algo de esta propiedad en este elemento? */
  function loPoneElNavegador(el, prop) {
    const [conNavegador, sinNavegador] = medir(el, prop, ['revert', 'unset']);
    return conNavegador !== sinNavegador;
  }

  /**
   * Explica una propiedad (en su forma larga: `margin-left`, no `margin`).
   * origen: 'autor' | 'navegador' | 'heredado' | 'inicial'.
   */
  function explicar(el, prop) {
    const doc = el.ownerDocument;
    const avisos = new Set();
    const estilo = doc.defaultView.getComputedStyle(el);
    const nombres = [prop];
    if (GEMELAS.has(prop)) {
      if (estilo.writingMode === 'horizontal-tb' && estilo.direction === 'ltr') nombres.push(GEMELAS.get(prop));
      else avisos.add('propiedades lógicas con otra dirección de escritura');
    }

    const candidatas = [];
    const bloques = leerReglas(doc, avisos).map((b) => ({ ...b, d: leer(b.estilo, nombres) })).filter((b) => b.d);
    const si = cumplen(el, bloques);
    for (const bloque of bloques) {
      const { d } = bloque;
      if (bloque.contenedores?.some((c) => !si.has(c))) continue;
      const elegida = elegir(el, bloque);
      if (!elegida) continue;
      candidatas.push({
        ...d, enLinea: false, selector: bloque.visible, orden: bloque.orden, capa: bloque.capa,
        especificidad: elegida.especificidad, distancia: elegida.distancia,
      });
    }
    const enLinea = leer(el.style, nombres);
    if (enLinea) candidatas.push({ ...enLinea, enLinea: true, selector: 'style=""', orden: Infinity, especificidad: [0, 0, 0] });
    candidatas.sort((a, b) => competir(b, a)[0]);

    if (el.getAnimations?.().length) avisos.add('una animación o transición en marcha');

    let vivas = candidatas;
    let ganadora = vivas[0] ?? null;
    let saltadas = 0;
    // revert-layer: se descarta la capa entera y se vuelve a competir.
    while (ganadora?.valor === 'revert-layer') {
      if (ganadora.importante) {
        avisos.add('revert-layer con !important');
        break;
      }
      const { enLinea: linea, capa } = ganadora;
      vivas = vivas.filter((c) => (linea ? !c.enLinea : c.enLinea || compararCapas(c.capa, capa) !== 0));
      ganadora = vivas[0] ?? null;
      saltadas++;
    }

    const palabra = ganadora && PALABRAS.has(ganadora.valor) ? ganadora.valor : null;
    const hereda = seHereda(el, prop);
    let origen;
    if (ganadora && !palabra) origen = 'autor';
    else if (palabra === 'inherit') origen = 'heredado';
    else if (palabra === 'initial') origen = 'inicial';
    else if (palabra !== 'unset' && !prop.startsWith('--') && loPoneElNavegador(el, prop)) origen = 'navegador';
    else origen = hereda ? 'heredado' : 'inicial';

    let heredadoDe = null;
    if (origen === 'heredado') {
      const padre = el.parentElement;
      if (!padre) origen = 'inicial';
      else {
        const arriba = explicar(padre, prop);
        for (const a of arriba.avisos) avisos.add(a);
        if (arriba.origen === 'inicial') origen = 'inicial';
        else heredadoDe = arriba.heredadoDe ?? { elemento: padre, origen: arriba.origen, ganadora: arriba.candidatas.find((c) => c.gana) ?? null };
      }
    }

    return {
      propiedad: prop,
      valorFinal: estilo.getPropertyValue(prop).trim(),
      origen,
      palabra,
      heredadoDe,
      capasDescartadas: saltadas,
      candidatas: candidatas.map((c) => ({
        propiedad: c.propiedad,
        selector: c.selector,
        valor: c.valor,
        importante: c.importante,
        enLinea: c.enLinea,
        capa: c.capa?.nombre ?? null,
        especificidad: c.especificidad,
        gana: c === ganadora,
        // Por qué perdió frente a la ganadora.
        pierdePor: !ganadora || c === ganadora ? null : vivas.includes(c) ? competir(ganadora, c)[1] : 'revert-layer',
      })),
      avisos: [...avisos],
    };
  }

  return { explicar, especificidad, separar, seHereda };
})();
