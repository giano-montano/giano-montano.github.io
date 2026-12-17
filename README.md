# Giano Montaño · portafolio

Un grafo vertical de mis proyectos que se descubre bajando. Cada proyecto es un nodo con un glifo que dibuja su mecanismo, y cada idea que se repite entre ellos es un hilo de color que pasa por los proyectos que la usan.

**En vivo:** https://giano-montano.github.io

## Cómo está hecho

- **Astro**, salida estática. Sin framework de UI.
- **Contenido como datos.** Proyectos, ideas, experiencia, logros y comunidad viven en `src/content/` como Content Collections. Se referencian por ID con `reference()`, sin texto repetido.
- **El grafo sale de las relaciones.** Cada proyecto declara sus ideas con un porqué (`ideas: [{ idea, porque }]`). Los hilos se calculan de ahí en el build; las posiciones de los nodos se componen a mano en `LAYOUT` (`src/pages/index.astro`). Cada proyecto tiene un glifo que dibuja su mecanismo (`src/lib/glifos.ts`).
- **Movimiento con intención** (`src/scripts/`): Lenis para el scroll, los hilos que se dibujan al bajar, una hoja lateral con cámara para cada proyecto o idea, y un cursor propio con una retícula en canvas que se enciende a su alrededor sin ensuciar el texto (`vivo.ts`, compartido por todas las páginas).
- **Piezas didácticas** en SVG animado (`src/components/Piezas.astro`) que explican la decisión de cada proyecto.
- **Casos de estudio** en `/proyectos/[slug]`.
- **Teléfono:** por debajo de 900 px, el grafo pasa a una columna y la hoja ocupa la pantalla.
- **Open Graph por página**, generada en el build con satori y resvg (`src/pages/og/`).
- **Accesibilidad:** contraste AA medido, teclado (Enter abre, Esc cierra y devuelve el foco), foco visible y `prefers-reduced-motion`.

```
src/
  content/            # colecciones: proyectos/*.md, ideas.json, experiencia.json…
  content.config.ts   # esquemas y relaciones
  components/         # Piezas didácticas
  lib/                # glifos, datos del sitio, textos
  pages/              # /, /proyectos/[slug], 404, og/, robots.txt
  scripts/            # inicio.ts (la home) y vivo.ts (cursor, retícula, texto que rueda)
  styles/             # vivo.css (común), inicio.css, caso.css
```

### Agregar un proyecto

1. Crea `src/content/proyectos/<id>.md` con su frontmatter (el esquema está en `src/content.config.ts`).
2. Declara sus `ideas` con un porqué: si comparte alguna, aparece como cuenta en ese hilo; si no, va al pie, en «Y también».
3. Para que sea un nodo, agrégalo a `LAYOUT` en `src/pages/index.astro` con `{ x, y, r }`, y `lado` si lleva bloque de texto; dale un `glifo` y, si es grande, una `ficha`, lo `destacado` y una imagen en `MEDIO`. Revisa a 1440 px que nada choque.
4. Si lleva caso de estudio, pon `caso: true` y escribe el contexto en el cuerpo del Markdown.

## Desarrollo

Requiere Node 22.23 o superior.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # astro check + build
npm run preview
```

QA local (Edge con playwright-core), sobre `npm run preview`:

```sh
node qa/recorrido.mjs http://localhost:4321   # capturas a 1440 y en teléfono, hoja, ideas, casos, 404 y enlaces internos
```

El despliegue a GitHub Pages lo hace `.github/workflows/deploy.yml` en cada push a `main`.

## Diseño

La identidad visual está en [`DESIGN.md`](DESIGN.md): color, tipografía, el grafo, el cursor, los glifos, la hoja y el teléfono.

## Licencia

**El código es libre, el contenido es mío.**

| Qué | Dónde | Licencia |
|---|---|---|
| Código: componentes, grafo, glifos, estilos, scripts y QA | todo lo demás | [MIT](LICENSE) |
| Contenido: textos, datos de los proyectos, capturas, CV y foto | `src/content/`, `src/assets/`, `public/cv.pdf` | © 2026 Giano Montaño, todos los derechos reservados |

Si quieres usar este sitio como base para el tuyo, adelante: toma el código, cambia el contenido por el tuyo y mantén el aviso de la licencia MIT.
