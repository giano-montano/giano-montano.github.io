# Giano Montaño · portafolio

Un mapa de mis proyectos y de las ideas que se repiten entre ellos. Cada proyecto es una forma con un glifo que dibuja su mecanismo, y al lado va con qué lo hice y qué decidí. Cada idea es un punto de color unido a los proyectos que la usan.

**En vivo:** https://giano-montano.github.io

## Cómo está hecho

- **Astro**, salida estática. Sin framework de UI.
- **Contenido como datos.** Proyectos, ideas, experiencia, logros y comunidad viven en `src/content/` como Content Collections. Se referencian por ID con `reference()`, sin texto repetido.
- **El grafo sale de las relaciones.** Cada proyecto declara sus ideas con un porqué (`ideas: [{ idea, porque }]`). Las aristas y los hilos del mapa se calculan de ahí en el build, y no hay aristas de relleno.
- **El mapa es SVG estático**, generado en el build (`src/components/Mapa.astro`, `src/lib/mapa.ts`). Las posiciones de proyectos e ideas están compuestas a mano en los datos, no con un layout de fuerzas, y el build avisa si una arista cruza una etiqueta. Cada proyecto tiene un glifo que dibuja su mecanismo (`src/lib/glifos.ts`).
- **JavaScript solo como mejora**, unos 2 KB comprimidos (`src/scripts/inicio.ts`): enciende el mapa según el capítulo y abre la hoja de cada proyecto. Sin JS, todo se lee: cada «Abrir» baja a su ficha.
- **Casos de estudio** en `/proyectos/[slug]`, con View Transitions entre documentos.
- **Open Graph por página**, generada en el build con satori y resvg (`src/pages/og/`).
- **Accesibilidad:** contraste AA medido, navegación completa con teclado, foco visible y `prefers-reduced-motion`.

```
src/
  content/            # colecciones: proyectos/*.md, ideas.json, experiencia.json…
  content.config.ts   # esquemas y relaciones
  components/         # Mapa, Hoja, Glifo, Medio, Vecinos…
  lib/                # geometría del mapa, glifos, datos del sitio
  pages/              # /, /proyectos/[slug], 404, og/, robots.txt
  scripts/inicio.ts   # la única interacción de la home
```

### Agregar un proyecto

1. Crea `src/content/proyectos/<id>.md` con su frontmatter (el esquema está en `src/content.config.ts`).
2. Separa siempre `miParte` de `elEquipo`.
3. Si va en el mapa, dale `posicion: { x, y, r }` (viewBox 1120×900), un `glifo` y, si es grande, una `ficha` y lo `destacado`. Corre el build: si una arista cruza algo, lo avisa y hay que mover la posición.
4. Si lleva caso de estudio, pon `caso: true` y escribe el contexto en el cuerpo del Markdown. Para una presentación propia, declara `componente: Nombre` y crea `src/components/proyectos/Nombre.astro`.

## Desarrollo

Requiere Node 22.23 o superior.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # astro check + build
npm run preview
```

QA local (Edge con playwright-core):

```sh
node qa/render.mjs http://localhost:4321    # capturas a 1440, 1280 y 390
node qa/interaccion.mjs                     # teclado, Esc, atrás, #p-id, ideas, video
```

El despliegue a GitHub Pages lo hace `.github/workflows/deploy.yml` en cada push a `main`.

## Diseño

La identidad visual está en [`DESIGN.md`](DESIGN.md): color, tipografía, formas por tipo de proyecto, gramática del mapa y la hoja de proyecto.

## Licencia

**El código es libre, el contenido es mío.**

| Qué | Dónde | Licencia |
|---|---|---|
| Código: componentes, geometría del mapa, glifos, estilos, scripts y QA | todo lo demás | [MIT](LICENSE) |
| Contenido: textos, datos de los proyectos, capturas, CV y foto | `src/content/`, `src/assets/`, `public/cv.pdf` | © 2026 Giano Montaño, todos los derechos reservados |

Si quieres usar este sitio como base para el tuyo, adelante: toma el código, cambia el contenido por el tuyo y mantén el aviso de la licencia MIT.
