/**
 * Lo que comparten todas las páginas: la retícula en canvas que se enciende alrededor del cursor,
 * el cursor propio (un nodo más del grafo) y el texto que rueda en los enlaces.
 * Cada página le pasa qué textos proteger y, si quiere, cómo reacciona el cursor a sus elementos.
 */
export const root = document.documentElement;
export const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fino = matchMedia('(pointer: fine)').matches;

export let colores = { linea: '#cdc7ba', tinta: '#17171a', acento: '#2b44ff' };
function leerColores() {
  const s = getComputedStyle(root);
  colores = { linea: s.getPropertyValue('--linea').trim(), tinta: s.getPropertyValue('--tinta').trim(), acento: s.getPropertyValue('--acento').trim() };
}

/* ---------- Texto que rueda: dos capas, la de abajo en acento ---------- */
const letras = (t: string, capa: string) =>
  `<span class="r-capa ${capa}" aria-hidden="true">${[...t].map((c, i) => `<span class="r-c" style="--i:${i}">${c === ' ' ? ' ' : c}</span>`).join('')}</span>`;
export function rodar(raiz: ParentNode) {
  raiz.querySelectorAll<HTMLElement>('.roll').forEach((el) => {
    if (el.querySelector('.r-capa')) return;
    const t = el.textContent!.trim();
    el.setAttribute('aria-label', t);
    el.innerHTML = letras(t, 'r-a') + letras(t, 'r-b');
  });
}

/* ---------- Puntero ---------- */
export const puntero = { x: -999, y: -999, mouse: false };
addEventListener('pointermove', (e) => { puntero.x = e.clientX; puntero.y = e.clientY; puntero.mouse = e.pointerType === 'mouse'; }, { passive: true });
document.addEventListener('pointerleave', () => { puntero.x = puntero.y = -999; });

/* ---------- Correo ----------
 * En escritorio, un mailto no hace nada si no hay un programa de correo configurado.
 * Al hacer clic, además de abrirlo, copiamos la dirección y lo avisamos. */
let copiadoHasta = 0;
const aviso = document.createElement('p');
aviso.className = 'aviso dato';
aviso.setAttribute('role', 'status');
document.body.append(aviso);
let ocultarAviso = 0;
document.addEventListener('click', (e) => {
  const a = (e.target as Element | null)?.closest?.('a[href^="mailto:"]');
  if (!a || !fino || !navigator.clipboard) return;
  const correo = a.getAttribute('href')!.slice(7);
  navigator.clipboard.writeText(correo).then(() => {
    copiadoHasta = performance.now() + 1600;
    aviso.textContent = `Correo copiado: ${correo}`;
    aviso.classList.add('visible');
    clearTimeout(ocultarAviso);
    ocultarAviso = window.setTimeout(() => aviso.classList.remove('visible'), 2600);
  }, () => {});
});

/** Hacia dónde va el anillo del cursor y cómo se ve. */
export type Destino = { tx: number; ty: number; ts: number; modo: string; k: number; texto: string; color?: string };
type Circulo = { x: number; y: number; r: number };

type Opciones = {
  /** Selector de los textos que la linterna no debe ensuciar. */
  textos: string;
  /** Reacciones propias de la página (nodos, cuentas, hilos…). Devuelve null para las de siempre. */
  detectar?: (el: Element | null) => Destino | null;
  /** El nodo al que el cursor está por conectarse, si hay. */
  conexion?: () => Circulo | null;
  /** Lo que la página haga en cada cuadro (descubrir con el scroll, el riel…). */
  cadaCuadro?: (ahora: number) => void;
};

const PASO = 24;
const RADIO = 160;
const MARGEN_TXT = 10; // px alrededor de cada línea donde la linterna se va apagando

export function iniciarVivo(o: Opciones) {
  /* ---------- Retícula ---------- */
  const cv = document.getElementById('reticula') as HTMLCanvasElement | null;
  const ctx = cv?.getContext('2d') ?? null;
  let dpr = 1;
  function medir() {
    if (!cv) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = innerWidth * dpr;
    cv.height = innerHeight * dpr;
  }
  medir();
  addEventListener('resize', medir);

  /**
   * El texto se protege de la linterna: los puntos encendidos se apagan sobre las líneas de texto
   * cercanas al cursor (y se atenúan al acercarse a ellas), y la linterna entera baja cuando el cursor
   * está encima de un texto.
   */
  let textos = [...document.querySelectorAll<HTMLElement>(o.textos)];
  addEventListener('load', () => { textos = [...document.querySelectorAll<HTMLElement>(o.textos)]; });
  const rango = document.createRange();
  function lineasCerca(): DOMRect[] {
    const lineas: DOMRect[] = [];
    const m = RADIO + MARGEN_TXT;
    const { x: mx, y: my } = puntero;
    for (const el of textos) {
      const r = el.getBoundingClientRect();
      if (r.bottom < my - m || r.top > my + m || r.right < mx - m || r.left > mx + m) continue;
      rango.selectNodeContents(el);
      for (const l of rango.getClientRects()) if (l.width > 0 && l.height > 0) lineas.push(l);
    }
    return lineas;
  }
  function distTexto(x: number, y: number, lineas: DOMRect[]) {
    let d = Infinity;
    for (const l of lineas) {
      const dx = Math.max(l.left - x, 0, x - l.right), dy = Math.max(l.top - y, 0, y - l.bottom);
      d = Math.min(d, Math.hypot(dx, dy));
      if (d === 0) break;
    }
    return d;
  }
  let fuerza = 1;

  function dibujar(conexion: Circulo | null) {
    if (!ctx) return;
    const w = innerWidth, h = innerHeight;
    const { x: mx, y: my } = puntero;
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
  const cursor = document.getElementById('cursor');
  const anillo = cursor?.querySelector<HTMLElement>('.c-anillo');
  const punto = cursor?.querySelector<HTMLElement>('.c-punto');
  const etq = cursor?.querySelector<HTMLElement>('.c-etq');
  const usarCursor = !!cursor && fino && !reducir;
  if (usarCursor) root.classList.add('cursor-on');
  let ax = -200, ay = -200, as = 0.3; // posición y escala del anillo (base 100 px)

  function mover() {
    const { x: mx, y: my } = puntero;
    const el = mx > -999 ? document.elementFromPoint(mx, my) : null;
    let d = o.detectar?.(el) ?? null;
    if (!d) {
      d = { tx: mx, ty: my, ts: 0.3, modo: el?.closest?.('.hoja') ? 'hoja' : 'libre', k: 0.2, texto: '' };
      const media = el?.closest?.('.b-media, .m-media');
      if (media) Object.assign(d, { ts: 0.84, modo: 'media', texto: (media as HTMLElement).dataset.etq || 'ver', k: 0.22 });
      else if (el?.closest?.('a[href^="mailto:"]')) Object.assign(d, { ts: 0.5, modo: 'correo', texto: performance.now() < copiadoHasta ? 'copiado' : 'copiar' });
      else if (el?.closest?.('a, button, [data-abrir-proyecto]')) Object.assign(d, { ts: 0.5, modo: 'enlace' });
    }
    if (d.color) cursor!.style.setProperty('--c-idea', d.color);
    ax += (d.tx - ax) * d.k; ay += (d.ty - ay) * d.k; as += (d.ts - as) * 0.2;
    cursor!.dataset.modo = d.modo;
    anillo!.style.transform = `translate(${ax}px, ${ay}px) scale(${as})`;
    punto!.style.transform = `translate(${mx}px, ${my}px)`;
    if (etq!.textContent !== d.texto) etq!.textContent = d.texto;
    if (d.modo === 'media') etq!.style.transform = `translate(${ax}px, ${ay}px) translate(-50%, -50%)`;
    else etq!.style.transform = `translate(${mx + 14}px, ${my - 22}px)`;
    return d.modo;
  }

  /* ---------- Bucle ---------- */
  function cuadro(ahora: number) {
    o.cadaCuadro?.(ahora);
    const modo = usarCursor ? mover() : 'libre';
    dibujar(modo === 'libre' && usarCursor && puntero.mouse ? o.conexion?.() ?? null : null);
    requestAnimationFrame(cuadro);
  }

  document.fonts.ready.then(() => {
    leerColores();
    root.classList.add('listo');
    requestAnimationFrame(cuadro);
  });
}
