import Lenis from 'lenis';

const root = document.documentElement;
const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = matchMedia('(pointer: fine)').matches;
const ANCHO = 1200;

/* ---------- Dirección visual (solo laboratorio) ---------- */
let colores = { linea: '#ccc', tinta: '#111', acento: '#00f' };
function leerColores() {
  const s = getComputedStyle(root);
  colores = { linea: s.getPropertyValue('--linea').trim(), tinta: s.getPropertyValue('--tinta').trim(), acento: s.getPropertyValue('--acento').trim() };
}
function ponerDireccion(d: string) {
  root.dataset.dir = d;
  try { localStorage.setItem('lab-dir', d); } catch {}
  document.querySelectorAll<HTMLButtonElement>('[data-set-dir]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setDir === d)));
  requestAnimationFrame(leerColores);
  setTimeout(leerColores, 550);
}
document.querySelectorAll<HTMLButtonElement>('[data-set-dir]').forEach((b) => b.addEventListener('click', () => ponerDireccion(b.dataset.setDir!)));
addEventListener('keydown', (e) => {
  const d = { '1': 'papel', '2': 'plano', '3': 'grafito' }[e.key];
  if (d && !(e.target as HTMLElement).closest('input,textarea')) ponerDireccion(d);
});
ponerDireccion(root.dataset.dir || 'papel');

/* ---------- Texto que rueda ---------- */
const letras = (t: string, capa: string) =>
  `<span class="r-capa ${capa}" aria-hidden="true">${[...t].map((c, i) => `<span class="r-c" style="--i:${i}">${c === ' ' ? ' ' : c}</span>`).join('')}</span>`;
function rodar(raiz: ParentNode) {
  raiz.querySelectorAll<HTMLElement>('.roll').forEach((el) => {
    const t = el.textContent!.trim();
    el.setAttribute('aria-label', t);
    el.innerHTML = letras(t, 'r-a') + letras(t, 'r-b');
  });
}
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
function escalar() {
  z = Math.min(1, (innerWidth - 64) / ANCHO);
  grafo.style.zoom = String(z);
}
escalar();
addEventListener('resize', () => { escalar(); medirCanvas(); });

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
// enlace directo
{
  const m = location.hash.match(/^#([pi])-(.+)$/);
  if (m) setTimeout(() => abrir({ tipo: m[1] as 'p' | 'i', id: m[2] }), 900);
}

/* ---------- Retícula en canvas: se enciende alrededor del cursor ---------- */
const cv = document.getElementById('reticula') as HTMLCanvasElement;
const ctx = cv.getContext('2d')!;
let dpr = 1;
function medirCanvas() {
  dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
}
medirCanvas();

let mx = -999, my = -999, hayMouse = false;
addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; hayMouse = e.pointerType === 'mouse'; }, { passive: true });
document.addEventListener('pointerleave', () => { mx = my = -999; });

const PASO = 24;
const RADIO = 160;

/**
 * El texto se protege de la linterna: los puntos encendidos se apagan sobre las líneas de texto
 * cercanas al cursor (y se atenúan al acercarse a ellas), y la linterna entera baja cuando el cursor
 * está encima de un texto. Los textos con halo propio (bloques, nombres del SVG) no hace falta listarlos.
 */
const TEXTOS = [...document.querySelectorAll<HTMLElement>(
  '.hero .l, .hero .rol, .hero .tesis, .barra a, .b-t, .b-ficha, .b-dest, .pie-t, .tray-t, .est-fechas, .est-org, .est-rol, .est-res, .est-menores li, .sobre-txt p, .sobre-hechos li, .stack dt, .stack dd, .cierre-t, .cierre-correo, .cierre-nav a'
)];
const rango = document.createRange();
const MARGEN_TXT = 10; // px alrededor de cada línea donde la linterna se va apagando
function lineasCerca(): DOMRect[] {
  const lineas: DOMRect[] = [];
  const m = RADIO + MARGEN_TXT;
  for (const el of TEXTOS) {
    const r = el.getBoundingClientRect();
    if (r.bottom < my - m || r.top > my + m || r.right < mx - m || r.left > mx + m) continue;
    rango.selectNodeContents(el);
    for (const l of rango.getClientRects()) if (l.width > 0 && l.height > 0) lineas.push(l);
  }
  return lineas;
}
/** Distancia de un punto al rectángulo más cercano (0 si cae dentro). */
function distTexto(x: number, y: number, lineas: DOMRect[]) {
  let d = Infinity;
  for (const l of lineas) {
    const dx = Math.max(l.left - x, 0, x - l.right), dy = Math.max(l.top - y, 0, y - l.bottom);
    d = Math.min(d, Math.hypot(dx, dy));
    if (d === 0) break;
  }
  return d;
}
let fuerza = 1; // intensidad de la linterna: baja sobre el texto

function dibujarReticula(conexion: { x: number; y: number; r: number } | null) {
  const w = innerWidth, h = innerHeight;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const ox = ((w % PASO) / 2) | 0;
  const oy = -(scrollY % PASO);
  ctx.fillStyle = colores.linea;
  const cerca: [number, number, number][] = [];
  for (let y = oy; y < h + PASO; y += PASO) {
    for (let x = ox; x < w; x += PASO) {
      const d = Math.hypot(x - mx, y - my);
      if (d < RADIO) cerca.push([x, y, 1 - d / RADIO]);
      else ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
    }
  }
  // cruces de registro cada 5 pasos
  ctx.strokeStyle = colores.linea;
  ctx.lineWidth = 1;
  ctx.beginPath();
  const oy5 = -(scrollY % (PASO * 5));
  for (let y = oy5; y < h + PASO * 5; y += PASO * 5)
    for (let x = ox; x < w; x += PASO * 5) { ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); }
  ctx.stroke();
  // linterna, apagada sobre el texto
  const lineas = cerca.length ? lineasCerca() : [];
  fuerza += ((distTexto(mx, my, lineas) === 0 ? 0.45 : 1) - fuerza) * 0.12;
  for (const [x, y, k0] of cerca) {
    const k = k0 * fuerza * Math.min(1, distTexto(x, y, lineas) / MARGEN_TXT);
    if (k < 0.04) { ctx.globalAlpha = 1; ctx.fillStyle = colores.linea; ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8); continue; }
    ctx.globalAlpha = 0.35 + k * 0.65;
    ctx.fillStyle = k > 0.45 ? colores.acento : colores.tinta;
    const s = 1.8 + k * 2.4;
    ctx.beginPath();
    ctx.arc(x, y, s / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // el cursor está por conectarse al nodo más cercano
  if (conexion) {
    const ang = Math.atan2(conexion.y - my, conexion.x - mx);
    const ex = conexion.x - Math.cos(ang) * (conexion.r + 4), ey = conexion.y - Math.sin(ang) * (conexion.r + 4);
    const d = Math.hypot(ex - mx, ey - my);
    ctx.globalAlpha = Math.max(0, Math.min(0.8, 1.4 - d / 200));
    ctx.strokeStyle = colores.tinta;
    ctx.setLineDash([3, 4]);
    ctx.lineDashOffset = -performance.now() / 60;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = colores.tinta;
    ctx.beginPath();
    ctx.arc(ex, ey, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

/* ---------- Cursor ---------- */
const cursor = document.getElementById('cursor')!;
const anillo = cursor.querySelector<HTMLElement>('.c-anillo')!;
const punto = cursor.querySelector<HTMLElement>('.c-punto')!;
const etq = cursor.querySelector<HTMLElement>('.c-etq')!;
const usarCursor = fino && !reducir;
if (usarCursor) root.classList.add('cursor-on');
let ax = -200, ay = -200, as = 0.3; // posición y escala del anillo (base 100 px)

function nodoBajo(el: Element | null) { return el?.closest?.('.nodo') as SVGGElement | null; }

function moverCursor() {
  const el = mx > -999 ? document.elementFromPoint(mx, my) : null;
  const nodo = nodoBajo(el);
  const hilo = el?.closest?.('.hilo-hit, .hilo-etq') as SVGElement | null;
  const cuenta = el?.closest?.('.cuenta') as SVGGElement | null;
  const media = el?.closest?.('.b-media');
  const enlace = el?.closest?.('a, button, [data-abrir-proyecto]');
  const enHoja = el?.closest?.('.hoja');
  let tx = mx, ty = my, ts = 0.3, modo = enHoja ? 'hoja' : 'libre', k = 0.2, texto = '';

  if (nodo) {
    const b = nodo.querySelector('.n-borde')!.getBoundingClientRect();
    tx = b.left + b.width / 2; ty = b.top + b.height / 2; ts = (b.width + 18) / 100; modo = 'nodo'; k = 0.25;
  } else if (cuenta) {
    const b = cuenta.querySelector('.cuenta-punto')!.getBoundingClientRect();
    tx = b.left + b.width / 2; ty = b.top + b.height / 2; ts = 0.3; modo = 'cuenta'; k = 0.3;
    texto = cuenta.dataset.titulo || '';
    cursor.style.setProperty('--c-idea', getComputedStyle(cuenta).getPropertyValue('--c'));
  } else if (media) {
    ts = 0.84; modo = 'media'; texto = (media as HTMLElement).dataset.etq || 'ver'; k = 0.22;
  } else if (hilo) {
    ts = 0.12; modo = 'hilo'; texto = hilo.dataset.titulo || hilo.textContent || ''; k = 0.35;
    cursor.style.setProperty('--c-idea', getComputedStyle(hilo).getPropertyValue('--c'));
  } else if (enlace) {
    ts = 0.5; modo = 'enlace';
  }
  ax += (tx - ax) * k; ay += (ty - ay) * k; as += (ts - as) * 0.2;
  cursor.dataset.modo = modo;
  anillo.style.transform = `translate(${ax}px, ${ay}px) scale(${as})`;
  punto.style.transform = `translate(${mx}px, ${my}px)`;
  if (etq.textContent !== texto) etq.textContent = texto;
  if (modo === 'media') etq.style.transform = `translate(${ax}px, ${ay}px) translate(-50%, -50%)`;
  else etq.style.transform = `translate(${mx + 14}px, ${my - 22}px)`;
  return { modo };
}

function conexionCercana() {
  if (!hayMouse) return null;
  let mejor: { x: number; y: number; r: number } | null = null, dist = 230;
  for (const nd of nodos) {
    if (!nd.visto) continue;
    const b = nd.el.querySelector('.n-borde')!.getBoundingClientRect();
    if (b.bottom < -50 || b.top > innerHeight + 50) continue;
    const x = b.left + b.width / 2, y = b.top + b.height / 2, r = b.width / 2;
    const d = Math.hypot(x - mx, y - my) - r;
    if (d < dist) { dist = d; mejor = { x, y, r }; }
  }
  return mejor;
}

/* ---------- Trayectoria: el riel se dibuja con el scroll; las estaciones aparecen al llegar ---------- */
const riel = document.getElementById('riel');
function dibujarRiel() {
  if (!riel) return;
  const r = riel.getBoundingClientRect();
  const p = Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / r.height));
  riel.style.setProperty('--p', p.toFixed(3));
}
if (riel) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
  riel.querySelectorAll('.est').forEach((el) => io.observe(el));
}

/* ---------- Bucle ---------- */
function cuadro(ahora: number) {
  descubrir(ahora);
  dibujarRiel();
  let modo = 'libre';
  if (usarCursor) modo = moverCursor().modo;
  dibujarReticula(modo === 'libre' && usarCursor ? conexionCercana() : null);
  requestAnimationFrame(cuadro);
}

document.fonts.ready.then(() => {
  root.classList.add('listo');
  requestAnimationFrame(cuadro);
});
