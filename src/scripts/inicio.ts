/**
 * Mejora progresiva de la home (identidad §8 y §9). Sin JS, todo se lee igual:
 * el mapa es SVG estático y cada «Abrir» baja a su ficha.
 *  - Encendido del mapa por capítulo (IntersectionObserver).
 *  - Hover o foco: solo resalta y muestra un rótulo. Clic, Enter o Espacio: abre la hoja.
 *  - La hoja: ×, Esc, atrás del navegador, #p-id, anterior/siguiente dentro del capítulo.
 */

const caja = document.getElementById('mapa-caja') as HTMLElement;
const svg = document.getElementById('mapa') as unknown as SVGSVGElement;
const rotulo = document.getElementById('rotulo') as HTMLElement;
const panel = document.getElementById('panel') as HTMLElement;
const cuerpo = panel.querySelector('.panel-cuerpo') as HTMLElement;
const pos = panel.querySelector('.panel-pos') as HTMLElement;
const fichas = document.querySelector('#fichas .fichas-grilla') as HTMLElement;
const escritorio = matchMedia('(min-width: 1100px)');
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

const $$ = <T extends Element = Element>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));
const nodo = (id: string) => svg.querySelector<SVGAElement>(`.nodo[data-p="${id}"]`);
const hoja = (id: string) => document.getElementById(`p-${id}`) as HTMLElement | null;

/* ---------------- Etiquetas legibles: nunca menos de 12 px en mono ---------------- */
let ksActual = '1.000';
function ajustarEtiquetas() {
  const k = svg.getBoundingClientRect().width / 1120;
  const ks = (escritorio.matches && k > 0 ? Math.min(1.5, Math.max(1, 0.9 / k)) : 1).toFixed(3);
  if (ks === ksActual) return; // evita recalcular estilos de todo el SVG sin necesidad
  ksActual = ks;
  svg.style.setProperty('--ks', ks);
}
new ResizeObserver(ajustarEtiquetas).observe(svg);

/* ---------------- Estado del mapa ---------------- */
let capitulo = 0;
let ideaElegida = 'agentes';
let abierto: string | null = null;
let resaltado: string | null = null;

function limpiar() {
  $$('.on, .cerca, .encendido, .marca', svg).forEach((el) => el.classList.remove('on', 'cerca', 'encendido', 'marca'));
  caja.classList.remove('activo', 'encendiendo', 'apagado');
}

/** Vecinos por idea de un nodo: [[id, idea], …] */
const vecinosDe = (id: string) =>
  (nodo(id)?.dataset.vecinos ?? '').split(' ').filter(Boolean).map((v) => v.split(':') as [string, string]);

function resaltarProyecto(id: string) {
  caja.classList.add('activo');
  nodo(id)?.classList.add('on');
  $$(`.hilo[data-de="${id}"], .arista[data-p="${id}"]`, svg).forEach((el) => el.classList.add('on'));
  for (const idea of (nodo(id)?.dataset.ideas ?? '').split(' ').filter(Boolean)) {
    svg.querySelector(`.punto-idea[data-idea="${idea}"]`)?.classList.add('on');
  }
  const conHilo = new Set($$<SVGPathElement>(`.hilo[data-de="${id}"]`, svg).map((h) => h.dataset.b!));
  // Todos los vecinos quedan encendidos; los que no tienen hilo llevan su contorno en el color de la idea
  for (const [v, idea] of vecinosDe(id)) {
    const n = nodo(v);
    if (!n) continue;
    n.classList.add('cerca');
    if (!conHilo.has(v) && !n.classList.contains('marca')) {
      n.classList.add('marca');
      n.style.setProperty('--c', `var(--i-${idea})`);
    }
  }
}

function resaltarIdea(idea: string) {
  caja.classList.add('activo');
  svg.querySelector(`.punto-idea[data-idea="${idea}"]`)?.classList.add('on');
  const unidos = new Set($$<SVGPathElement>(`.arista[data-idea="${idea}"]`, svg).map((a) => (a.classList.add('on'), a.dataset.p!)));
  // Los proyectos lejanos de esa idea (sin arista) llevan su contorno en el color de la idea
  $$<HTMLElement>(`#ideas .idea[data-idea="${idea}"] a[data-abrir]`).forEach((a) => {
    const n = nodo(a.dataset.abrir!);
    if (!n) return;
    n.classList.add('cerca');
    if (!unidos.has(n.dataset.p!)) {
      n.classList.add('marca');
      n.style.setProperty('--c', `var(--i-${idea})`);
    }
  });
}

function pintar() {
  limpiar();
  const foco = resaltado ?? abierto;
  if (foco) return resaltarProyecto(foco);
  if (capitulo === 4) return resaltarIdea(ideaElegida);
  if (capitulo >= 6) return caja.classList.add('apagado');
  if (capitulo > 0) {
    caja.classList.add('encendiendo');
    $$<SVGElement>(`.nodo[data-cap="${capitulo}"]`, svg).forEach((n) => {
      n.classList.add('encendido');
      $$(`.arista[data-p="${n.dataset.p}"]`, svg).forEach((a) => a.classList.add('encendido'));
    });
  }
}

/* ---------------- Capítulos: encendido por scroll ---------------- */
const capitulos = $$<HTMLElement>('.carril > .cap');
const visibles = new Map<HTMLElement, number>();
const observador = new IntersectionObserver(
  (entradas) => {
    for (const e of entradas) visibles.set(e.target as HTMLElement, e.isIntersecting ? e.intersectionRatio : 0);
    // El capítulo que cruza la franja central de la pantalla
    let mejor: HTMLElement | null = null;
    for (const [el, r] of visibles) if (r > 0 && (!mejor || el.compareDocumentPosition(mejor) & Node.DOCUMENT_POSITION_PRECEDING)) mejor = el;
    const n = mejor ? Number(mejor.dataset.cap) : 0;
    if (n !== capitulo) {
      capitulo = n;
      pintar();
    }
  },
  { rootMargin: '-45% 0px -45% 0px' },
);
capitulos.forEach((c) => observador.observe(c));

/* ---------------- Hover y foco: solo resaltan ---------------- */
function mostrarRotulo(n: SVGAElement) {
  const r = (n.querySelector('.hit') as SVGGraphicsElement).getBoundingClientRect();
  const c = caja.getBoundingClientRect();
  const id = n.dataset.p!;
  (rotulo.querySelector('.rotulo-t') as HTMLElement).textContent = n.querySelector('.nm, .nm-chico')?.textContent ?? '';
  // Leyenda de los hilos: cada idea con su color, su porqué y a qué proyectos llega
  const destinos = new Map<string, string[]>();
  for (const [v, idea] of vecinosDe(id)) {
    const nom = nodo(v)?.querySelector('.nm, .nm-chico')?.textContent;
    if (nom) destinos.set(idea, [...(destinos.get(idea) ?? []), nom]);
  }
  const lista = rotulo.querySelector('.rotulo-ideas') as HTMLElement;
  lista.replaceChildren(
    ...$$<HTMLElement>(`#p-${id} .conexiones > li`).slice(0, 3).map((li) => {
      const item = document.createElement('li');
      item.setAttribute('style', li.getAttribute('style') ?? '');
      const b = document.createElement('b');
      b.textContent = li.querySelector('.conexion-idea')?.textContent?.trim() ?? '';
      const s = document.createElement('span');
      s.textContent = ' ' + (li.querySelector('.conexion-porque')?.textContent ?? '');
      item.append(b, s);
      const d = destinos.get(li.dataset.idea ?? '');
      if (d?.length) {
        const a = document.createElement('span');
        a.className = 'rotulo-destinos';
        a.textContent = `→ ${d.slice(0, 4).join(', ')}${d.length > 4 ? '…' : ''}`;
        item.append(a);
      }
      return item;
    }),
  );
  const total = $$(`#p-${id} .conexiones > li`).length;
  if (total > 3) {
    const mas = document.createElement('li');
    mas.className = 'rotulo-mas';
    mas.textContent = `+${total - 3} en la hoja`;
    lista.append(mas);
  }
  rotulo.hidden = false;
  // Primer lugar libre que no tape el grupo activo ni a sus vecinos (ni el nombre del centro).
  const w = rotulo.offsetWidth, h = rotulo.offsetHeight;
  const rel = (q: DOMRect) => ({ x0: q.left - c.left, y0: q.top - c.top, x1: q.right - c.left, y1: q.bottom - c.top });
  const protegidos = [n, ...vecinosDe(id).map(([v]) => nodo(v)).filter(Boolean)]
    .map((el) => rel((el!.querySelector('.hit') as SVGGraphicsElement).getBoundingClientRect()));
  const centro = caja.querySelector('.centro');
  if (centro) protegidos.push(rel(centro.getBoundingClientRect()));
  const a0 = rel(r);
  const ncx = (a0.x0 + a0.x1) / 2, ncy = (a0.y0 + a0.y1) / 2;
  const izquierda = ncx < c.width / 2, arriba = ncy < c.height / 2;
  const m = 8;
  const candidatos: [number, number][] = [
    [izquierda ? a0.x1 - w : a0.x0, arriba ? a0.y0 - h - m : a0.y1 + m],
    [izquierda ? a0.x1 - w : a0.x0, arriba ? a0.y1 + m : a0.y0 - h - m],
    [izquierda ? a0.x0 - w - m : a0.x1 + m, ncy - h / 2],
    [izquierda ? a0.x1 + m : a0.x0 - w - m, ncy - h / 2],
    [m, c.height - h - m],
    [c.width - w - m, c.height - h - m],
    [m, m],
    [c.width - w - m, m],
  ];
  const minX = -c.left + 8, maxX = innerWidth - c.left - w - 8, minY = -c.top + 8, maxY = innerHeight - c.top - h - 8;
  const choque = ([x, y]: [number, number]) =>
    protegidos.reduce((s, q) => s + Math.max(0, Math.min(x + w, q.x1) - Math.max(x, q.x0)) * Math.max(0, Math.min(y + h, q.y1) - Math.max(y, q.y0)), 0);
  let mejor = candidatos[0], menor = Infinity;
  for (const [x0, y0] of candidatos) {
    const p: [number, number] = [Math.min(Math.max(x0, minX), maxX), Math.min(Math.max(y0, minY), maxY)];
    const s = choque(p);
    if (s < menor) { menor = s; mejor = p; }
    if (s === 0) break;
  }
  rotulo.style.left = `${mejor[0]}px`;
  rotulo.style.top = `${mejor[1]}px`;
}

function soltar() {
  resaltado = null;
  rotulo.hidden = true;
  pintar();
}

$$<SVGAElement>('.nodo', svg).forEach((n) => {
  const id = n.dataset.p!;
  const entrar = () => {
    resaltado = id;
    pintar();
    if (escritorio.matches) mostrarRotulo(n);
  };
  n.addEventListener('mouseenter', entrar);
  n.addEventListener('focus', entrar);
  n.addEventListener('mouseleave', soltar);
  n.addEventListener('blur', soltar);
  // Espacio también abre (Enter ya lo hace un enlace)
  n.addEventListener('keydown', (ev) => {
    if (ev.key === ' ') {
      ev.preventDefault();
      abrir(id, n);
    }
  });
});

/* ---------------- La hoja ---------------- */
let origen: HTMLElement | SVGElement | null = null;
let empujado = false;
let lista: string[] = [];

// Orden fijo de las hojas (el del contenido), antes de que se muevan al panel
const ordenHojas = $$<HTMLElement>('#fichas .hoja').map((h) => ({ id: h.dataset.p!, cap: h.dataset.cap! }));
function idsDelCapitulo(id: string) {
  const cap = ordenHojas.find((h) => h.id === id)?.cap;
  return ordenHojas.filter((h) => h.cap === cap).map((h) => h.id);
}

function devolver() {
  const actual = cuerpo.querySelector<HTMLElement>('.hoja');
  if (actual) fichas.appendChild(actual);
}

function abrir(id: string, desde?: HTMLElement | SVGElement | null, opciones: { historial?: 'push' | 'replace' | 'none' } = {}) {
  const h = hoja(id);
  if (!h) return;
  const historial = opciones.historial ?? (abierto ? 'replace' : 'push');
  if (!abierto) origen = desde ?? (document.activeElement as HTMLElement | null);
  devolver();
  cuerpo.appendChild(h);
  cuerpo.scrollTop = 0;
  lista = idsDelCapitulo(id);
  const i = lista.indexOf(id);
  pos.textContent = `${i + 1} de ${lista.length}`;
  (panel.querySelector('[data-ir="-1"]') as HTMLButtonElement).disabled = i <= 0;
  (panel.querySelector('[data-ir="1"]') as HTMLButtonElement).disabled = i >= lista.length - 1;
  $$('.tarjeta.on').forEach((t) => t.classList.remove('on'));
  $$(`.tarjeta[data-abrir="${id}"]`).forEach((t) => t.classList.add('on'));

  const estaba = !!abierto;
  abierto = id;
  resaltado = null;
  rotulo.hidden = true;
  pintar();

  if (!estaba) {
    panel.hidden = false;
    if (!escritorio.matches) document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => panel.classList.add('abierto'));
  }
  const url = `#p-${id}`;
  if (historial === 'push') {
    history.pushState({ hoja: id }, '', url);
    empujado = true;
  } else if (historial === 'replace') {
    history.replaceState({ hoja: id }, '', url);
  }
  (h.querySelector('.hoja-titulo') as HTMLElement).focus({ preventScroll: true });
}

function cerrarVista() {
  if (!abierto) return;
  abierto = null;
  panel.classList.remove('abierto');
  document.documentElement.style.overflow = '';
  $$('.tarjeta.on').forEach((t) => t.classList.remove('on'));
  const fin = () => {
    if (abierto) return;
    panel.hidden = true;
    devolver();
  };
  if (sinMovimiento.matches) fin();
  else setTimeout(fin, 190);
  pintar();
  const volver = origen && (origen as HTMLElement).isConnected ? origen : null;
  (volver as HTMLElement | null)?.focus?.({ preventScroll: true });
  origen = null;
}

function cerrar() {
  if (!abierto) return;
  if (empujado) {
    empujado = false;
    history.back(); // popstate cierra la vista
  } else {
    history.replaceState(null, '', location.pathname + location.search);
    cerrarVista();
  }
}

panel.querySelector('.panel-cerrar')!.addEventListener('click', cerrar);
$$<HTMLButtonElement>('[data-ir]', panel).forEach((b) =>
  b.addEventListener('click', () => {
    const i = lista.indexOf(abierto!) + Number(b.dataset.ir);
    if (lista[i]) abrir(lista[i], null, { historial: 'replace' });
  }),
);

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && abierto) {
    ev.preventDefault();
    cerrar();
  }
});

// Cualquier enlace a #p-id abre la hoja (mapa, tarjetas, conexiones)
document.addEventListener('click', (ev) => {
  const a = (ev.target as Element).closest<HTMLAnchorElement | SVGAElement>('a[href^="#p-"]');
  if (!a || ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
  const href = a.getAttribute('href')!;
  const id = href.slice(3);
  if (!hoja(id)) return;
  ev.preventDefault();
  abrir(id, a.closest('.panel') ? origen : (a as HTMLElement));
});

addEventListener('popstate', () => {
  const m = location.hash.match(/^#p-(.+)$/);
  if (m && hoja(m[1])) abrir(m[1], null, { historial: 'none' });
  else {
    empujado = false;
    cerrarVista();
  }
});

// Enlace directo: /#p-infoknows
{
  const m = location.hash.match(/^#p-(.+)$/);
  if (m && hoja(m[1])) abrir(m[1], null, { historial: 'none' });
}

/* ---------------- Ideas: una a la vez ---------------- */
const chips = document.querySelector<HTMLElement>('.chips-ideas');
if (chips) {
  chips.hidden = false;
  const elegir = (idea: string) => {
    ideaElegida = idea;
    $$<HTMLButtonElement>('.chip-idea', chips).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.idea === idea)));
    $$<HTMLElement>('#ideas .idea').forEach((s) => s.classList.toggle('on', s.dataset.idea === idea));
    pintar();
  };
  $$<HTMLButtonElement>('.chip-idea', chips).forEach((c) => c.addEventListener('click', () => elegir(c.dataset.idea!)));
  elegir(ideaElegida);
}

/* ---------------- Videos: el iframe solo al hacer clic ---------------- */
document.addEventListener('click', (ev) => {
  const a = (ev.target as Element).closest<HTMLAnchorElement>('a[data-yt]');
  if (!a || ev.metaKey || ev.ctrlKey) return;
  ev.preventDefault();
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0`;
  f.title = a.dataset.titulo ?? 'Video';
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  a.replaceWith(f);
  f.focus();
});

escritorio.addEventListener('change', () => {
  ajustarEtiquetas();
  if (abierto) document.documentElement.style.overflow = escritorio.matches ? '' : 'hidden';
});
pintar();
