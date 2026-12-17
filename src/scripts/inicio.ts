/**
 * La home: el grafo vertical que se descubre con el scroll, el foco por proyecto o idea,
 * la hoja con la cámara, la trayectoria y las reacciones del cursor a nodos, cuentas e hilos.
 */
import Lenis from 'lenis';
import { root, reducir, rodar, puntero, iniciarVivo, type Destino } from './vivo';

const ANCHO = 1200;
rodar(document);

/* ---------- Nombre: letra por letra ---------- */
let n = 0;
document.querySelectorAll<HTMLElement>('.nombre .l').forEach((l) => {
  const t = l.textContent!;
  l.setAttribute('aria-hidden', 'true');
  l.innerHTML = [...t].map((c) => `<span class="c" style="--i:${n++}">${c}</span>`).join('');
});
document.querySelector('.nombre')!.setAttribute('aria-label', 'Giano Montaño');

/* ---------- Escala del lienzo ---------- */
const grafo = document.getElementById('grafo')!;
const lienzo = document.getElementById('lienzo') as unknown as SVGSVGElement;
let z = 1;
/** En el teléfono (y tablets angostas) el grafo pasa a una columna: sin zoom ni cámara. */
const columna = matchMedia('(max-width: 900px)');
function escalar() {
  z = columna.matches ? 1 : Math.min(1, (innerWidth - 64) / ANCHO);
  grafo.style.zoom = columna.matches ? '' : String(z);
}
escalar();
addEventListener('resize', escalar);

/* ---------- Scroll suave ---------- */
const lenis = reducir ? null : new Lenis({ autoRaf: true, lerp: 0.09 });

/* ---------- Descubrir el grafo con el scroll ---------- */
const hilos = [...document.querySelectorAll<SVGPathElement>('.hilo')].map((p) => ({ p, y1: +p.dataset.y1!, y2: +p.dataset.y2!, ultimo: -1 }));
const etiquetas = [...document.querySelectorAll<SVGTextElement>('.hilo-etq')].map((t) => ({ t, y: +t.dataset.y! }));
const nodos = [...document.querySelectorAll<SVGGElement>('.nodo')].map((el) => ({
  el,
  y: +el.dataset.y!,
  r: +el.dataset.r!,
  ideas: (el.dataset.ideas || '').split(' ').filter(Boolean),
  bloque: document.querySelector<HTMLElement>(`.bloque[data-for="${el.dataset.id}"]`),
  visto: false,
}));

/** Arriba del lienzo en la página, sin la transformación de la cámara (el <main> no se transforma). */
const principal = document.querySelector('main')!;
const topDelGrafo = () => principal.getBoundingClientRect().top + scrollY;

/** Los proyectos chicos: cuentas en el hilo de su idea. */
const cuentas = [...document.querySelectorAll<SVGGElement>('.cuenta')].map((el) => ({
  el,
  id: el.dataset.id!,
  y: +el.dataset.y!,
  ideas: (el.dataset.ideas || '').split(' ').filter(Boolean),
  visto: false,
}));

const inicio = performance.now();
const DURA_INTRO = reducir ? 0 : 1800;
const suave = (t: number) => 1 - Math.pow(1 - t, 3);

function descubrir(ahora: number) {
  const topGrafo = topDelGrafo();
  const lineaPantalla = scrollY + innerHeight * 0.86;
  const intro = DURA_INTRO ? suave(Math.min(1, (ahora - inicio - 250) / DURA_INTRO)) : 1;
  const yPagina = topGrafo + (lineaPantalla - topGrafo) * Math.max(0, intro);
  const local = (yPagina - topGrafo) / z;

  for (const h of hilos) {
    const p = Math.max(0, Math.min(1, (local - h.y1) / Math.max(1, h.y2 - h.y1)));
    const r = Math.round(p * 1000) / 1000;
    if (r !== h.ultimo) { h.p.style.strokeDashoffset = String(1 - r); h.ultimo = r; }
  }
  for (const e of etiquetas) if (local > e.y + 60) e.t.classList.add('visto');
  for (const c of cuentas) if (!c.visto && local > c.y + 10) { c.visto = true; c.el.classList.add('visto'); }
  for (const nd of nodos) {
    if (!nd.visto && local > nd.y - nd.r * 0.5) {
      nd.visto = true;
      nd.el.classList.add('visto');
      nd.bloque?.classList.add('visto');
      // el glifo hace lo suyo una vez al aparecer
      setTimeout(() => { nd.el.classList.add('recien'); setTimeout(() => nd.el.classList.remove('recien'), 1600); }, 650);
    }
  }
}

/* ---------- Foco: un proyecto o una idea enciende sus hilos y sus vecinos ---------- */
type Foco = { tipo: 'p' | 'i'; id: string } | null;
let fijo: Foco = null; // lo que está abierto en la hoja
function enfocar(f: Foco) {
  if (!f) f = fijo;
  const nd = f?.tipo === 'p' ? nodos.find((x) => x.el.dataset.id === f!.id) : undefined;
  const cu = f?.tipo === 'p' ? cuentas.find((x) => x.id === f!.id) : undefined;
  const ideasActivas = f?.tipo === 'i' ? [f.id] : nd?.ideas ?? cu?.ideas ?? [];
  for (const c of cuentas) c.el.classList.toggle('activa', !!fijo && fijo.tipo === 'p' && fijo.id === c.id);
  lienzo.classList.toggle('foco', !!f);
  document.querySelectorAll<SVGElement>('.hilo-g, .hilo-etq').forEach((g) => g.classList.toggle('activo', ideasActivas.includes(g.dataset.idea!)));
  for (const o of nodos) {
    o.el.classList.toggle('vecino', !!f && o !== nd && o.ideas.some((i) => ideasActivas.includes(i)));
    o.el.classList.toggle('abierto', !!fijo && fijo.tipo === 'p' && o.el.dataset.id === fijo.id);
  }
}
nodos.forEach((nd) => {
  const id = nd.el.dataset.id!;
  nd.el.addEventListener('pointerenter', () => enfocar({ tipo: 'p', id }));
  nd.el.addEventListener('pointerleave', () => enfocar(null));
  nd.el.addEventListener('focus', () => enfocar({ tipo: 'p', id }));
  nd.el.addEventListener('blur', () => enfocar(null));
  nd.el.addEventListener('click', (e) => { e.preventDefault(); abrir({ tipo: 'p', id }); });
  nd.el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir({ tipo: 'p', id }); }
  });
});
cuentas.forEach((c) => {
  c.el.addEventListener('pointerenter', () => enfocar({ tipo: 'p', id: c.id }));
  c.el.addEventListener('pointerleave', () => enfocar(null));
  c.el.addEventListener('click', () => abrir({ tipo: 'p', id: c.id }));
  c.el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir({ tipo: 'p', id: c.id }); }
  });
});
document.querySelectorAll<SVGElement>('.hilo-hit, .hilo-etq').forEach((h) => {
  const idea = h.dataset.idea!;
  h.addEventListener('pointerenter', () => { if (!fijo) enfocar({ tipo: 'i', id: idea }); });
  h.addEventListener('pointerleave', () => enfocar(null));
  h.addEventListener('click', () => abrir({ tipo: 'i', id: idea }));
});

/* ---------- La hoja ---------- */
const hoja = document.getElementById('hoja')!;
const cuerpo = document.getElementById('hoja-cuerpo')!;
const ANCHO_HOJA = () => hoja.getBoundingClientRect().width || Math.min(460, innerWidth * 0.92);
let origenFoco: HTMLElement | SVGElement | null = null;

function abrir(f: Exclude<Foco, null>) {
  const t = document.getElementById(`t-${f.tipo}-${f.id}`) as HTMLTemplateElement | null;
  if (!t) return;
  if (!fijo) origenFoco = document.activeElement as HTMLElement;
  fijo = f;
  cuerpo.replaceChildren(t.content.cloneNode(true));
  rodar(cuerpo);
  hoja.hidden = false;
  hoja.scrollTop = 0;
  requestAnimationFrame(() => hoja.classList.add('abierta'));
  root.classList.add('con-hoja');
  enfocar(null);
  history.replaceState(null, '', `#${f.tipo}-${f.id}`);
  if (f.tipo === 'p') acercar(f.id);
  else alejar();
  (cuerpo.querySelector('#hoja-t') as HTMLElement | null)?.setAttribute('tabindex', '-1');
  setTimeout(() => (cuerpo.querySelector('#hoja-t') as HTMLElement | null)?.focus({ preventScroll: true }), 60);
}

function cerrar() {
  if (!fijo) return;
  fijo = null;
  hoja.classList.remove('abierta');
  root.classList.remove('con-hoja');
  setTimeout(() => { if (!fijo) hoja.hidden = true; }, 500);
  alejar();
  enfocar(null);
  history.replaceState(null, '', location.pathname);
  (origenFoco as HTMLElement | null)?.focus?.({ preventScroll: true });
}

/** La cámara: el nodo abierto queda en el centro del espacio libre y se acerca un poco. */
function acercar(id: string) {
  if (columna.matches) return alejar();
  const nd = nodos.find((x) => x.el.dataset.id === id);
  if (!nd) {
    // una cuenta: solo se trae a la vista; los que van al pie no mueven nada
    const cu = cuentas.find((x) => x.id === id);
    alejar();
    if (cu) {
      const y = topDelGrafo() + cu.y * z - innerHeight * 0.45;
      if (lenis) lenis.scrollTo(y, { duration: 1 }); else scrollTo({ top: y });
    }
    return;
  }
  const x = +nd.el.dataset.x!;
  const lado = nd.el.dataset.lado;
  // lo que hay que ver: el nodo y su bloque de texto, del lado donde esté
  const BLOQUE = 36 + 360;
  const [a, b] = lado === 'izq' ? [x - nd.r - BLOQUE, x + nd.r] : lado === 'der' ? [x - nd.r, x + nd.r + BLOQUE] : [x - 110, x + 110];
  const libre = innerWidth - ANCHO_HOJA();
  const s = Math.min(1.12, (libre * 0.86) / ((b - a) * z));
  const c = (a + b) / 2;
  const izq = (innerWidth - ANCHO * z) / 2; // borde del lienzo, sin transformar
  // con el origen en el nodo: el centro c queda en  izq + z·(x + (c − x)·s + dx)
  const dx = (libre / 2 - izq) / z - x - (c - x) * s;
  const yDestino = topDelGrafo() + nd.y * z - innerHeight * 0.4;
  if (lenis) lenis.scrollTo(yDestino, { duration: 1.1 });
  else scrollTo({ top: yDestino });
  grafo.style.transformOrigin = `${x}px ${nd.y}px`;
  grafo.style.transform = `translateX(${dx}px) scale(${s})`;
}
function alejar() {
  grafo.style.transform = '';
}

hoja.querySelector('.hoja-cerrar')!.addEventListener('click', cerrar);
addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
document.addEventListener('click', (e) => {
  const t = e.target as Element;
  const idea = t.closest<HTMLElement>('[data-abrir-idea]');
  const proy = t.closest<HTMLElement>('[data-abrir-proyecto]');
  if (idea) { e.preventDefault(); return abrir({ tipo: 'i', id: idea.dataset.abrirIdea! }); }
  if (proy) { e.preventDefault(); return abrir({ tipo: 'p', id: proy.dataset.abrirProyecto! }); }
  // clic en el vacío del grafo: cierra
  if (fijo && !t.closest('.hoja, .nodo, .cuenta, .hilo-hit, .hilo-etq, a, button')) cerrar();
});
// enlace directo: al cargar y cuando cambia el # sin recargar
function desdeHash(espera: number) {
  const m = location.hash.match(/^#([pi])-(.+)$/);
  if (m && !(fijo && fijo.tipo === m[1] && fijo.id === m[2])) setTimeout(() => abrir({ tipo: m[1] as 'p' | 'i', id: m[2] }), espera);
}
desdeHash(900);
addEventListener('hashchange', () => desdeHash(0));

/* ---------- Trayectoria: el riel se dibuja con el scroll; las estaciones aparecen al llegar ---------- */
const riel = document.getElementById('riel');
function dibujarRiel() {
  if (!riel) return;
  const r = riel.getBoundingClientRect();
  const p = Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / r.height));
  riel.style.setProperty('--p', p.toFixed(3));
}
{
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.m-item').forEach((el) => io.observe(el));
}
if (riel) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
  riel.querySelectorAll('.est').forEach((el) => io.observe(el));
}

/* ---------- El cursor sobre el grafo ---------- */
function detectar(el: Element | null): Destino | null {
  const nodo = el?.closest?.('.nodo') as SVGGElement | null;
  if (nodo) {
    const b = nodo.querySelector('.n-borde')!.getBoundingClientRect();
    return { tx: b.left + b.width / 2, ty: b.top + b.height / 2, ts: (b.width + 18) / 100, modo: 'nodo', k: 0.25, texto: '' };
  }
  const cuenta = el?.closest?.('.cuenta') as SVGGElement | null;
  if (cuenta) {
    const b = cuenta.querySelector('.cuenta-punto')!.getBoundingClientRect();
    return { tx: b.left + b.width / 2, ty: b.top + b.height / 2, ts: 0.3, modo: 'cuenta', k: 0.3, texto: cuenta.dataset.titulo || '', color: getComputedStyle(cuenta).getPropertyValue('--c') };
  }
  if (el?.closest?.('.b-media')) return null; // la captura manda sobre el hilo que pasa por debajo
  const hilo = el?.closest?.('.hilo-hit, .hilo-etq') as SVGElement | null;
  if (hilo) return { tx: puntero.x, ty: puntero.y, ts: 0.12, modo: 'hilo', k: 0.35, texto: hilo.dataset.titulo || hilo.textContent || '', color: getComputedStyle(hilo).getPropertyValue('--c') };
  return null;
}

function conexionCercana() {
  let mejor: { x: number; y: number; r: number } | null = null, dist = 230;
  for (const nd of nodos) {
    if (!nd.visto) continue;
    const b = nd.el.querySelector('.n-borde')!.getBoundingClientRect();
    if (b.bottom < -50 || b.top > innerHeight + 50) continue;
    const x = b.left + b.width / 2, y = b.top + b.height / 2, r = b.width / 2;
    const d = Math.hypot(x - puntero.x, y - puntero.y) - r;
    if (d < dist) { dist = d; mejor = { x, y, r }; }
  }
  return mejor;
}

iniciarVivo({
  textos:
    '.hero .l, .hero .rol, .hero .tesis, .barra a, .b-t, .b-ficha, .b-dest, .pie-t, .tray-t, .est-fechas, .est-org, .est-rol, .est-res, .est-menores li, .sobre-txt p, .sobre-hechos li, .stack dt, .stack dd, .cierre-t, .cierre-correo, .cierre-nav a, .pie-sitio p, .m-t, .m-ficha, .m-dest',
  detectar,
  conexion: conexionCercana,
  cadaCuadro: (ahora) => { descubrir(ahora); dibujarRiel(); },
});
