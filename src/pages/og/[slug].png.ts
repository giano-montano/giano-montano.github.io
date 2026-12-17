/**
 * Imágenes Open Graph generadas en el build (satori + resvg), en papel y cobalto como el sitio.
 * La de la home lleva el grafo: nodos e hilos de color por idea; cada caso, su nodo con el glifo.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { glifo } from '../../lib/glifos';
import { sitio } from '../../lib/sitio';

const require = createRequire(import.meta.url);
const fuente = (pkg: string, archivo: string) => readFileSync(require.resolve(`${pkg}/files/${archivo}`));
const fuentes = [
  { name: 'Archivo', data: fuente('@fontsource/archivo', 'archivo-latin-800-normal.woff'), weight: 800 as const, style: 'normal' as const },
  { name: 'Archivo', data: fuente('@fontsource/archivo', 'archivo-latin-500-normal.woff'), weight: 500 as const, style: 'normal' as const },
  { name: 'Mono', data: fuente('@fontsource/martian-mono', 'martian-mono-latin-400-normal.woff'), weight: 400 as const, style: 'normal' as const },
];

const C = { suelo: '#EEEBE4', tinta: '#17171A', tinta2: '#5D5B56', linea: '#CDC7BA', acento: '#2B44FF' };
/** Colores de idea (los mismos de vivo.css). */
const IDEA: Record<string, string> = { agentes: '#13743a', ia: '#b91c1c', grafos: '#1d4ed8', rag: '#6d28d9', medir: '#be185d', nube: '#0369a1', cms: '#854d0e', guiar: '#b43c0c' };
const colorear = (s: string) =>
  s.replaceAll('currentColor', C.tinta).replaceAll('var(--glifo-acento)', C.acento).replaceAll('var(--glifo-fondo)', C.suelo)
    .replaceAll('var(--glifo-suave)', C.tinta2).replaceAll('var(--f-dato)', 'monospace');
const uri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

type P = CollectionEntry<'proyectos'>;
type I = CollectionEntry<'ideas'>;

/** Retícula de puntos, como el fondo del sitio. */
const reticula = { backgroundImage: `radial-gradient(circle at 12px 12px, ${'#CDC7BA'} 1px, transparent 1.2px)`, backgroundSize: '24px 24px' };

/** El grafo de la home en miniatura: los proyectos con posición y un hilo por idea que los une de arriba abajo. */
function grafoSvg(ps: P[], ideas: I[]) {
  const enMapa = ps.filter((q) => q.data.posicion);
  let s = '';
  for (const i of ideas) {
    const paradas = enMapa.filter((q) => q.data.ideas.some((x) => x.idea.id === i.id)).map((q) => q.data.posicion!).sort((a, b) => a.y - b.y);
    for (let k = 1; k < paradas.length; k++) {
      const a = paradas[k - 1], b = paradas[k], h = b.y - a.y;
      s += `<path d="M${a.x} ${a.y} C${a.x} ${a.y + h * 0.55} ${b.x} ${b.y - h * 0.55} ${b.x} ${b.y}" stroke="${IDEA[i.id]}" stroke-width="2.2" fill="none"/>`;
    }
  }
  for (const q of enMapa) {
    const { x, y, r } = q.data.posicion!;
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.suelo}" stroke="${C.tinta}" stroke-width="1.8"/>`;
    s += `<g transform="translate(${x} ${y}) scale(${(r * 0.62) / 50})">${colorear(glifo(q.data.glifo))}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 900" width="1120" height="900">${s}</svg>`;
}

const h = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

export const getStaticPaths: GetStaticPaths = async () => {
  const ps = await getCollection('proyectos');
  return [{ params: { slug: 'inicio' }, props: { p: null } }, ...ps.filter((p) => p.data.caso).map((p) => ({ params: { slug: p.id }, props: { p } }))];
};

export const GET: APIRoute = async ({ props }) => {
  const p = (props as { p: P | null }).p;
  const ps = await getCollection('proyectos');
  const ideas = await getCollection('ideas');
  let arbol;
  if (!p) {
    arbol = h('div', { width: 1200, height: 630, display: 'flex', background: C.suelo, ...reticula, fontFamily: 'Archivo', position: 'relative' }, [
      { type: 'img', props: { src: uri(grafoSvg(ps, ideas)), width: 620, height: 498, style: { position: 'absolute', left: 560, top: 66 } } },
      h('div', { display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 0 0 64px', width: 560, height: 630 }, [
        h('div', { fontFamily: 'Mono', fontSize: 20, color: C.tinta2 }, sitio.titular),
        h('div', { fontSize: 100, fontWeight: 800, color: C.tinta, lineHeight: 0.9, letterSpacing: -3, marginTop: 20, display: 'flex', flexDirection: 'column' }, [h('span', {}, 'Giano'), h('span', {}, 'Montaño')]),
        h('div', { fontSize: 30, fontWeight: 500, color: C.tinta, marginTop: 30, lineHeight: 1.3 }, sitio.tesis),
      ]),
    ]);
  } else {
    const g = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100" width="400" height="400"><circle r="48" fill="${C.suelo}" stroke="${C.tinta}" stroke-width="1"/><g transform="scale(0.62)">${colorear(glifo(p.data.glifo))}</g></svg>`;
    arbol = h('div', { width: 1200, height: 630, display: 'flex', alignItems: 'center', background: C.suelo, ...reticula, fontFamily: 'Archivo', padding: '0 72px', gap: 64, position: 'relative' }, [
      { type: 'img', props: { src: uri(g), width: 320, height: 320 } },
      h('div', { display: 'flex', flexDirection: 'column', width: 700 }, [
        h('div', { fontFamily: 'Mono', fontSize: 22, color: C.tinta2 }, `Caso de estudio · ${p.data.contexto}`),
        h('div', { fontSize: 80, fontWeight: 800, color: C.tinta, lineHeight: 0.95, letterSpacing: -2, marginTop: 18 }, p.data.titulo),
        h('div', { fontSize: 28, fontWeight: 500, color: C.tinta2, marginTop: 24, lineHeight: 1.35 }, p.data.resumen.length > 150 ? p.data.resumen.slice(0, 147).replace(/\s+\S*$/, '') + '…' : p.data.resumen),
        h('div', { fontSize: 26, fontWeight: 800, color: C.acento, marginTop: 30 }, sitio.nombre),
      ]),
    ]);
  }
  const svg = await satori(arbol as any, { width: 1200, height: 630, fonts: fuentes });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return new Response(png as unknown as BodyInit, { headers: { 'Content-Type': 'image/png' } });
};
