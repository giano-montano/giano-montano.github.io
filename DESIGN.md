# DESIGN.md · identidad visual del portafolio de Giano Montaño

> Fuente de verdad **visual** del sitio. El contenido vive en `src/content/`.
> Quien lo modifique tiene criterio: si algo de aquí se ve mal construido, manda el buen gusto, y el cambio se anota en este documento con el porqué.

---

## 1. La idea

**«Construyo con agentes de IA: yo decido la arquitectura, pongo las reglas y reviso.»** Es la frase del centro de la web, y cada proyecto la respalda con evidencia.

La portada es un **mapa de proyectos e ideas** sobre un suelo oscuro, con la retícula de un plano. Cada proyecto es una forma con su glifo, que dibuja su mecanismo. Al lado van su nombre, una ficha en mono (quién y con qué) y lo destacado: la decisión o el resultado. Las ideas que se repiten entre proyectos son **puntos de color**, colocados entre los proyectos que las usan y unidos a ellos con aristas cortas. Al hacer scroll, el mapa se queda fijo y se van encendiendo partes de él: lo que hago se descubre en capítulos, sin comprimirlo todo en una pantalla.

**Lo que evita:**
- El dark genérico: círculos iguales, resplandor, degradados.
- El «espagueti»: aristas largas que cruzan el mapa. Las aristas son cortas y nunca pisan un texto; las relaciones lejanas aparecen al activar un proyecto.
- Capturas de pantalla como nodos del grafo: a ese tamaño no se leen.
- Un panel que cambia con el hover y obliga a adivinar que hay que hacer clic para fijarlo.
- La grilla de tarjetas, el hero con degradado y las listas que solo se llenan con datos.

## 2. Principios

1. **Cada proyecto tiene su dibujo.** Un glifo que muestra su mecanismo (§7), no un ícono genérico.
2. **Las ideas son lugares.** Lo que une a dos proyectos tiene un punto propio en el mapa; la arista dice «esto también está aquí».
3. **Suelo para recorrer, papel para leer.** El mapa vive sobre el suelo oscuro; todo lo que se lee con calma es una hoja de papel.
4. **Una sola señal.** El verde agua marca dónde estuve, lo activo y lo destacado. No decora.
5. **Las aristas explican o no están.** Solo las cortas están siempre; el resto aparece al activar algo, cada una con su porqué.
6. **Lo honesto se ve.** «Mi parte» y «lo que hizo el equipo» son dos bloques distintos en cada proyecto.

## 3. Color

Un solo suelo, **pizarra**, en toda la home. Sin cambios de color con el scroll: los capítulos se distinguen por lo que se enciende, no por el fondo. La luz viene del papel (hojas, paneles, cuerpo de los casos de estudio) y del cierre: la última banda (contacto y CV) es papel.

La paleta toma el pizarra y el verde agua de [brittanychiang.com](https://brittanychiang.com); la retícula, del lienzo de herramientas de grafos como React Flow y Obsidian.

| Token | Hex | Uso | Contraste medido |
|---|---|---|---|
| `--noche` | `#0F172A` | Suelo de la home y cabecera de los casos | — |
| `--noche-2` | `#1E293B` | Superficies elevadas sobre el suelo (chips, rótulos) | — |
| `--linea` | `#334155` | Contornos, retícula y líneas en reposo. **Solo decorativo** | 1.72 sobre noche |
| `--papel` | `#F1F5F9` | Texto sobre el suelo; fondo de las hojas | 16.3 sobre noche |
| `--papel-2` | `#94A3B8` | Texto secundario sobre el suelo; **bordes de controles** | 6.96 / 5.71 sobre noche-2 |
| `--papel-3` | `#CBD5E1` | Bordes y separadores dentro de la hoja | decorativo |
| `--tinta` | `#0F172A` | Texto sobre papel | 16.3 |
| `--tinta-2` | `#475569` | Texto secundario sobre papel | 6.92 |
| `--senal` | `#5EEAD4` | Dónde estuve, estado activo, foco, lo destacado sobre el suelo | 12.07 sobre noche, 9.89 sobre noche-2 |
| `--senal-papel` | `#0F766E` | La señal cuando va sobre papel (texto, enlaces, barra de cifra) | 5.0 sobre papel |

**Colores de idea.** Son datos categóricos (una idea, un color), no acentos de interfaz. Pintan los puntos de idea, sus aristas, la leyenda y los chips. Dentro de un panel oscuro puesto sobre papel, la clase `.nocturno` recupera la variante clara.

| Idea | Sobre el suelo | Sobre papel |
|---|---|---|
| Con agentes, con reglas | `#86EFAC` | `#15803D` |
| La IA propone, no decide | `#FCA5A5` | `#B91C1C` |
| Grafos de conocimiento | `#93C5FD` | `#1D4ED8` |
| RAG | `#C4B5FD` | `#6D28D9` |
| Medir antes de afirmar | `#F9A8D4` | `#BE185D` |
| Fuera de mi laptop | `#7DD3FC` | `#0369A1` |
| Editable sin código | `#FDE68A` | `#854D0E` |
| Coordinar y guiar | `#FDBA74` | `#C2410C` |

Todos superan 4.5:1 sobre su fondo (sobre el suelo, entre 9.4 y 14.3; sobre papel, entre 4.6 y 6.5).

**Prohibido:** degradados de color, resplandores, glassmorphism, sombras de color, la señal como fondo de un área grande.

## 4. Tipografía

- **Schibsted Grotesk** (400, 500, 700, 900): todo lo que se lee.
- **IBM Plex Mono** (400, 500): solo datos y metadatos (fichas, cifras con unidad, dominios, la leyenda de ideas).
- Autoalojadas con `@fontsource`, subset latino, `font-display: swap`; precargar Schibsted 900 y 400.

| Rol | Estilo |
|---|---|
| Nombre en la portada | 900, `clamp(52px, 6.4vw, 92px)`, line-height .86, tracking -0.035em |
| Tesis | 700, 21–24 px, line-height 1.3, en `--senal` |
| Título de capítulo | 900, 40 px, line-height 1.05 |
| Título de hoja | 900, 28 px, line-height 1 |
| Cuerpo | 400, 16–17 px, line-height 1.55, máximo 68 caracteres por línea |
| Secundario | 400, 14 px |
| Dato en mono | 500, 12–13 px. Nunca menos de 12 sobre el suelo |
| Cifra grande | 900, 32–40 px, cifras tabulares, unidad en mono |

Siempre en oración (sentence case). Sin mayúsculas espaciadas ni rótulos en mono sobre cada bloque: «Mi parte», «Se conecta con». El énfasis va en peso de la misma familia, nunca cambiando de fuente.

## 5. Formas

**La forma dice qué es.** Va como contorno de cada proyecto del mapa y como marco de cada glifo:

| Forma | Significa | Ejemplos |
|---|---|---|
| Hexágono | Comunidad | DSC PUCP, Hack with DSC, Ideathon |
| Cuadrado redondeado (radio 22 a escala del mapa) | Equipo | Museo, Reading Companion, Ctrl+Educa, Grafos narrativos, KallpaQuest |
| Círculo | Investigación o tesis | InfoKnows, CLIP, RAG Ablation, ENIGMA |
| Cuadrado recto | Cliente o institución | Guevara, FIEESoft, LISN · IGP, VentRey, Lex Certa |
| Hoja con esquina doblada | Documento | AGENTS.md |

Radios de interfaz, solo estos: **999** (botones y chips), **14** (hojas y paneles), **0** (marcos de captura).

## 6. Gramática del mapa

- **Proyecto:** su forma (§5) en `--linea`, 1.5 px, con el glifo (§7) adentro: tinta `--papel` y el detalle en `--senal`. Tres tamaños: radio 44–46 para los casos de estudio y los proyectos de cliente, 32 para los equipos con caso, 20–24 para el resto.
- **Dónde estuve:** un punto `--senal` en la esquina superior derecha de cada proyecto.
- **Etiquetas**, del lado que quede libre (`posicion.etiqueta`): en los grandes, nombre (700, 18), ficha (mono 13.5, `--papel-2`) y lo destacado (600, 14, `--senal`); en los chicos, solo el nombre (600, 14). Todos los textos llevan un borde del color del suelo que recorta la retícula.
- **Punto de idea:** círculo de radio 5.5 en el color de la idea, con un halo de radio 11. Su nombre va en la leyenda de la cabecera y en el `title` del punto, no sobre el mapa.
- **Aristas:** rectas de 1.4 px en el color de la idea, del borde del punto al borde del proyecto. Solo se dibujan si miden 300 unidades o menos.
- **Hilos:** las relaciones lejanas. Son curvas punteadas (6/5) en el color de la idea, **invisibles en reposo**. Aparecen al activar un proyecto, nunca más de 5, y rodean el nombre, los demás proyectos y todas las etiquetas. Si no hay camino limpio, ese vecino igual se enciende, con el contorno punteado en el color de la idea.
- **Retícula:** puntos `--linea` cada 22 px, una cruz de registro cada 110 px y un punto en señal cada 154 px, con otro ritmo para que la trama no se repita igual. Se desvanece hacia los bordes.
- **Composición a mano:** las posiciones de proyectos (`posicion`) e ideas (`punto`) viven en los datos, sobre un viewBox de 1120×900. No hay layout automático de fuerzas. El build revisa que ninguna arista cruce una etiqueta, otro proyecto o el nombre, y avisa si algo choca (`choquesDeComposicion` en `src/lib/mapa.ts`).
- **Atenuación:** al activar algo, el resto baja a 30% de opacidad, salvo lo conectado; las aristas no conectadas bajan a 18%.

## 7. Glifos

Viven en `src/lib/glifos.ts` (viewBox -50..50). Se pintan con `currentColor` y `--glifo-acento`, así sirven sobre el suelo y sobre papel.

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
| Agente de certificados | Sobre detrás de una compuerta con check | Nada sale sin aprobación |
| KallpaQuest | Personaje en pixel art | El juego |
| Grafos narrativos | Dos grafos iguales: txt = { } | El formato no cambió el resultado |
| claudiomorro | Prompt de terminal dentro de un chat | Agentes de código detrás de un bot |
| LISN · IGP | Arco de 50 instrumentos | La red de instrumentos |
| CLIP | Imagen ↔ texto | Búsqueda cruzada |
| RAG Ablation | Dos barras: .41 → .56 | El resultado medido |
| Synapse | Tres voces y un grafo en medio | Discusión que se vuelve grafo |
| ENIGMA | Serie mensual con un pico | Apagones |

Si se suma un proyecto, su glifo sigue la regla: el mecanismo propio en 2 o 3 trazos, tinta + un detalle en señal.

## 8. La home: scroll de descubrimiento

**Escritorio (≥ 1100 px):** dos columnas.
- **Izquierda, el mapa:** `position: sticky`, alto del viewport. No se mueve con el scroll; cambia lo que está encendido. El nombre va como HTML sobre el SVG, así que no hay reencuadre del viewBox.
- **Derecha, el carril** (unos 400 px): los capítulos pasan con el scroll como hojas de papel. Cuando un capítulo entra en pantalla (IntersectionObserver), el mapa enciende sus proyectos y sus aristas.
- **Cabecera**, arriba del mapa: rol, enlaces (GitHub, LinkedIn, Correo, Descargar CV) y la leyenda de ideas.

**Capítulos:**
0. **Portada.** En el mapa: nombre al centro, tesis y la línea de presentación. En el carril: la hoja **«Cómo trabajo con agentes de IA»**, visible sin scroll.
1. **En equipo:** Museo, Reading Companion, Ctrl+Educa, Grafos narrativos.
2. **Comunidad:** DSC PUCP, Hack with DSC (con Kchimbo y ENIGMA dentro), Ideathon, capacitaciones.
3. **Solo, de punta a punta:** InfoKnows, FIEESoft, Guevara.
4. **Ideas que se repiten:** chips de las ideas en el carril. Tocar una enciende su punto, sus aristas y, con el contorno en su color, los proyectos lejanos que también la usan. Una idea a la vez; por defecto, «Con agentes, con reglas».
5. **También construí:** los proyectos chicos del mapa como tarjetas, y el resto como lista.
6. **Trayectoria y logros:** línea de tiempo. El mapa se atenúa.
7. **Sobre mí:** bici, urbanismo, Reto Ciclovial, Green Cycle, limpieza de playa.
8. **Cierre, banda de papel a todo el ancho:** contacto, Descargar CV y stack agrupado (sin barras de porcentaje).

**Móvil y tablet (< 1100 px):** un solo hilo vertical, sin mapa sticky.
- La portada muestra el nombre y la tesis, y debajo el mapa completo a lo ancho, sin etiquetas (a ese ancho no se leen).
- Cada capítulo abre con un recorte del mismo SVG (otro viewBox) que muestra solo sus proyectos, y debajo sus tarjetas.
- La hoja de proyecto se abre a pantalla completa.

**Sin JavaScript** todo se lee: el mapa es SVG estático y el contenido es HTML. El JS solo agrega el encendido por scroll y la hoja de proyecto.

## 9. La hoja de proyecto (el panel derecho)

**El problema que evita:** un panel que cambia con el hover obliga a adivinar que un clic lo fija.

- **Hover o foco en un proyecto:** solo resalta (el proyecto, sus aristas, sus puntos de idea y sus hilos) y muestra un rótulo flotante. El rótulo lleva el nombre, «Abrir» y hasta 3 ideas con su color, su porqué y a qué proyectos llega cada una. Se coloca en el primer lugar libre que no tape el proyecto activo, sus vecinos ni el nombre. **El panel no cambia.**
- **Clic, Enter o Espacio:** abre la hoja del proyecto en el carril, encima de los capítulos. La hoja se queda abierta hasta cerrarla.
- **Cabecera de la hoja:** tipo y forma, título, botón cerrar de 44 px y «2 de 4» con anterior/siguiente dentro del capítulo.
- **Cerrar:** con el botón, con Esc o abriendo otro proyecto. El foco vuelve al nodo de origen y el scroll del carril queda donde estaba.
- **Enlace directo:** la URL lleva `#p-<id>`. El botón atrás del navegador cierra la hoja.
- **Al abrir,** el foco pasa al título de la hoja.

**Orden del contenido:**
1. Medio (abajo).
2. Qué es (1 o 2 líneas).
3. «Mi parte» y «Lo que hizo el equipo», en dos bloques.
4. Cifras grandes.
5. Decisión clave.
6. «Se conecta con»: una lista con cada idea, su porqué y «También en…», con enlaces que abren esos proyectos.
7. Enlaces.
8. «Ver caso de estudio», si existe.

**Medios: en las hojas sí, en el mapa nunca.**
- **Captura:** dentro de un marco de navegador (radio 0, borde `--papel-3`, barra superior con el dominio en mono), recortada a una región legible al ancho de la hoja y servida a 2×. Nunca la página entera achicada.
- **Video:** póster + botón de play. El iframe de `youtube-nocookie` se carga solo al hacer clic.
- **Diagrama:** el C4 o un diagrama propio en SVG.
- **Fotos de eventos:** solo las ya públicas y nunca con menores.
- **Sin material:** el glifo en grande.

## 10. Casos de estudio

Llevan página propia: **InfoKnows, Museo, Reading Companion, Ctrl+Educa y Guevara**. FIEESoft se queda solo con hoja, porque el código es privado y las capturas necesitan permiso. Si aparece material, se le hace página.

**Plantilla:**
- Cabecera corta sobre el suelo: el glifo en grande, el título, una línea y el rol en un chip.
- Cuerpo en papel, columna de lectura de 68 caracteres: Contexto, Mi parte y la del equipo, Decisión clave (con diagrama), Resultados (cifras), Límites (dichos con honestidad), Enlaces, Se conecta con (mini-mapa de los vecinos, en un panel `.nocturno`).
- Transición: el glifo del nodo se transforma en el de la cabecera, con View Transitions entre documentos y un `view-transition-name` por proyecto.

## 11. Movimiento

- Curva única: `cubic-bezier(.23, 1, .32, 1)`.
- Hover: 120 ms. Encendido del mapa: 200 ms. La hoja entra en 240 ms (desliza 24 px y aparece) y sale en 180 ms.
- Nada flota ni respira: nada se mueve solo.
- Con `prefers-reduced-motion`: solo fundidos, o nada.

## 12. Íconos

SVG en línea, trazo de 1.5 px, `currentColor`: externo, cerrar, anterior/siguiente, play, GitHub, LinkedIn, correo, descargar. Sin emoji en ningún control.

## 13. Voz

- Español, primera persona, frases cortas y verbos concretos («Escribí», «Definí», «Coordiné»).
- Cada cifra con su contexto y su límite («en laboratorio», «13 sílabos»).
- Una etiqueta por intención: «Abrir», «Ver caso de estudio», «Ver demo», «Ver repo», «Ver video», «Descargar CV».
- Sin excepción: no inflar el rol, no inventar y no publicar nada que no esté confirmado.

## 14. Foto de Giano

La home no lleva retrato: su imagen es el mapa, y un retrato competiría con el nombre al centro. La foto va una sola vez, en «Sobre mí», como hoja de papel con borde `--papel-3` y sin radio.

## 15. Accesibilidad y rendimiento

- AA medido (tablas de §3). Foco: anillo de 2.5 px en `--senal`, con 3 px de separación. Todo blanco táctil de 44 px como mínimo.
- Cada proyecto del mapa es un `<a>` a su `#p-id`, en un orden del DOM que sigue la lectura. Los puntos de idea llevan `title`; la leyenda de ideas es una lista con su nombre. Todas las fichas están además como HTML para lectores de pantalla y sin JS.
- Presupuesto en la home: menos de 15 KB de JS comprimido, 2 familias tipográficas en subset, imágenes con `astro:assets` (WebP) y las capturas cargadas en diferido.
- Lighthouse de 95 o más en las cuatro categorías.
- OG: la de la home es el mapa de proyectos e ideas sobre el suelo, generada al hacer el build.

## 16. Tokens

```css
:root{
  --noche:#0F172A; --noche-2:#1E293B; --linea:#334155;
  --papel:#F1F5F9; --papel-2:#94A3B8; --papel-3:#CBD5E1;
  --tinta:#0F172A; --tinta-2:#475569;
  --senal:#5EEAD4; --senal-papel:#0F766E;
  --r-pill:999px; --r-hoja:14px;
  --ease:cubic-bezier(.23,1,.32,1);
  --f-texto:'Schibsted Grotesk',system-ui,sans-serif;
  --f-dato:'IBM Plex Mono',ui-monospace,monospace;
}
:root,.nocturno{ /* ideas sobre el suelo */
  --i-agentes:#86EFAC; --i-ia:#FCA5A5; --i-grafos:#93C5FD; --i-rag:#C4B5FD;
  --i-medir:#F9A8D4; --i-nube:#7DD3FC; --i-cms:#FDE68A; --i-guiar:#FDBA74;
}
.papel{ /* dentro del papel, las ideas y la señal usan su variante oscura */
  --i-agentes:#15803D; --i-ia:#B91C1C; --i-grafos:#1D4ED8; --i-rag:#6D28D9;
  --i-medir:#BE185D; --i-nube:#0369A1; --i-cms:#854D0E; --i-guiar:#C2410C;
}
```
