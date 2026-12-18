# DESIGN.md · identidad visual del portafolio de Giano Montaño

> Fuente de verdad **visual** del sitio. El contenido vive en `src/content/`.
> Quien lo modifique tiene criterio: si algo de aquí se ve mal construido, manda el buen gusto, y el cambio se anota en este documento con el porqué.

---

## 1. La idea

**«Construyo con agentes de IA: yo decido la arquitectura, pongo las reglas y reviso.»** Es la frase del centro de la web, y cada proyecto la respalda con evidencia.

La home es un **grafo vertical** que se descubre bajando. Cada proyecto es un nodo circular con un glifo que dibuja su mecanismo; los grandes llevan al lado su nombre, una ficha en mono, lo destacado y una imagen. Cada **idea que se repite es un hilo de color** que baja por la página y pasa por los proyectos que la usan, como una línea de metro. Los proyectos chicos son **cuentas** ensartadas en el hilo de su idea.

Se siente **viva**: los hilos se dibujan con el scroll, los nodos aparecen y su glifo hace lo que dice, el cursor es un nodo más y el fondo es una retícula que se enciende a su alrededor.

**Lo que evita:**
- La grilla de tarjetas iguales y el look de plantilla.
- Explicar la interfaz con texto. Las palabras van solo donde hacen falta.
- Una leyenda de ideas: el nombre de cada una aparece una sola vez, donde empieza su hilo.
- Movimiento genérico: todo lo que se mueve está atado al grafo, a los glifos o al cursor.

## 2. Principios

1. **Cada proyecto tiene su dibujo.** Un glifo que muestra su mecanismo (§7), no un ícono genérico.
2. **Las ideas son hilos.** Lo que une a dos proyectos se ve como una línea continua de un color.
3. **El grafo es la estructura.** No hay una sección de proyectos aparte: el grafo es la home.
4. **Una sola señal.** El cobalto marca lo destacado, lo activo y el foco. No decora.
5. **Enseñar con lo visual.** La hoja de cada proyecto lleva capturas, video, diagramas y piezas animadas que explican la decisión, no solo texto.
6. **Lo honesto se ve.** «Lo que hice» dice solo lo propio, con precisión.

## 3. Color

Papel cálido, tinta y un azul cobalto.

| Token | Valor | Uso | Contraste sobre el suelo |
|---|---|---|---|
| `--suelo` | `#EEEBE4` | fondo | — |
| `--hoja` | `#F8F6F1` | panel de la hoja | — |
| `--tinta` | `#17171A` | texto, bordes de nodo | 15.0:1 |
| `--tinta-2` | `#5D5B56` | texto secundario, fichas | 5.7:1 |
| `--linea` | `#CDC7BA` | retícula, separadores, bordes suaves | decorativo |
| `--acento` | `#2B44FF` | lo destacado, foco, linterna | 5.2:1 |

Un color por idea, todos con 4.5:1 o más sobre el suelo, porque sus nombres van en texto chico:

| Idea | Token | Valor |
|---|---|---|
| Con agentes, con reglas | `--i-agentes` | `#13743A` |
| La IA propone, no decide | `--i-ia` | `#B91C1C` |
| Grafos de conocimiento | `--i-grafos` | `#1D4ED8` |
| RAG | `--i-rag` | `#6D28D9` |
| Medir antes de afirmar | `--i-medir` | `#BE185D` |
| Fuera de mi laptop | `--i-nube` | `#0369A1` |
| Editable sin código | `--i-cms` | `#854D0E` |
| Coordinar y guiar | `--i-guiar` | `#B43C0C` |

## 4. Tipografía

- **Archivo**, variable, autoalojada (`@fontsource-variable/archivo`, eje de ancho). Títulos a `wdth 125` y peso 800, con tracking negativo; texto a ancho normal.
- **Martian Mono** (`@fontsource-variable/martian-mono`) para los datos: fichas, fechas, nombres de ideas, rótulos de sección.
- Escala: nombre 112 px (54 px en teléfono), títulos de sección 64 px, cierre 120 px, texto 17 px.

## 5. El grafo

- Lienzo de 1200 px de ancho; las posiciones de los nodos están en `LAYOUT` (`src/pages/index.astro`). `lado` dice de qué lado va el bloque de texto de los grandes.
- **El orden cuenta:** primero los pesos pesados (la tesis, IGP, FIEESoft, Museo, DSC) y, entre ellos, los chicos que les son cercanos, para dar aire: Synapse y Grafos narrativos junto a la tesis; el agente de DSC y Leo junto a DSC. Club Bedrock va al final.
- Con el orden y los lados fijos, la `y` exacta y el desvío de cada hilo se ajustaron midiendo cuánto hilo pasa por encima de los títulos (pesa más) y de las capturas, sin dejar huecos grandes.
- Los hilos se calculan por idea en el build, con un desvío propio para que no corran todos por el mismo sitio.
- Los nombres de las ideas van en una capa encima de hilos y nodos, con un halo del color del suelo, en un punto de su primer tramo que no tape nada.
- Las cuentas eligen solas un punto libre de su hilo; lo que no comparte ninguna idea va al pie, en «Y también».
- **Si se mueve algo en `LAYOUT`:** revisar a 1440 px que los bloques no choquen.

## 6. El cursor y la retícula

- El cursor es un **anillo y un punto**. Sobre un nodo, el anillo se ajusta a él; sobre un hilo, toma su color y muestra el nombre de la idea; sobre una captura, se llena y dice «ver» o «video».
- La retícula vive en un canvas fijo. Alrededor del cursor, los puntos crecen y se tiñen de cobalto (la linterna), y una línea punteada lo une al nodo más cercano.
- **El texto se protege:** la linterna se apaga sobre las líneas de texto cercanas y baja de intensidad cuando el cursor está encima de un texto.
- Solo con mouse; en pantallas táctiles o con `prefers-reduced-motion` se usa el cursor del sistema.

## 7. Glifos

Viven en `src/lib/glifos.ts` (viewBox -50..50). Se pintan con `currentColor` y `--glifo-acento`. Al aparecer y al pasar el cursor, cada uno hace lo que dice (estilos en `src/styles/inicio.css`).

| Proyecto | Dibujo | Qué cuenta |
|---|---|---|
| InfoKnows | Grafo con un nodo tachado | El LLM propone; una regla rechaza |
| Reading Companion | Libro con marcador; lo que viene, tapado | Anti-spoiler en la recuperación |
| Museo | Contenedores C4 conectados | Arquitectura |
| Hack with DSC | Enjambre de puntos | 579 personas |
| DSC PUCP | Grupos chicos con su gente | El modelo de squads |
| Ideathon | Muchas ideas; dos salen con alcance | Ideas con alcance |
| Guevara | Grilla de 22 casillas | Catálogo de 22 equipos |
| FIEESoft | Hoja de cálculo → base de datos | Migración de 6,000 registros |
| Ctrl+Educa | Propuesta → respuesta con check | Que ninguna propuesta quede sin respuesta |
| KallpaQuest | Personaje en pixel art | El juego |
| Grafos narrativos | Dos grafos iguales: txt = { } | El formato no cambió el resultado |
| claudiomorro («Agente de DSC») | Prompt de terminal dentro de un chat | Agentes de código detrás de un bot |
| Leo bot | Lista de palabras y nube de puntos que se funden en un globo | RAG híbrido: BM25 y embeddings |
| LISN · IGP | Arco de 50 instrumentos | La red de instrumentos |
| CLIP | Imagen ↔ texto | Búsqueda cruzada |
| RAG Ablation | Dos barras: .41 → .56 | El resultado medido |
| Synapse | Tres voces y un grafo en medio | Discusión que se vuelve grafo |
| ENIGMA | Serie mensual con un pico | Apagones |
| Club Bedrock | Carnet del titular con su familia; la cuota, pagada | La membresía |

Si se suma un proyecto, su glifo sigue la regla: el mecanismo propio en 2 o 3 trazos, tinta más un detalle en cobalto.

## 8. La hoja

- Un clic en un nodo, una cuenta, un hilo o una píldora abre la **hoja**: un panel a la derecha de hasta 620 px. En el teléfono ocupa toda la pantalla.
- Con un proyecto, la cámara encuadra el nodo junto con su bloque de texto en el espacio que queda libre.
- Orden: tipo y contexto, título, resumen, pieza didáctica, galería, «Lo que hice», cifras, «La decisión», «Lo que aprendí», límites, ideas con su porqué y enlaces.
- Las **piezas didácticas** (`src/components/Piezas.astro`) son SVG animados que explican una decisión: el flujo de InfoKnows, las alertas del IGP, la cuota de Club Bedrock, los 579 de Hack, las barras de RAG, el Lighthouse de Guevara.
- Cada hoja tiene su enlace: `/#p-<id>` para un proyecto y `/#i-<id>` para una idea.

## 9. Trayectoria, sobre mí y cierre

- **Dónde estuve:** un riel que se dibuja con el scroll. Cada lugar es una estación con sus proyectos como píldoras; los logros y la comunidad son estaciones menores, cuyo detalle aparece al pasar el cursor o con el foco.
- **Sobre mí:** la foto en un círculo, como un nodo más; la intro, la ciudad y tres hechos fuera del código; debajo, el stack en cuatro columnas.
- **Hablemos:** el correo en grande y los enlaces.

## 10. Casos de estudio

`/proyectos/[slug]`: el nodo con su glifo en grande, el título ancho y una columna de lectura de 760 px con el contexto, lo que hice, la decisión (con su pieza y su diagrama), los resultados, la galería, lo aprendido, el stack, los enlaces y las ideas con los otros proyectos que las comparten. Mismo cursor y misma retícula que la home.

## 11. Movimiento

- Curva base `cubic-bezier(.23, 1, .32, 1)`. Scroll suave con Lenis.
- Al cargar: el nombre entra letra por letra y el grafo se descubre hasta el primer pliegue.
- Los enlaces de texto **ruedan**: dos capas, la de abajo en cobalto.
- Con `prefers-reduced-motion`: sin animaciones, sin Lenis, los hilos dibujados de entrada y el cursor del sistema.

## 12. Teléfono

Por debajo de 900 px, el grafo pasa a **una columna**: nodos y cuentas en el orden en que bajan, unidos por una línea del color de su primera idea, con sus ideas como pequeñas etiquetas que abren la hoja de la idea. La hoja ocupa toda la pantalla.

## 13. Voz

- Español, primera persona, frases cortas y verbos concretos («Escribí», «Definí», «Coordiné»).
- Cada cifra con su contexto.
- Una etiqueta por intención: «Ver caso de estudio», «Ver demo», «Ver repo», «Ver video».
- Sin excepción: no inflar el rol, no inventar y no publicar nada que no esté confirmado.

## 14. Accesibilidad y rendimiento

- Contraste AA medido (§3). Foco visible en cobalto. «Saltar al contenido» al primer Tab.
- Nodos y cuentas se abren con Enter o espacio; Esc cierra la hoja y devuelve el foco.
- Imágenes con `astro:assets` (WebP) y carga diferida; fuentes autoalojadas en subset latino, con la principal precargada.
- OG por página, generada en el build con satori: la home lleva el grafo; cada caso, su nodo.

## 15. Tokens

```css
:root {
  --suelo: #eeebe4; --hoja: #f8f6f1; --tinta: #17171a; --tinta-2: #5d5b56; --linea: #cdc7ba; --acento: #2b44ff;
  --f-display: 'Archivo Variable'; --display-ancho: 125; --display-peso: 800; --display-track: -0.03em;
  --f-texto: 'Archivo Variable'; --f-dato: 'Martian Mono Variable';
  --i-agentes: #13743a; --i-ia: #b91c1c; --i-grafos: #1d4ed8; --i-rag: #6d28d9;
  --i-medir: #be185d; --i-nube: #0369a1; --i-cms: #854d0e; --i-guiar: #b43c0c;
  --ease: cubic-bezier(.23, 1, .32, 1);
}
```
