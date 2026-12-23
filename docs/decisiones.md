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

- Secciones **0, 1, 2, 3, 5 y 9**: 55 lecciones y 6 retos. Lo demás aparece «en camino» y se publica por secciones, en orden, desde la 4.
- Flexbox sale antes que las secciones 4 y 8: donde haga falta, un recuadro breve explica lo necesario.
- **Sin proyectos.** La página de Proyectos aparece cuando haya más secciones publicadas.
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
- Nada se mueve solo mientras se lee, salvo la portada. Con «reducir movimiento», los pasos cambian sin transición y la portada queda quieta.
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

Portada, temario, glosario, buscador, Mi progreso (con exportar e importar), 404, **Novedades** y **atlas visual**. El atlas lleva solo las fichas de las secciones publicadas, dice qué cubre y crece con cada sección. Además, una **ficha descargable** por sección publicada.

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

## Publicación

- Repositorio `renzoov/domina-css`.
- **Cloudflare Pages lo sube el usuario, y solo con la primera versión terminada.** Antes, nada.
- MIT para el código y CC BY 4.0 para el contenido. El pie no lleva licencia ni versión.
- Reporte de errores con la plantilla de la familia (`.github/ISSUE_TEMPLATE/`), mapa del sitio, `robots.txt` e imagen para compartir.
- `.claude/` y `skills-lock.json` quedan fuera del repositorio.

## Fases

- [x] **1. Prueba técnica:** cuadro de código aislado, motor de la cascada y corrección de «Iguala el diseño», también en tamaño de teléfono. Hecha el 2026-12-23.
- [ ] **2. Diseño**, por rondas.
- [ ] **3. Muestra:** la estructura y las lecciones 3.1, 5.1 y 9.8. El usuario las revisa y se ajusta el molde.
- [ ] **4. Secciones completas:** 0, 1, 2, 3, 5 y 9, cada una con su Reto, sus fichas y su parte del atlas.
- [ ] **5. Revisión final** y publicación.

## Prueba técnica (2026-12-23)

Chromium 156, Firefox 157 y WebKit 27.2, con `npm run probar`. Código en `src/motor/`, pruebas en `pruebas/` y página temporal en `/prueba`, que se borra en la fase 3.

| Pieza | Resultado |
|---|---|
| Motor de la cascada | Acierta en los 18 casos escritos a mano y en más de 7.000 elementos con hojas al azar, en cada navegador |
| Cuadro aislado | El código del alumno no ejecuta scripts, no sale de su marco, no lee los datos de la web ni descarga nada de fuera |
| «Iguala el diseño» | Acepta flexbox, posición absoluta y márgenes automáticos; rechaza lo que se ve distinto |
| De escribir a ver la explicación, con 151 reglas | Unos 5 ms en Chromium y Firefox, y 62 ms en WebKit |

Lo aprendido:

- El motor cubre `@layer`, `@scope`, anidado, `@media`, `@supports`, `!important`, `style`, herencia y `revert`. Lo que no sabe explicar (`@container`, `@import`, `@scope` dentro de otro) lo dice en `avisos`; nunca adivina. `@container` hace falta en la sección 12.
- Las hojas al azar solo prueban `color`. Los atajos y las propiedades lógicas tienen casos a mano, solo para escritura de izquierda a derecha.
- El HTML del alumno se limpia **antes** de insertarlo: un `<meta refresh>` sacaba al marco de su página en Chrome.
- El navegador descarta el CSS no válido sin avisar, así que el motor no lo ve. Para mostrarlo en las lecciones hará falta comparar con el texto escrito.

## Pendiente

- [ ] Probar `/prueba` en un teléfono real: solo se probó con tamaño de teléfono (390 px).
- [ ] Comprobar que `domina-css` esté libre en Cloudflare Pages.
