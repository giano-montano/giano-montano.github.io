/**
 * Geometría del mapa de proyectos e ideas (identidad §6). Todo se calcula en el build: el SVG sale estático.
 * viewBox 1120×900. Las posiciones de proyectos e ideas vienen de los datos, compuestas a mano.
 */
import type { CollectionEntry } from 'astro:content';

export type Proyecto = CollectionEntry<'proyectos'>;
export type Idea = CollectionEntry<'ideas'>;
export const VB = { w: 1120, h: 900 };
/** Centro del mapa: donde van el nombre y la tesis (HTML encima del SVG). */
export const CENTRO = { x: 546, y: 478, w: 412, h: 296 };
/** Una arista idea–proyecto se dibuja solo si es corta; las lejanas aparecen al activar el proyecto. */
export const ARISTA_MAX = 300;

const f = (n: number) => +n.toFixed(1);

/** Radio del contorno de un proyecto (la forma de su tipo). */
export const radioContorno = (p: Proyecto) => p.data.posicion!.r;

/** Un proyecto grande lleva tres líneas de etiqueta: nombre, ficha (mono) y lo destacado. */
export const esGrande = (p: Proyecto) => p.data.posicion!.r >= 26;

/** Contorno de tipo (identidad §5). */
export function contorno(tipo: Proyecto['data']['tipo'], x: number, y: number, R: number, cls = 'contorno'): string {
  switch (tipo) {
    case 'comunidad': {
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = Math.PI / 6 + (i * Math.PI) / 3;
        return `${f(x + R * Math.cos(a))},${f(y + R * Math.sin(a))}`;
      }).join(' ');
      return `<polygon class="${cls}" points="${pts}"/>`;
    }
    case 'equipo': {
      const rr = Math.min(22, R * 0.36);
      return `<rect class="${cls}" x="${f(x - R)}" y="${f(y - R)}" width="${f(2 * R)}" height="${f(2 * R)}" rx="${f(rr)}"/>`;
    }
    case 'investigacion':
      return `<circle class="${cls}" cx="${f(x)}" cy="${f(y)}" r="${f(R)}"/>`;
    case 'cliente':
      return `<rect class="${cls}" x="${f(x - R)}" y="${f(y - R)}" width="${f(2 * R)}" height="${f(2 * R)}"/>`;
    case 'documento': {
      const k = R * 0.42;
      return `<path class="${cls}" d="M${f(x - R)} ${f(y - R)}H${f(x + R - k)}L${f(x + R)} ${f(y - R + k)}V${f(y + R)}H${f(x - R)}Z M${f(x + R - k)} ${f(y - R)}V${f(y - R + k)}H${f(x + R)}"/>`;
    }
  }
}

/* ---------- Etiquetas: las mismas líneas sirven para dibujar y para esquivar ---------- */

export type LineaEtiqueta = { x: number; y: number; clase: 'nm' | 'nm-chico' | 'ct' | 'dj'; texto: string };

/** Las líneas de texto de un proyecto. Las de arriba o abajo según `posicion.etiqueta`. */
export function lineasEtiqueta(p: Proyecto): LineaEtiqueta[] {
  const { x, y, etiqueta } = p.data.posicion!;
  const R = radioContorno(p);
  const nombre = p.data.corto ?? p.data.titulo;
  const arriba = etiqueta === 'arriba';
  if (!esGrande(p)) {
    const ty = arriba ? y - R - 12 : y + R + 22;
    return [{ x, y: ty, clase: 'nm-chico', texto: nombre }];
  }
  const out: LineaEtiqueta[] = [];
  if (arriba) {
    const b = y - R - 14;
    const n = p.data.destacado ? 2 : 1;
    out.push({ x, y: b - 20 * n, clase: 'nm', texto: nombre });
    if (p.data.ficha) out.push({ x, y: b - 20 * (n - 1), clase: 'ct', texto: p.data.ficha });
    if (p.data.destacado) out.push({ x, y: b, clase: 'dj', texto: p.data.destacado });
    return out;
  }
  out.push({ x, y: y - R - 14, clase: 'nm', texto: nombre });
  if (p.data.ficha) out.push({ x, y: y + R + 24, clase: 'ct', texto: p.data.ficha });
  if (p.data.destacado) out.push({ x, y: y + R + (p.data.ficha ? 44 : 24), clase: 'dj', texto: p.data.destacado });
  return out;
}

export type Caja = { x0: number; y0: number; x1: number; y1: number };
const TAM: Record<LineaEtiqueta['clase'], [number, number]> = { nm: [18, 0.56], 'nm-chico': [14, 0.56], ct: [13.5, 0.6], dj: [14, 0.55] };
/** Caja de una línea de texto, con holgura para el escalado de etiquetas (--ks) en pantallas chicas. */
export function cajaLinea(l: { x: number; y: number; clase: LineaEtiqueta['clase']; texto: string }, holgura = 1.18): Caja {
  const [s, k] = TAM[l.clase];
  const w = l.texto.length * s * k * holgura;
  return { x0: l.x - w / 2 - 4, x1: l.x + w / 2 + 4, y0: l.y - s * 1.05 * holgura, y1: l.y + s * 0.4 };
}

const enCaja = (x: number, y: number, c: Caja, m = 0) => x > c.x0 - m && x < c.x1 + m && y > c.y0 - m && y < c.y1 + m;
const enCentro = (x: number, y: number, m = 14) => Math.abs(x - CENTRO.x) < CENTRO.w / 2 + m && Math.abs(y - CENTRO.y) < CENTRO.h / 2 + m;

/* ---------- Ideas como puntos: aristas cortas a sus proyectos ---------- */

export type Arista = { idea: string; p: string; d: string };

/** Aristas idea–proyecto que se dibujan siempre: de borde a borde, y solo las cortas. */
export function aristas(ideas: Idea[], enMapa: Proyecto[]): Arista[] {
  const out: Arista[] = [];
  for (const i of ideas) {
    const H = i.data.punto;
    if (!H) continue;
    for (const p of enMapa.filter((q) => q.data.ideas.some((x) => x.idea.id === i.id))) {
      const P = p.data.posicion!;
      const dx = P.x - H.x, dy = P.y - H.y, d = Math.hypot(dx, dy);
      if (d > ARISTA_MAX) continue;
      const r0 = 7, r1 = radioContorno(p) + 5;
      out.push({ idea: i.id, p: p.id, d: `M${f(H.x + (dx / d) * r0)} ${f(H.y + (dy / d) * r0)}L${f(P.x - (dx / d) * r1)} ${f(P.y - (dy / d) * r1)}` });
    }
  }
  return out;
}

/**
 * Chequeo de composición: ninguna arista cruza una etiqueta, otro proyecto ni el nombre del centro.
 * Devuelve los choques en palabras; el build los avisa.
 */
export function choquesDeComposicion(ideas: Idea[], enMapa: Proyecto[]): string[] {
  const cajas = enMapa.flatMap((p) => lineasEtiqueta(p).map((l) => ({ id: p.id, c: cajaLinea(l, 1.05) })));
  const out: string[] = [];
  for (const i of ideas) {
    const H = i.data.punto;
    if (!H) continue;
    for (const p of enMapa.filter((q) => q.data.ideas.some((x) => x.idea.id === i.id))) {
      const P = p.data.posicion!;
      const dx = P.x - H.x, dy = P.y - H.y;
      if (Math.hypot(dx, dy) > ARISTA_MAX) continue;
      for (let t = 0.04; t < 0.96; t += 0.03) {
        const x = H.x + dx * t, y = H.y + dy * t;
        const c = cajas.find((o) => enCaja(x, y, o.c));
        const n = enMapa.find((q) => q.id !== p.id && Math.hypot(x - q.data.posicion!.x, y - q.data.posicion!.y) < radioContorno(q) + 4);
        if (c || n || enCentro(x, y, 0)) {
          out.push(`${i.id} → ${p.id} cruza ${c ? `la etiqueta de ${c.id}` : n ? `a ${n.id}` : 'el nombre'}`);
          break;
        }
      }
    }
  }
  return out;
}

/* ---------- Hilos: las relaciones lejanas, al activar un proyecto ---------- */

type Escena = { circulos: { id: string; x: number; y: number; r: number }[]; cajas: Caja[] };

function escenaDe(enMapa: Proyecto[]): Escena {
  return {
    circulos: enMapa.map((p) => ({ id: p.id, x: p.data.posicion!.x, y: p.data.posicion!.y, r: radioContorno(p) + 10 })),
    cajas: enMapa.flatMap((p) => lineasEtiqueta(p).map((l) => cajaLinea(l))),
  };
}

const bez = (x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, t: number) => {
  const u = 1 - t;
  return [u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2];
};

function choca(x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, esc: Escena, extremos: string[]) {
  for (let i = 1; i < 40; i++) {
    const [x, y] = bez(x1, y1, cx, cy, x2, y2, i / 40);
    if (enCentro(x, y)) return true;
    if (x < 0 || x > VB.w || y < 0 || y > VB.h) return true;
    for (const o of esc.circulos) if (!extremos.includes(o.id) && Math.hypot(x - o.x, y - o.y) < o.r) return true;
    for (const c of esc.cajas) if (enCaja(x, y, c, 3)) return true;
  }
  return false;
}

/** Curva entre dos proyectos que rodea el nombre, los demás proyectos y todas las etiquetas; si no puede, null. */
function curvaHilo(a: Proyecto, b: Proyecto, signo: number, esc: Escena) {
  const A = a.data.posicion!, B = b.data.posicion!;
  const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
  const ux = dx / d, uy = dy / d;
  const ra = radioContorno(a) + 6, rb = radioContorno(b) + 6;
  const x1 = A.x + ux * ra, y1 = A.y + uy * ra, x2 = B.x - ux * rb, y2 = B.y - uy * rb;
  for (const k of [0.14, 0.24, 0.36, 0.5, 0.68]) {
    for (const s of [signo, -signo]) {
      const cx = (x1 + x2) / 2 - dy * k * s, cy = (y1 + y2) / 2 + dx * k * s;
      if (!choca(x1, y1, cx, cy, x2, y2, esc, [a.id, b.id])) return `M${f(x1)} ${f(y1)}Q${f(cx)} ${f(cy)} ${f(x2)} ${f(y2)}`;
    }
  }
  return null;
}

const dist = (a: Proyecto, b: Proyecto) =>
  Math.hypot(a.data.posicion!.x - b.data.posicion!.x, a.data.posicion!.y - b.data.posicion!.y);

export type Hilo = { de: string; b: string; idea: string; d: string };

/**
 * Hilos de un proyecto: por cada idea que comparte, el vecino más cercano con camino limpio
 * que no esté ya unido por el punto de esa idea. Sin pares repetidos y nunca más de 5.
 */
export function hilosDeProyecto(p: Proyecto, enMapa: Proyecto[], ideas: Idea[], max = 5): Hilo[] {
  const esc = escenaDe(enMapa);
  const punto = Object.fromEntries(ideas.map((i) => [i.id, i.data.punto]));
  const cerca = (k: string, q: Proyecto) => {
    const H = punto[k];
    return !!H && Math.hypot(q.data.posicion!.x - H.x, q.data.posicion!.y - H.y) <= ARISTA_MAX;
  };
  const porIdea = p.data.ideas.map((i) => i.idea.id).map((k) => ({
    k,
    vecinos: enMapa
      .filter((q) => q.id !== p.id && q.data.ideas.some((i) => i.idea.id === k))
      // Si los dos cuelgan del mismo punto de idea, ya están unidos: no hace falta hilo.
      .filter((q) => !(cerca(k, p) && cerca(k, q)))
      .sort((x, y) => dist(p, x) - dist(p, y)),
  }));
  const out: Hilo[] = [];
  const usados = new Set<string>();
  for (let ronda = 0; ronda < 2 && out.length < max; ronda++) {
    for (const { k, vecinos } of porIdea) {
      if (out.length >= max) break;
      for (const q of vecinos.filter((v) => !usados.has(v.id))) {
        const d = curvaHilo(p, q, out.length % 2 ? -1 : 1, esc);
        if (!d) continue;
        usados.add(q.id);
        out.push({ de: p.id, b: q.id, idea: k, d });
        break;
      }
    }
  }
  return out;
}

/**
 * viewBox que encuadra unos proyectos (recortes del móvil). Los recortes van sin etiquetas,
 * así que por defecto solo encuadra los dibujos.
 */
export function cajaDe(ps: Proyecto[], margen = 16, conEtiquetas = false): string {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of ps) {
    const { x, y } = p.data.posicion!;
    const R = radioContorno(p);
    x0 = Math.min(x0, x - R); x1 = Math.max(x1, x + R);
    y0 = Math.min(y0, y - R); y1 = Math.max(y1, y + R);
    for (const l of conEtiquetas ? lineasEtiqueta(p) : []) {
      const c = cajaLinea(l, 1.42);
      x0 = Math.min(x0, c.x0); x1 = Math.max(x1, c.x1);
      y0 = Math.min(y0, c.y0); y1 = Math.max(y1, c.y1);
    }
  }
  x0 = Math.max(0, x0 - margen); y0 = Math.max(0, y0 - margen);
  x1 = Math.min(VB.w, x1 + margen); y1 = Math.min(VB.h, y1 + margen);
  return `${f(x0)} ${f(y0)} ${f(x1 - x0)} ${f(y1 - y0)}`;
}
