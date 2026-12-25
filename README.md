# domina.css

**Baja a ver cómo funciona CSS.** Un curso gratis, en español y sin cuentas, de tu primer selector a encontrar por qué una página va lenta. Muy gráfico: mueves un valor y ves qué cambia, qué regla gana y por qué.

**Sitio:** https://domina-css.pages.dev

![Portada de domina.css](docs/imagenes/portada.webp)

## Qué tiene el curso

| | |
|---|---|
| **3 rutas** | El lenguaje, Maquetación y movimiento y CSS en el día a día |
| **26 secciones** | Cada una termina con un Reto |
| **210 lecciones** | Cortas, con dibujos hechos con CSS de verdad, no con imágenes |
| **763 ejercicios** | De elegir, igualar un diseño, cazar elementos con un selector, ordenar, encontrar el fallo y decir qué regla gana |
| **9 proyectos** | Se hacen en el navegador, paso a paso, y al final te llevas la página |
| **25 fichas en PDF** | Lo esencial de cada sección, para imprimir |

Solo hace falta saber HTML básico. No se usa JavaScript.

## Cómo es una lección

Lees una idea, la ves dibujada y la cambias tú. El cuadro de código muestra el resultado al momento y responde a **«¿Quién gana?»**: qué reglas compiten por una propiedad, cuál se queda y por qué pierden las demás. También avisa de lo que el navegador descarta en silencio.

![Una lección, con la práctica a la derecha](docs/imagenes/leccion.webp)

En «Iguala el diseño» se compara lo que se ve, no el código: vale cualquier solución que quede igual.

## El temario

**Ruta 1 · El lenguaje** (74 lecciones)

| # | Sección | Lecciones |
|---|---|---|
| 0 | De 1994 a hoy | 7 |
| 1 | Antes de empezar | 8 |
| 2 | Selectores | 10 |
| 3 | Cascada, especificidad y herencia | 8 |
| 4 | Valores, unidades y variables | 11 |
| 5 | La caja | 9 |
| 6 | Color y fondos | 9 |
| 7 | Tipografía | 12 |

**Ruta 2 · Maquetación y movimiento** (84 lecciones)

| # | Sección | Lecciones |
|---|---|---|
| 8 | Flujo y posición | 9 |
| 9 | Flexbox | 13 |
| 10 | Grid | 15 |
| 11 | Flexbox y grid en la práctica | 7 |
| 12 | Diseño adaptable | 10 |
| 13 | Posicionar con anclas | 4 |
| 14 | Efectos visuales | 8 |
| 15 | Transformaciones y transiciones | 6 |
| 16 | Animaciones | 7 |
| 17 | Scroll y transiciones de vista | 5 |

**Ruta 3 · CSS en el día a día** (52 lecciones)

| # | Sección | Lecciones |
|---|---|---|
| 18 | Componentes reales | 8 |
| 19 | Accesibilidad | 6 |
| 20 | Arquitecturas CSS | 11 |
| 21 | Organizar el CSS | 7 |
| 22 | Herramientas | 6 |
| 23 | Cómo dibuja el navegador | 5 |
| 24 | Rendimiento | 5 |
| 25 | Depurar CSS | 4 |

## Proyectos

| # | Proyecto | De qué va |
|---|---|---|
| 1 | [Tarjeta de perfil](https://domina-css.pages.dev/proyectos/tarjeta-de-perfil) | Una foto, un nombre y un botón. Parece poco, hasta que cuidas cada espacio. |
| 2 | [Receta para leer e imprimir](https://domina-css.pages.dev/proyectos/receta-para-imprimir) | Una página cómoda de leer en la cocina y limpia en papel. |
| 3 | [Etiquetas de oferta](https://domina-css.pages.dev/proyectos/etiquetas-de-oferta) | Una sola pieza y muchas versiones, cambiando variables. |
| 4 | [Menú que se adapta](https://domina-css.pages.dev/proyectos/menu-que-se-adapta) | En pantalla grande, una fila. En el teléfono, un panel que entra deslizándose. |
| 5 | [Página de un restaurante](https://domina-css.pages.dev/proyectos/pagina-de-un-restaurante) | Una página completa: portada, carta y horario. Se ve bien en cualquier pantalla y se mueve con gusto. |
| 6 | [Galería de fotos](https://domina-css.pages.dev/proyectos/galeria-de-fotos) | Fotos de tamaños distintos que encajan solas y crecen al mirarlas. |
| 7 | [Panel claro y oscuro](https://domina-css.pages.dev/proyectos/panel-claro-y-oscuro) | Tarjetas, menú y gráficas que cambian de tema sin tocar una sola pieza. |
| 8 | [Formulario de registro](https://domina-css.pages.dev/proyectos/formulario-de-registro) | Avisa a tiempo, explica cada error y se usa entero con el teclado. |
| 9 | [Rescatar una web antigua](https://domina-css.pages.dev/proyectos/rescatar-una-web-antigua) | Quita los `!important`, ordena por capas y que siga viéndose igual. |

![Un proyecto: los pasos a la izquierda y el resultado a la derecha](docs/imagenes/proyecto.webp)

## Páginas de apoyo

- **[Atlas visual](https://domina-css.pages.dev/atlas):** 554 dibujos con los valores de cada propiedad, para buscar por cómo se ve.
- **[Novedades](https://domina-css.pages.dev/novedades):** lo último de CSS, a qué sustituye y si tu navegador ya lo entiende.
- **[Glosario](https://domina-css.pages.dev/glosario):** 101 palabras, con su dibujo y su nombre en inglés.
- **[Mi progreso](https://domina-css.pages.dev/progreso):** lo que llevas. Se guarda solo en tu navegador y puedes llevártelo a otro con una copia.

## Cómo está hecho

- [Astro](https://astro.build) 7 con MDX. Genera páginas estáticas.
- Un motor propio que explica la cascada, en `src/motor/`, comprobado contra Chromium, Firefox y WebKit.
- Cada ejemplo editable corre en un marco aislado, sin acceso a la web ni a tus datos.
- [CodeMirror](https://codemirror.net) 6 para el editor y [GSAP](https://gsap.com) para algunas animaciones.
- Las fuentes Fredoka, Lexend y Red Hat Mono.

## Trabajar en el proyecto

Necesitas Node.js 22.23.4 o más nuevo.

```bash
npm install
npm run dev       # servidor de desarrollo
npm run build     # comprueba los tipos y genera la web en dist/
npm run preview   # sirve dist/ para revisarla
npm run fichas    # regenera los PDF: hace falta al cambiar una lección
npm run probar    # todas las pruebas, en tres navegadores (antes: npx playwright install)
```

```text
src/content/lecciones/   una lección por archivo .mdx, en la carpeta de su sección
src/content/proyectos/   los pasos de cada proyecto, en YAML
src/components/          lección, gráficos, historia y portada
src/datos/               temario, proyectos, glosario y novedades
src/guiones/             editor, ejercicios, proyectos y progreso
src/motor/               la cascada, los avisos y el marco aislado
pruebas/                 pruebas con Playwright
docs/                    temario y decisiones
```

El menú sale de [`docs/temario.md`](docs/temario.md), y las decisiones del curso están en [`docs/decisiones.md`](docs/decisiones.md).

La web es para **Cloudflare Pages**: orden de compilación `npm run build`, carpeta de salida `dist` y la versión de Node de [`.node-version`](.node-version).

## Reportar un error

[Abre un _issue_](https://github.com/renzoov/domina-css/issues/new/choose) por un error en una lección, un problema del sitio o una sugerencia.

## Licencia

- **El código**, bajo licencia [MIT](LICENSE).
- **El contenido educativo**, bajo [CC BY 4.0](LICENSE-CONTENIDO.md): puedes copiarlo y adaptarlo si das crédito a domina.css.
