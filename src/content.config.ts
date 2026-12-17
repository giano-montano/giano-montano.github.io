import { defineCollection, reference } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * El contenido vive aquí, no en los componentes.
 * Las relaciones van por ID con reference(): el grafo de ideas se calcula de `proyectos.ideas`.
 */

const ideas = defineCollection({
  loader: file('src/content/ideas.json'),
  schema: z.object({
    titulo: z.string(),
    /** Token de color: --i-<color> (identidad §3). */
    color: z.enum(['ia', 'grafos', 'rag', 'agentes', 'medir', 'nube', 'cms', 'guiar']),
    orden: z.number(),
    /** Una línea: qué significa la idea en el trabajo de Giano. */
    resumen: z.string(),
    /** Dónde va su punto en el mapa, compuesto a mano entre los proyectos que la usan. */
    punto: z.object({ x: z.number(), y: z.number() }).optional(),
  }),
});

const enlace = z.object({
  tipo: z.enum(['demo', 'repo', 'video', 'sitio', 'documento', 'competencia', 'post']),
  url: z.url(),
  /** Texto propio cuando «Ver demo», «Ver repo»… no alcanza. */
  texto: z.string().optional(),
});

const medio = z.discriminatedUnion('tipo', [
  z.object({
    tipo: z.literal('captura'),
    archivo: z.string(), // nombre en src/assets/medios/
    alt: z.string(),
    dominio: z.string(),
    nota: z.string().optional(), // p. ej. «Datos de ejemplo»
    /** Captura de teléfono: va angosta, de a dos. */
    vertical: z.boolean().optional(),
  }),
  z.object({
    tipo: z.literal('foto'),
    archivo: z.string(),
    alt: z.string(),
    pie: z.string().optional(),
  }),
  z.object({
    tipo: z.literal('video'),
    youtube: z.string(), // ID del video
    poster: z.string(), // nombre en src/assets/medios/
    titulo: z.string(),
    vertical: z.boolean().optional(),
  }),
  z.object({
    tipo: z.literal('diagrama'),
    archivo: z.string(),
    alt: z.string(),
    pie: z.string().optional(),
  }),
]);

const proyectos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/proyectos' }),
  schema: z.object({
    titulo: z.string(),
    /** Nombre corto para el mapa y los chips. */
    corto: z.string().optional(),
    tipo: z.enum(['comunidad', 'equipo', 'investigacion', 'cliente', 'documento']),
    /** Capítulo de la home: 1 en equipo, 2 comunidad, 3 solo, 5 también construí. */
    capitulo: z.number().int().min(1).max(8),
    orden: z.number(),
    /** Contexto corto: «Tesis», «Freelance», «Hackathon BCP 2026»… */
    contexto: z.string(),
    anio: z.number().int().optional(),
    /** Posición compuesta a mano en el mapa (viewBox 1120×900). Sin posición, el proyecto solo va en la lista. */
    posicion: z
      .object({
        x: z.number(),
        y: z.number(),
        r: z.number().default(30),
        etiqueta: z.enum(['arriba', 'abajo']).default('abajo'),
      })
      .optional(),
    /** Personas del equipo (Giano incluido). null: no aplica o no se sabe. */
    equipo: z.number().int().nullable().default(null),
    /** Ficha en mono bajo el nombre: quién y con qué («equipo de 11 · Hono · React · AWS»). */
    ficha: z.string().optional(),
    /** Lo destacado, en señal: la decisión o el resultado en pocas palabras. */
    destacado: z.string().nullable().default(null),
    /** Qué es, en una o dos líneas. */
    resumen: z.string(),
    miParte: z.string(),
    elEquipo: z.string().nullable().default(null),
    cifras: z
      .array(z.object({ valor: z.string(), unidad: z.string().optional(), contexto: z.string() }))
      .default([]),
    decision: z.string().nullable().default(null),
    /** Lo que aprendí, cuando el proyecto vale más por eso que por una decisión. */
    aprendizaje: z.string().nullable().default(null),
    limites: z.string().nullable().default(null),
    stack: z.array(z.string()).default([]),
    medios: z.array(medio).default([]),
    enlaces: z.array(enlace).default([]),
    ideas: z.array(z.object({ idea: reference('ideas'), porque: z.string() })).default([]),
    /** Tiene página propia en /proyectos/[slug]. */
    caso: z.boolean().default(false),
    /** Presentación propia por ID (src/components/proyectos/<Nombre>.astro). */
    componente: z.string().optional(),
    /** Glifo propio (src/lib/glifos.ts). Sin glifo, se dibuja solo su forma. */
    glifo: z.string().optional(),
  }),
});

const experiencia = defineCollection({
  loader: file('src/content/experiencia.json'),
  schema: z.object({
    organizacion: z.string(),
    rol: z.string(),
    desde: z.string(),
    hasta: z.string(),
    orden: z.number(),
    resumen: z.string(),
    proyectos: z.array(reference('proyectos')).default([]),
    enlace: enlace.optional(),
  }),
});

const logros = defineCollection({
  loader: file('src/content/logros.json'),
  schema: z.object({
    titulo: z.string(),
    fecha: z.string(),
    orden: z.number(),
    detalle: z.string(),
    proyecto: reference('proyectos').optional(),
    enlace: enlace.optional(),
  }),
});

const comunidad = defineCollection({
  loader: file('src/content/comunidad.json'),
  schema: z.object({
    titulo: z.string(),
    fecha: z.string(),
    orden: z.number(),
    detalle: z.string(),
    enlace: enlace.optional(),
  }),
});

export const collections = { ideas, proyectos, experiencia, logros, comunidad };
