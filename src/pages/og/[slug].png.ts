/**
 * Imágenes Open Graph generadas en el build (satori + resvg).
 * La de la home es el mapa de proyectos e ideas sobre el suelo (identidad §15); cada caso, su glifo.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { glifo } from '../../lib/glifos';
import { contorno, radioContorno, aristas } from '../../lib/mapa';
import { sitio } from '../../lib/sitio';

const require = createRequire(import.meta.url);
const fuente = (pkg: string, archivo: string) => readFileSync(require.resolve(`${pkg}/files/${archivo}`));
const fuentes = [
  { name: 'Grotesk', data: fuente('@fontsource/schibsted-grotesk', 'schibsted-grotesk-latin-900-normal.woff'), weight: 900 as const, style: 'normal' as const },
  { name: 'Grotesk', data: fuente('@fontsource/schibsted-grotesk', 'schibsted-grotesk-latin-700-normal.woff'), weight: 700 as const, style: 'normal' as const },
  { name: 'Grotesk', data: fuente('@fontsource/schibsted-grotesk', 'schibsted-grotesk-latin-400-normal.woff'), weight: 400 as const, style: 'normal' as const },
  { name: 'Mono', data: fuente('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-500-normal.woff'), weight: 500 as const, style: 'normal' as const },
];

const C = { noche: '#0F172A', linea: '#334155', papel: '#F1F5F9', papel2: '#94A3B8', senal: '#5EEAD4' };
/** Colores de idea sobre el suelo (los mismos de global.css). */
const IDEA: Record<string, string> = { agentes: '#86EFAC', ia: '#FCA5A5', grafos: '#93C5FD', rag: '#C4B5FD', medir: '#F9A8D4', nube: '#7DD3FC', cms: '#FDE68A', guiar: '#FDBA74' };
const colorear = (s: string) =>
  s.replaceAll('currentColor', C.papel).replaceAll('var(--glifo-acento)', C.senal).replaceAll('var(--glifo-fondo)', C.noche)
    .replaceAll('var(--glifo-suave)', C.papel2).replaceAll('var(--f-dato)', 'monospace');
const uri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const conClase = (s: string) => s.replace(/class="contorno"/g, `fill="none" stroke="${C.linea}" stroke-width="2"`);

type P = CollectionEntry<'proyectos'>;
type I = CollectionEntry<'ideas'>;

function mapaSvg(ps: P[], ideas: I[]) {
  const enMapa = ps.filter((q) => q.data.posicion);
  let s = '';
  for (const a of aristas(ideas, enMapa)) s += `<path d="${a.d}" stroke="${IDEA[a.idea]}" stroke-width="2" stroke-opacity="0.75" fill="none"/>`;
  for (const p of enMapa) {
    const { x, y, r } = p.data.posicion!;
    s += conClase(contorno(p.data.tipo, x, y, radioContorno(p)));
    s += `<g transform="translate(${x} ${y}) scale(${(r * 0.72) / 40})">${colorear(glifo(p.data.glifo))}</g><circle cx="${x + r * 0.82}" cy="${y - r * 0.82}" r="6" fill="${C.senal}"/>`;
  }
  for (const i of ideas) if (i.data.punto) s += `<circle cx="${i.data.punto.x}" cy="${i.data.punto.y}" r="8" fill="${IDEA[i.id]}"/>`;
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
    arbol = h('div', { width: 1200, height: 630, display: 'flex', background: C.noche, fontFamily: 'Grotesk', position: 'relative' }, [
      { type: 'img', props: { src: uri(mapaSvg(ps, ideas)), width: 660, height: 530, style: { position: 'absolute', left: 536, top: 50 } } },
      h('div', { display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 0 0 64px', width: 540, height: 630 }, [
        h('div', { fontFamily: 'Mono', fontSize: 22, color: C.papel2 }, sitio.titular),
        h('div', { fontSize: 104, fontWeight: 900, color: C.papel, lineHeight: 0.88, letterSpacing: -3, marginTop: 18, display: 'flex', flexDirection: 'column' }, [h('span', {}, 'Giano'), h('span', {}, 'Montaño')]),
        h('div', { fontSize: 32, fontWeight: 700, color: C.senal, marginTop: 28, lineHeight: 1.25 }, sitio.tesis),
      ]),
    ]);
  } else {
    const g = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100" width="400" height="400">${conClase(contorno(p.data.tipo, 0, 0, 46)).replace(`stroke="${C.linea}"`, `stroke="${C.papel2}"`)}<g transform="scale(0.72)">${colorear(glifo(p.data.glifo))}</g></svg>`;
    arbol = h('div', { width: 1200, height: 630, display: 'flex', alignItems: 'center', background: C.noche, fontFamily: 'Grotesk', padding: '0 72px', gap: 64 }, [
      { type: 'img', props: { src: uri(g), width: 340, height: 340 } },
      h('div', { display: 'flex', flexDirection: 'column', width: 680 }, [
        h('div', { fontFamily: 'Mono', fontSize: 24, color: C.papel2 }, `Caso de estudio · ${p.data.contexto}`),
        h('div', { fontSize: 84, fontWeight: 900, color: C.papel, lineHeight: 0.95, letterSpacing: -2, marginTop: 18 }, p.data.titulo),
        h('div', { fontSize: 28, color: C.papel2, marginTop: 24, lineHeight: 1.35 }, p.data.resumen.length > 150 ? p.data.resumen.slice(0, 147).replace(/\s+\S*$/, '') + '…' : p.data.resumen),
        h('div', { fontSize: 26, fontWeight: 700, color: C.senal, marginTop: 30 }, sitio.nombre),
      ]),
    ]);
  }
  const svg = await satori(arbol as any, { width: 1200, height: 630, fonts: fuentes });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return new Response(png as unknown as BodyInit, { headers: { 'Content-Type': 'image/png' } });
};
