# domina-css: decisiones

Acordadas el 2026-12-23 en una sesión de preguntas y respuestas (grill-me, una pregunta a la vez). El temario está en [`temario.md`](temario.md). Desde ahora este documento es la referencia; `ideas/domina-css.md` queda como historia.

## Producto

- Web de la familia domina-*, en español, para aprender **CSS a fondo**, incluido lo menos usado. Sin cuentas ni servidor.
- **Público:** quien ya sabe HTML básico, con enlaces a domina-html. No hace falta JavaScript.
- **Lo que la distingue:** es muy gráfica y muestra lo que CSS esconde, es decir, **por qué** un elemento se ve así.
- **El navegador es el motor:** no se descarga ningún compilador.
- **Base técnica: domina-go** (menú, líneas, página de lección, práctica, progreso, glosario y buscador), sin su motor. De domina-js se toma el iframe aislado; de domina-web, las animaciones con GSAP y la franja «Quién lo creó». Las piezas se copian, sin librería compartida. El diseño es nuevo.
- Sass, Tailwind y Bootstrap, solo como lecciones cortas. Las métricas web y los patrones de carga van en domina-renderizado.

## Primera versión

- Secciones **0, 1, 2, 3, 5 y 9**: 55 lecciones y 6 retos (desde el 2026-12-24, también la 4, la 6 y la 7). Lo demás aparece «en camino» y se publica por secciones, en orden, desde la 4.
- Flexbox sale antes que las secciones 4 y 8: donde haga falta, un recuadro breve explica lo necesario.
- **Sin proyectos** en la primera versión. La página `/proyectos` se hizo el 2026-12-24: botón arriba en todas las páginas, sin menú lateral, y el logo y «Volver a las lecciones» llevan al inicio. Son nueve tarjetas en bento, tres por ruta, en `src/datos/proyectos.ts`; cada una dice «En camino» hasta que se le pone su `slug`.
- **Los nueve proyectos** (2026-12-25) son un YAML cada uno en `src/content/proyectos`. Se escribe el CSS por pasos y se compara con el modelo midiendo cajas y estilos en varias vistas (anchos y estados simulados), no comparando texto: vale cualquier solución que se vea igual. `pide` y `prohibe` se usan solo cuando importa el cómo. Todo valor que haga falta para acertar tiene que estar dicho en `haz`. En «Rescatar una web antigua» la `base` va vacía, porque el CSS fuera de capas ganaría a las capas. El código se guarda en el navegador y al final se descarga una página suelta. Prueba: `pruebas/proyectos.test.mjs` (`PROYECTO=menu` para uno solo).
- **Después de la v1:** minijuego de flexbox (lo primero), página libre de Rayos CSS, vista de capas en 3D (con la sección 8), simulador de grid y botón «ver cómo está hecho».

## Lecciones

Los bloques con (*) van siempre:

1. **Míralo** (*): una demostración que sorprende o está rota, antes de explicar.
2. **Pruébalo** (*): un control que cambia **una sola** propiedad, con el código cambiando a la vez.
3. **La idea** (*): la explicación a detalle, en párrafos cortos y con más gráficos.
4. **El código** (*): el cuadro editable de HTML y CSS, con el resultado al lado.
5. **Predice:** elegir entre varias imágenes antes de ver la respuesta.
6. **¿Por qué no funciona?** (*): el error típico, qué se espera, qué pasa y cómo se arregla.
7. **Ahora lo entiendes** (*): vuelve la demostración del principio, explicada o arreglada.
8. **En resumen** (*): de 3 a 5 ideas y un resumen dibujado.

- **Historia (sección 0):** la pregunta, el gráfico, el relato con sus fuentes y el resumen.
- Un gráfico por idea. Las analogías dibujadas son siempre las mismas en todo el curso.
- **Referencia de método: Josh Comeau.** Se toma el método, nunca sus textos, dibujos, analogías, ejemplos ni diseño. Lo mismo con los libros: solo son un mapa de temas.

## Ejercicios

De 3 a 4 por lección, en el cuadro «¡A practicar!» de la derecha; se desbloquean al acertar.

1. **Elige la respuesta**, muchas veces entre imágenes.
2. **Sé la cascada:** decidir qué regla gana y por qué.
3. **Caza el selector:** escribir un selector que encienda justo los elementos pedidos.
4. **Iguala el diseño:** un modelo y tu versión. Se corrige por medidas y estilos calculados, así que vale más de una solución.
5. **Detective:** encontrar y arreglar la causa de un diseño roto.
6. **Autoevaluación:** 4 preguntas antes de cada Reto, con enlaces a lo que conviene repasar.

El **Reto** de cada sección mezcla varios y cierra con un «Iguala el diseño» más grande. La sección 0 usa solo preguntas y ordenar hechos.

## Piezas interactivas

- **Cuadro de código:** HTML y CSS editables en un iframe aislado, ancho que se estira, Reiniciar, Copiar y «Ver los ejes o las cajas».
- **Rayos CSS, dentro de las lecciones:** reglas que compiten, ganadora y motivo, caja y herencia. Usa un motor propio con pruebas, el mismo del torneo de la cascada y de «Sé la cascada». Cada ejemplo preparado se comprueba contra el navegador real.
- **Simulador de flexbox:** ejes y cálculo del reparto con números a la vista.
- **Un solo reproductor** para todas las explicaciones animadas: reproducir, pausar, avanzar por pasos y velocidad.
- **Ficha visual de cada propiedad:** todos sus valores dibujados. Se escribe una vez y sirve en la lección y en el atlas.

### Animaciones

- **CSS nativo en los ejemplos.** El código que ve el alumno nunca usa GSAP. **GSAP** queda para las explicaciones.
- Nada se mueve solo mientras se lee, salvo la portada y el agua de los botones de las tres rutas, arriba (pedido el 2026-12-23). Con «reducir movimiento», los pasos cambian sin transición y la portada queda quieta.
- GSAP se descarga solo donde se usa, al llegar a la animación.
- Cada animación lleva descripción en texto y se maneja con el teclado.

### Novedades de CSS

- Insignia **Baseline** con el año, o **«en camino»**. Los datos salen de `web-features` al compilar.
- Si el navegador no entiende algo, se avisa y se muestra una imagen o grabación corta del resultado. El código se puede leer y editar igual. **Sin *polyfills*.**
- Las lecciones «en camino» dicen en qué navegadores funcionan hoy. Ningún ejercicio obligatorio depende de ellas.
- La web en sí usa solo CSS ya asentado o con alternativa.

### Teléfono y teclado

- El resultado va arriba, siempre visible; debajo, pestañas de CSS y HTML, con CSS abierta. La práctica pasa al final de la lección.
- Nada depende solo de arrastrar: también hay botones o un deslizador. Nada depende solo de pasar el ratón: `:hover` lleva un botón «Simular».
- El contenedor que se estira ofrece anchos fijos: teléfono, tableta y computadora.
- Una fila con los signos `{ } : ; . # -` acompaña al teclado del teléfono.
- Todo se puede terminar desde el teléfono.

## Código de los ejemplos

- **Nombres en español**, sin tildes ni ñ y con guiones: `.boton-principal`, `--color-principal`, `@keyframes aparecer`. En inglés queda lo que fija CSS y lo que nadie traduce.
- Los comentarios y los textos de la página llevan tildes.
- En la sección 20, cada arquitectura sigue su forma: `.tarjeta__titulo--grande`.
- Una lección de la sección 1 explica la convención y avisa que en muchos equipos esos nombres van en inglés.

## Páginas de la v1

Portada, glosario, buscador, Mi progreso (con exportar e importar), 404, **Novedades** y **atlas visual**. El atlas lleva solo las fichas de las secciones publicadas, dice qué cubre y crece con cada sección. Además, una **ficha descargable** por sección publicada.

**Portada**, con el menú lateral de siempre y en este orden:

1. **Entrada:** nombre, frase, «Empezar» y una página que se viste regla por regla.
2. **¿Por qué cuesta CSS?** Falla en silencio, las propiedades dependen unas de otras y las reglas que deciden no se ven; qué hace esta web con cada una.
3. **Pruébalo aquí:** un cuadro con dos o tres controles y su código.
4. **Quiénes lo crearon:** Håkon Wium Lie y Bert Bos, con el mismo peso; 1994, el CERN y el enlace a domina-html. Sus nombres y el de CSS, siempre animados.
5. **El camino:** las tres líneas, con lo publicado y lo que está en camino.

## Diseño

- **Solo modo oscuro.** Cada ejemplo va en un marco con su propio fondo, que puede ser claro. La lección 6.9 cambia el tema dentro del ejemplo.
- **Estructura de la familia:** menú lateral, selector de líneas arriba a la derecha y práctica a la derecha.
- **Por rondas, siempre con varias propuestas:**
  1. 10 bocetos en oscuro. Cada uno muestra la portada y una lección con piezas que funcionan: cuadro de código, control en vivo y caja por capas.
  2. Paletas y tipografías.
  3. Logo y favicon.
  4. Pie de página.
  5. Imagen para redes.
- Contenido, relleno, borde y margen tienen siempre el mismo color en toda la web, y también una etiqueta.
- Ningún boceto se parece a las otras webs de la familia ni al blog de Josh Comeau.
- **Ronda 1 (2026-12-23):** se conservó el 4, Papel recortado. Los otros nueve (Cascada, Sastrería, Vitral, Carta de ajuste, Sintetizador, Vista por capas, Teatro, Rotulista y Bloques) están en `docs/bocetos/descartados/ronda-1/`.
- **Ronda 2 (2026-12-23), elegido el 13, Arrecife.** Se comparó con: 4 Papel recortado, 11 Azulejos, 12 Origami, 13 Arrecife, 14 Ciudad de noche, 15 Selva, 16 Plastilina, 17 Papel picado, 18 Geometría y 19 Libro desplegable. Se ven con `node pruebas/ver-bocetos.mjs`; se comprueban con `pruebas/bocetos.mjs` y se fotografían con `pruebas/fotos-bocetos.mjs`.
- **Paletas y tipografías (2026-12-23), elegidas Laguna y Fredoka** (texto Lexend, código Red Hat Mono; valores en `docs/bocetos/arrecife/opciones.js`). Se comparó entre seis de cada una en `docs/bocetos/arrecife/`, combinables en vivo. Paletas: Laguna, Abismo, Caribe, Coral rojo, Bosque de algas y Atardecer. Letras: Fredoka, Titan One, Bagel Fat One, Grandstander, Chango y Bricolage. Se comprueban con `pruebas/arrecife.mjs`.
- **Logo y favicon (2026-12-23), elegido el 4, Burbuja.** Al construir la web, afinar una versión del favicon para 16 píxeles. Se comparó entre ocho en `docs/bocetos/logos/`: Pez caja, Pez C, Entre llaves, Burbuja, Medusa, Capas de agua, Coral # y Gafas de buceo.
- **Pie (2026-12-23), elegidas la franja 3, Olas y barquito, y la firma 1, Llena de agua, colocada debajo del párrafo.** Se comparó entre seis franjas y seis firmas combinables en `docs/bocetos/pies/`. Franjas: Fondo de arena, Cardumen, Olas y barquito, Burbujas, Medusas y Submarino. Firmas: Llena de agua, De burbujas, Flotando, Escamas, Pez que escribe y Luz del agua. Se comprueban con `pruebas/pies.mjs`.
- **Letras (2026-12-23):** las latinas van dentro de la hoja de estilos, como en domina-go. Descargadas aparte, la página se veía un instante con otra letra y saltaba.
- **Cambio de página (2026-12-23):** `@view-transition` evita el cuadro oscuro que se veía entre dos páginas. No se activa en Safari: WebKit 27.2 se cierra al hacerla con estas páginas (con dos páginas mínimas, no).
- **Página de cada ruta (2026-12-23):** los botones de arriba y los de la portada llevan a `/el-lenguaje`, `/maquetacion-y-movimiento` y `/css-en-el-dia-a-dia`: botón para empezar (o seguir) y una tarjeta por sección. Los textos y dibujos están en `src/datos/rutas.ts`. En la web se dice «ruta», no «línea».
- **Fondo (2026-12-23):** olas en capas, elegidas por el usuario y oscurecidas para que mande el texto. El cardumen se descartó: por detrás cruzan solo cinco peces como los de la portada, lentos y al 28 % de opacidad (tres en el teléfono). En todas las páginas menos la portada; quietos con «reducir movimiento».
- **Lección (2026-12-23):** el reparto de domina-go: texto a la izquierda, hasta 900 px, y la práctica con el resto, de 420 a 760 px. Los botones de las rutas miden 44 px de alto. Pedido por el usuario.
- **Portada, quiénes crearon CSS (2026-12-23):** todo centrado bajo el 1994, y algunas burbujas llevan dentro los signos de CSS. Pedido por el usuario.
- **Botones de las tres rutas (2026-12-23), elegido el 6, Marea,** con el agua siempre en movimiento. Se comparó entre ocho en `docs/bocetos/rutas/`.
- **Imagen para compartir (2026-12-23), elegida la 5, Burbuja.** Se comparó entre seis de 1200 por 630 en `docs/bocetos/compartir/`: Arrecife, 1994, Bajo la superficie, Caja por capas, Burbuja y Una regla. Se generan con `node pruebas/compartir.mjs`.

## Publicación

- Repositorio `renzoov/domina-css`.
- **Cloudflare Pages lo sube el usuario, y solo con la primera versión terminada.** Antes, nada.
- MIT para el código y CC BY 4.0 para el contenido. El pie no lleva licencia ni versión.
- Reporte de errores con la plantilla de la familia (`.github/ISSUE_TEMPLATE/`), mapa del sitio, `robots.txt` e imagen para compartir.
- `.claude/` y `skills-lock.json` quedan fuera del repositorio.

## Fases

- [x] **1. Prueba técnica:** cuadro de código aislado, motor de la cascada y corrección de «Iguala el diseño», también en tamaño de teléfono. Hecha el 2026-12-23.
- [x] **2. Diseño**, por rondas. Terminado el 2026-12-23.
- [x] **3. Muestra:** la estructura y las lecciones 3.1, 5.1 y 9.8. Aprobada el 2026-12-23, con un solo cambio: el pie, más pequeño.
- [x] **4. Secciones completas:** las 26, cada una con su Reto, sus fichas y su parte del atlas. Terminada el 2026-12-24.
- [ ] **5. Revisión final.** Publicada el 2026-12-25 en https://domina-css.pages.dev; falta la revisión del usuario.

## Prueba técnica (2026-12-23)

Chromium 156, Firefox 157 y WebKit 27.2, con `npm run probar`. Código en `src/motor/`, pruebas en `pruebas/` y página temporal en `/prueba`, borrada en la fase 3: sus pruebas pasaron a la lección 3.1.

| Pieza | Resultado |
|---|---|
| Motor de la cascada | Acierta en los 18 casos escritos a mano y en más de 7.000 elementos con hojas al azar, en cada navegador |
| Cuadro aislado | El código del alumno no ejecuta scripts, no sale de su marco, no lee los datos de la web ni descarga nada de fuera |
| «Iguala el diseño» | Acepta flexbox, posición absoluta y márgenes automáticos; rechaza lo que se ve distinto |
| De escribir a ver la explicación, con 151 reglas | Unos 5 ms en Chromium y Firefox, y 62 ms en WebKit |

Lo aprendido:

- El motor cubre `@layer`, `@scope`, anidado, `@media`, `@supports`, `@container` (desde la sección 12), `!important`, `style`, herencia y `revert`. Lo que no sabe explicar (`@import`, `@scope` dentro de otro) lo dice en `avisos`; nunca adivina. Para `@container` le pregunta al navegador con una hoja temporal.
- Las hojas al azar solo prueban `color`. Los atajos y las propiedades lógicas tienen casos a mano, solo para escritura de izquierda a derecha.
- El HTML del alumno se limpia **antes** de insertarlo: un `<meta refresh>` sacaba al marco de su página en Chrome.
- El navegador descarta el CSS no válido sin avisar, así que el motor no lo ve. Lo resuelve `src/motor/descartes.ts`, que lee el texto escrito y le pregunta al navegador por cada declaración.

## Muestra (2026-12-23)

- **Contenido:** una lección es un `.mdx` en `src/content/lecciones/<seccion>/`. Los bloques son componentes de `src/components/leccion/` y las gráficas propias, de `src/components/grafico/`. El menú sale de `docs/temario.md`.
- **Cada dibujo de un ejemplo es CSS de verdad**, aislado en su propia sombra (`Muestra`), nunca una imagen. Lo que se puede editar va en el marco aislado.
- **Gráfica central de la cascada:** las reglas son burbujas que suben y se quedan en el nivel donde pierden. Quién pierde y dónde lo decide el motor, no el texto.
- **Pruebas:** `npm run probar`. Resuelven todos los ejercicios en los tres navegadores y comprueban la cascada, el reparto de `flex-grow` y las respuestas contra el navegador real. La velocidad se mide aparte (`velocidad.solo.mjs`).
- **Ver la web compilada:** `npm run build` y `node pruebas/servidor.mjs`.
- **Sin temario en página propia** (decidido el 2026-12-24): Mi progreso ya muestra las tres rutas con todas sus secciones y lecciones.

## Fase 4, sección por sección

- [x] **Sección 0, De 1994 a hoy (2026-12-23):** 7 lecciones, autoevaluación y Reto. Falta que el usuario la revise.
- Piezas nuevas: `Pestanas`, `Autoevaluacion` y el ejercicio «Ordena los hechos», que sirven para todo el curso; las de `src/components/historia/` son solo de esta sección.
- Los hechos se tomaron de las fuentes originales (W3C, el borrador de 1994) y cada lección las enlaza. Las fechas de Baseline salen de `web-features` al compilar.
- La página «vestida» de cada época es una recreación propia, y la lección lo dice.

- [x] **Línea 1 completa, secciones 1 a 7 (2026-12-24):** el usuario pidió terminarla entera, así que las secciones 4, 6 y 7 se adelantan a la 9 y ya no esperan a la versión siguiente. Falta que el usuario la revise.
- Piezas nuevas para todo el curso: `Ficha` (los valores de una propiedad, dibujados), `Soporte` (se ve solo si el navegador no entiende algo) y `Arbol` (qué enciende cada selector).
- Gráficos nuevos: `Peso` (especificidad), `Regla` (unidades), `Anillo` (HSL y OKLCH en 3D) y `Linea` (anatomía de una línea de texto).
- **`pruebas/css.test.mjs`** pregunta a cada navegador si entiende todo el CSS que enseñan las lecciones y comprueba que cada control cambie el dibujo. Los errores a propósito y las novedades sin soporte se anotan en `APOSTA`.
- Las pruebas no ven si un dibujo **enseña** lo que dice. Hay que mirar cada lección a ojo: así salieron textos que cabían cuando debían salirse y comparaciones iguales.
- Los márgenes de `Muestra` se ponen a cero con `*`, no con `:host *`, que pesaba más que un selector de etiqueta y borraba los márgenes de los ejemplos.
- No todos los navegadores traen el diccionario de guiones: los dibujos de `hyphens` llevan `&shy;`.
- `prohibe` en un ejercicio exige una `trampa`: un CSS que se ve bien pero no cumple. En `elementos` se puede pedir una pieza, como `li::marker`.

- [x] **Línea 2 completa, secciones 8 a 17 (2026-12-24):** escrita entera a petición del usuario. Falta que la revise.
- Gráficos nuevos: `Pisos` (`z-index` en 3D), `Ejes`, `Rejilla`, `Duelo` (flexbox y grid a la vez), `Contenedores`, `Globo` (anclas), `Efectos`, `Curva`, `LineaTiempo`, `Fusion` y `Vistas` (una transición de vista de verdad).
- `Prueba` y `Cuadro` aceptan `repite`: ponen el botón «Reproducir». Con «reducir movimiento», la animación no arranca hasta que se pulsa.
- `Muestra` y `Prueba` aceptan `ancho`: si hay menos sitio, el dibujo se encoge entero. `Prueba` lo calcula sola cuando el control cambia un `width`.
- **El motor mide las transiciones en su final.** Sin eso, una respuesta correcta salía mal si se comprobaba con la transición a medias.
- Un ejercicio sobre `prefers-reduced-motion` no puede ser «Iguala»: a quien pide menos movimiento, el inicio ya le iguala la solución.
- Chromium 156 coloca mal un `offset-path` quieto con porcentajes; animado, bien. Los dibujos fijos llevan píxeles. `shape()` como trayecto no va igual en los tres.
- `container-type` aísla los contadores de CSS: dentro de un contenedor, `counter()` vuelve a empezar.

- [x] **Línea 3 completa, secciones 18 a 25 (2026-12-24):** escrita entera a petición del usuario. Falta que la revise.
- Gráficos nuevos: `Armado` (un componente pieza por pieza), `Miradas` (la misma página para distintas personas), `Arquitecturas`, `Sistema` (de la variable a la página), `Camino` (del editor al navegador), `Recorrido` (estilos, medidas, pintura y composición), `Cuadros` (fluida o trabada, cuadro por cuadro) y `Detective`.
- Los tamaños de `Camino` y la salida de Lightning CSS que enseñan las lecciones se midieron de verdad. Lo que es solo un dibujo de la idea lo dice.
- `if()` y `@function` aún no están en Firefox: sus dibujos están hechos con CSS corriente y llevan `Soporte`. El aviso de descartes ya entiende un `if()` de varias líneas.
- El marco del `Cuadro` monta las sombras escritas en el HTML (`<template shadowrootmode>`), que el analizador deja sin montar, y las limpia igual que el resto.
- En `Ficha` y `Muestra`, los hijos directos van detrás de dos `<style>`: ahí se cuenta con `:nth-of-type`, no con `:nth-child`.
- `astro check` y `astro build` a la vez se pisan el almacén de datos: uno detrás de otro.

## Páginas de apoyo (2026-12-24)

- [x] **Atlas visual, Glosario y Novedades**, y Mi progreso renovado, a petición del usuario. Falta que los revise.
- **Atlas (`/atlas`):** no se escribe. `src/util/fichas.ts` lee las `Ficha` de cada lección al compilar, así que crece solo. Si una lección no dibuja valores, sale el dibujo de su resumen. La sección 0 no tiene fichas.
- **Novedades (`/novedades`):** los textos están en `src/datos/novedades.ts`; las fechas y versiones salen de `web-features`. Las que cambien de estado se mueven solas de «En camino» a su año al actualizar ese paquete. La página le pregunta al navegador qué entiende (`src/guiones/entiende.ts`) y la prueba lo compara con los datos.
- **Glosario (`/glosario`):** `src/datos/glosario.ts`. Cada palabra enlaza a su lección y a su dibujo del atlas. Si la lección no existe, la web no compila.
- **Mi progreso:** las secciones se pliegan y se abre la que toca; cada Reto superado pinta un pez.
- **Fichas descargables (`/fichas/domina-css-<seccion>.pdf`):** 25, de la sección 1 a la 25; la 0 es historia y no lleva. Las ideas y el dibujo salen del resumen de cada lección; el código corto, de la lección o de `src/datos/fichas.ts`. La página `/ficha/<seccion>` es la fuente y `pruebas/pdf.mjs` hace el PDF. **Si cambia una lección, hay que ejecutar `npm run fichas`:** `pruebas/fichas.test.mjs` avisa si un PDF se quedó viejo. Los dibujos van como imagen porque los filtros y las máscaras no se ven en todos los lectores de PDF. Se descargan desde la ruta, el Reto y el atlas.
- Pruebas en `pruebas/apoyo.test.mjs`. Los estilos comunes están en `src/estilos/apoyo.css`.

## Velocidad y buscadores (2026-12-25)

- **Lighthouse, en local:** computadora, 99 y 100 de rendimiento; teléfono, entre 78 y 99 según la página y la medida, que varía mucho. Accesibilidad, buenas prácticas y SEO, 100. El 96 de accesibilidad del atlas es un aviso de contraste falso.
- **Lighthouse, en la dirección real:** teléfono, entre 80 y 85 (portada 85, lección 80, atlas 81, proyecto 81); computadora, portada 100 y proyecto 87. Accesibilidad, buenas prácticas y SEO, igual que en local. Medido antes de quitar los saltos.
- **Sin saltos al cargar:** el hueco del resultado de un proyecto se reserva en el HTML con la primera vista del paso 1, y `Base.astro` pide las letras antes de dibujar. Sin eso, en el teléfono algunos proyectos saltaban 0,2 o 0,3 (Google pide menos de 0,1).
- **El editor de los proyectos se abre al acercarse,** como en las lecciones: la carga inicial bajó de 314 a 137 KiB.
- **Las letras siguen dentro del CSS** aunque Lighthouse proponga sacarlas: así el texto no salta.
- **La prueba de velocidad ya no frena la CPU:** el freno simulado de Chromium era lo que variaba, no la web.
- **Atlas:** los dibujos fuera de la pantalla no se calculan (`content-visibility`) y su alto cambia al llegar. Por eso los enlaces a una sección se recolocan hasta que todo queda quieto.
- **Google:** `sitemap.xml`, `robots.txt`, dirección canónica, verificación de Search Console (el mismo código que las webs hermanas) y datos estructurados: `WebSite` en la portada y el camino (`migas`) en las demás.

## Pendiente

- [ ] Probar las lecciones en un teléfono real: solo se probaron con tamaño de teléfono (390 px).
- [ ] Añadirla en Google Search Console y enviar `sitemap.xml`.
- [ ] Recargar varias veces una lección en un Firefox normal. El de Playwright se congeló 4 veces en unas 390 cargas muy seguidas, también abierto sin Playwright; una página mínima con tres marcos, ninguna en 407. Causa sin encontrar.
- Con varias páginas a la vez, el navegador deja a algunas sin fotogramas y Playwright espera por ellos: por eso a veces se agota un clic en las pruebas. No es de la web. Si vuelve, la prueba escribe el «Estado de la página».
- **Firefox devuelve los estilos vacíos hasta que dibuja el marco.** El agente espera a tenerlos (`conEstilos`) antes de explicar o medir.
