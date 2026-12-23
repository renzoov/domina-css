# domina-css: temario

Aprobado el 2026-12-18. **3 líneas, 26 secciones y 210 lecciones**, más un Reto por sección. Entre corchetes, el año en que la novedad llegó a todos los navegadores principales; «en camino», si aún falta alguno.

**Primera versión:** secciones 0, 1, 2, 3, 5 y 9 (55 lecciones y 6 retos). Las demás salen después, una por una y en orden, empezando por la 4. Las decisiones están en [`decisiones.md`](decisiones.md).

## Línea 1 · El lenguaje

**0. De 1994 a hoy** (7 lecciones)
1. La web sin estilos
2. La propuesta de Håkon Wium Lie
3. Bert Bos y por qué se llama «en cascada»
4. La guerra de los navegadores
5. De CSS2 a «CSS3», y por qué no hay un CSS4
6. Tablas, floats, flexbox y grid: cómo se maquetó cada época
7. Cómo avanza CSS hoy: módulos y Baseline

*Gráfico:* Línea de tiempo: la misma página con el estilo de cada época.

**1. Antes de empezar** (8 lecciones)
1. Qué hace CSS y qué no
2. ¿Estoy listo? El HTML que necesitas
3. Tu primera hoja de estilos
4. Dónde va el CSS: archivo, `<style>`, en línea e `@import`
5. Anatomía de una regla
6. Los estilos que ya trae el navegador
7. DevTools: tu mejor herramienta
8. Por qué CSS no da errores

*Gráfico:* Del HTML sin estilos a la página terminada, regla por regla.

**2. Selectores** (10 lecciones)
1. Tipo, clase e id
2. Combinar: descendientes, hijos y hermanos
3. Atributos
4. Estados: `:hover`, `:focus-visible` y `:active`
5. Por posición: `:nth-child()` y familia
6. Formularios: `:user-valid`, `:checked` y `:disabled`
7. `:is()`, `:where()` y `:not()`
8. `:has()`, el selector que mira hacia dentro
9. Los poco conocidos: `:target`, `:empty`, `:lang()` y más
10. Pseudo-elementos: `::before`, `::after`, `::marker` y más

*Gráfico:* El árbol del documento: se encienden los elementos que elige cada selector.

**3. Cascada, especificidad y herencia** (8 lecciones)
1. Quién gana: la cascada completa
2. Especificidad, sin calculadora
3. Herencia
4. `inherit`, `initial`, `unset` y `revert`
5. `!important` y cuándo se justifica
6. Capas: `@layer`
7. Anidar reglas
8. `@scope` [2026]

*Gráfico:* Un torneo: las reglas compiten y se ve por qué gana una (gráfico central del curso).

**4. Valores, unidades y variables** (11 lecciones)
1. `px`, `em` y `rem`
2. Porcentajes: ¿porcentaje de qué?
3. Pantalla: `vw`, `vh` y `dvh`
4. Zonas seguras del teléfono: `env()`
5. Unidades de texto: `ch` y `lh`
6. `calc()`, `min()`, `max()` y `clamp()`
7. Variables: propiedades personalizadas
8. Variables con tipo: `@property` [2024]
9. Funciones matemáticas: redondeo y trigonometría
10. `attr()`: valores que vienen del HTML [2026]
11. `random()`: azar en CSS [2026]

*Gráfico:* Una regla que se estira según la unidad y el tamaño de la pantalla.

**5. La caja** (9 lecciones)
1. El modelo de caja y `box-sizing`
2. Relleno, borde y margen
3. Márgenes que colapsan
4. Ancho y alto: por qué `height: 100%` no funciona
5. Tamaño según el contenido: `min-content`, `max-content` y `fit-content`
6. `aspect-ratio`
7. Desbordamiento
8. Desaparecer: `display: none`, `visibility` y `opacity`
9. Propiedades lógicas: pensar sin izquierda ni derecha

*Gráfico:* La caja se abre por capas: contenido, relleno, borde y margen.

**6. Color y fondos** (9 lecciones)
1. Nombres, hex, RGB y HSL
2. OKLCH: el color como lo ve el ojo
3. Transparencia y `currentColor`
4. `color-mix()` y colores relativos [2024]
5. Contraste y `contrast-color()` [2026]
6. Fondos e imágenes
7. Varios fondos, recortes y bordes con imagen
8. Degradados: lineal, radial y cónico
9. Modo claro y oscuro con `light-dark()`

*Gráfico:* Espacio de color en 3D: por qué OKLCH da tonos parejos.

**7. Tipografía** (12 lecciones)
1. Familias y fuentes del sistema
2. Fuentes web y `@font-face`
3. Cargar fuentes sin saltos
4. Fuentes variables
5. Detalles finos: ligaduras, versalitas y tipos de números
6. Subrayados, sombras de texto y letra capital
7. Interlineado y medida: texto que se lee bien
8. Alinear, cortar y separar con guiones
9. `text-wrap`: `balance` y `pretty`
10. `text-box`: recortar el espacio sobrante [2026]
11. Listas, contadores y comillas
12. Escritura vertical y otros idiomas

*Gráfico:* Anatomía de una línea de texto: ascendente, línea base e interlineado.

## Línea 2 · Maquetación y movimiento

**8. Flujo y posición** (9 lecciones)
1. El flujo normal: bloque y línea
2. `display`
3. `relative` y `absolute`
4. `fixed` y `sticky`, y por qué a veces no se pega
5. `z-index` y los contextos de apilamiento
6. La capa superior: `dialog` y `popover`
7. `float`: para qué sirve hoy
8. Columnas de texto
9. Tablas: cómo las mide el navegador

*Gráfico:* Capas en 3D: la página se inclina y muestra el orden de `z-index`.

**9. Flexbox** (13 lecciones)
1. La idea: un contenedor y sus hijos
2. Los dos ejes y `flex-direction`
3. Repartir en el eje principal: `justify-content`
4. Alinear en el eje cruzado: `align-items` y `align-self`
5. `gap` y márgenes automáticos
6. Saltar de línea: `flex-wrap` y `align-content`
7. `flex-basis`: el tamaño de partida
8. `flex-grow`: repartir lo que sobra
9. `flex-shrink`: repartir lo que falta
10. El atajo `flex`: qué significa de verdad `flex: 1`
11. Por qué un elemento no se encoge: `min-width: auto`
12. Centrar cualquier cosa
13. Orden visual y accesibilidad

*Gráfico:* Ejes que giran con `flex-direction`, y el espacio libre que se reparte con números a la vista.

**10. Grid** (15 lecciones)
1. La idea: dos ejes a la vez
2. El vocabulario: líneas, pistas, celdas y áreas
3. Definir columnas y filas
4. `fr`: cómo se reparte el espacio
5. `repeat()` y `minmax()`
6. `auto-fit` y `auto-fill`: la diferencia, por fin clara
7. Colocar por líneas y con `span`
8. Áreas con nombre: dibujar la página en el código
9. La cuadrícula implícita
10. `grid-auto-flow` y `dense`
11. Alinear: `justify`, `align` y `place`
12. Superponer sin `position`
13. `subgrid`: hijos que siguen la cuadrícula del padre
14. Por qué `1fr` a veces se desborda
15. Mampostería: `grid-lanes` (en camino)

*Gráfico:* La cuadrícula se dibuja línea por línea y los elementos se acomodan.

**11. Flexbox y grid en la práctica** (7 lecciones)
1. ¿Flexbox o grid? El mapa para decidir
2. Una barra superior que no se rompe
3. Una galería que se acomoda sola
4. Tarjetas con títulos y botones alineados
5. El esqueleto de una página completa
6. Una portada tipo revista
7. Combinarlos: grid por fuera, flexbox por dentro

*Gráfico:* El mismo diseño armado con cada uno, lado a lado.

**12. Diseño adaptable** (10 lecciones)
1. De la pantalla al componente: cómo cambió el diseño adaptable
2. El viewport y mobile first
3. Media queries con rangos
4. Preferencias del usuario: movimiento, contraste y tema
5. Tamaños fluidos
6. Adaptar sin media queries
7. Container queries
8. Unidades de contenedor
9. Consultas de estilo [2026]
10. Imágenes adaptables y `object-fit`

*Gráfico:* La misma tarjeta en tres contenedores de distinto tamaño.

**13. Posicionar con anclas** (4 lecciones)
1. El problema de los globos de ayuda
2. Anclar un elemento [2026]
3. Si no cabe, que cambie de lado
4. Anclas con `popover`: un menú sin JavaScript

*Gráfico:* Un globo de ayuda que sigue a su botón y cambia de lado.

**14. Efectos visuales** (8 lecciones)
1. Sombras
2. Bordes redondeados y formas de esquina
3. Filtros y `backdrop-filter`
4. Modos de mezcla
5. Recortar: `clip-path` y `shape()` [2026]
6. Máscaras
7. Texto alrededor de una forma
8. Estilizar SVG

*Gráfico:* Capas de una imagen que se recortan, mezclan y filtran.

**15. Transformaciones y transiciones** (6 lecciones)
1. Mover, rotar, escalar e inclinar
2. Transformaciones en 3D
3. Transiciones
4. Curvas de aceleración y `linear()`
5. Animar al aparecer: `@starting-style` [2024]
6. Animar `display` y la altura automática

*Gráfico:* Curva de aceleración junto al objeto que se mueve.

**16. Animaciones** (7 lecciones)
1. `@keyframes`
2. Retraso, repetición y estado final
3. Combinar animaciones
4. Movimiento en un trayecto
5. Escalonar con `sibling-index()` [2026]
6. Animar con el scroll [2026]
7. Movimiento con sentido, y cuándo no animar

*Gráfico:* Línea de tiempo con los fotogramas clave.

**17. Scroll y transiciones de vista** (5 lecciones)
1. Desplazamiento suave y `scroll-snap`
2. Barras de desplazamiento y `scrollbar-gutter`
3. Carruseles solo con CSS (en camino)
4. Transiciones de vista en la misma página [2025]
5. Transiciones entre páginas [2026]

*Gráfico:* Dos páginas que se funden en una.

## Línea 3 · CSS en el día a día

**18. Componentes reales** (8 lecciones)
1. Botones con todos sus estados
2. Cursor, selección de texto y eventos del puntero
3. Formularios: `accent-color` y `field-sizing` [2026]
4. El `<select>` personalizable (en camino)
5. Tablas que se leen en el teléfono
6. Tarjetas
7. Navegación y menús
8. Estilos para imprimir

*Gráfico:* Un componente armado pieza por pieza.

**19. Accesibilidad** (6 lecciones)
1. Foco visible
2. Ocultar bien: a la vista o al lector de pantalla
3. Contraste y tamaño del texto
4. Movimiento reducido
5. Colores forzados y alto contraste
6. El orden visual frente al del teclado

*Gráfico:* La misma pantalla vista con distintas necesidades.

**20. Arquitecturas CSS** (11 lecciones)
1. Qué pasa cuando el CSS crece, y qué resuelve una arquitectura
2. OOCSS: separar estructura y apariencia
3. SMACSS: clasificar los estilos
4. BEM: nombrar por bloque, elemento y modificador
5. ITCSS: el triángulo invertido
6. Atomic CSS y las utilidades: la idea detrás de Tailwind
7. CUBE CSS: trabajar a favor de la cascada
8. Estilos aislados: CSS Modules y CSS-in-JS
9. La arquitectura moderna: `@layer` y `@scope`
10. La misma página, armada con cada una
11. ¿Cuál elijo? Combinar sin complicarse

*Gráfico:* La misma página desarmada en piezas según cada arquitectura.

**21. Organizar el CSS** (7 lecciones)
1. Un reinicio moderno
2. Tokens de diseño y temas
3. CSS en componentes web: Shadow DOM
4. `if()`: condiciones dentro de una propiedad (en camino)
5. `@function`: tus propias funciones (en camino)
6. Revisar CSS escrito con IA
7. Refactorizar CSS antiguo

*Gráfico:* Un sistema: de la variable al componente y a la página.

**22. Herramientas** (6 lecciones)
1. Sass hoy: qué sigue aportando
2. PostCSS y Lightning CSS
3. Tailwind: la idea y cuándo conviene
4. Bootstrap y las librerías de componentes
5. Stylelint y el orden del código
6. Baseline y `@supports`: usar lo nuevo con red

*Gráfico:* El camino del CSS: lo que escribes y lo que llega al navegador.

**23. Cómo dibuja el navegador** (5 lecciones)
1. Del texto a los estilos calculados
2. El árbol de render
3. Layout: calcular medidas
4. Pintar y componer
5. Qué cuesta cada propiedad

*Gráfico:* El recorrido: estilos, medidas, pintura y composición.

**24. Rendimiento** (5 lecciones)
1. CSS que bloquea la carga
2. Encontrar CSS sin usar
3. Animar sin trabar la página
4. `contain` y `content-visibility` [2025]
5. Evitar saltos de diseño

*Gráfico:* Una animación fluida frente a una que se traba, cuadro por cuadro.

**25. Depurar CSS** (4 lecciones)
1. Un método para encontrar el fallo
2. Los fallos más comunes y su causa
3. Flexbox y grid en DevTools
4. Pruebas visuales

*Gráfico:* Detective: un diseño roto y sus pistas.

## De dónde sale: libros frente a lo actual
Se revisaron los **índices** (no el contenido) de 13 libros de la carpeta `LIBROS\Libros\FrontEnd\CSS`, que tiene más de 50:
- **Base del temario (7):** *CSS in Depth* (2.ª ed.), *CSS: The Definitive Guide* (5.ª ed.), *CSS Master* (3.ª ed.), *CSS Mastery* (3.ª ed.), *CSS Secrets*, *Tiny CSS Projects* y *Unleashing the Power of CSS*.
- **Contraste, solo capítulos (6):** *Modern CSS*, *Architecting CSS*, *Modern CSS with Tailwind* (2.ª ed.), *CSS Refactoring*, *Mastering CSS Grid* y *Pro CSS3 Animation*.
- **El resto no se usó:** muchos son de la época de CSS3 o ediciones anteriores de estos.

**Desfasado en parte de los libros:** maquetar con `float`, prefijos de navegador escritos a mano, `normalize.css` como punto de partida, Compass, y Sass como requisito para tener variables y anidado.

**Nuevo, según los datos de Baseline (paquete `web-features` 3.51.0):**
- **2026, en todos los navegadores:** `@scope` (marzo), consultas de estilo (mayo), `field-sizing` (junio), `sibling-index()` y `text-box` (agosto), animaciones con el scroll (octubre), y anclas, transiciones entre páginas, `attr()` y `random()` (diciembre).
- **En camino:** `grid-lanes` (solo Safari), carruseles con CSS (solo Chrome y Edge), `if()`, `@function` y `<select>` personalizable (falta Firefox).

