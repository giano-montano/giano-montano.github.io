/**
 * Cada proyecto dibujado como su mecanismo (identidad §7). viewBox -50 -50 100 100.
 * Se pintan con `currentColor` (tinta) y `var(--glifo-acento)` (el detalle en señal),
 * así el mismo glifo sirve sobre noche y sobre papel.
 */
const INK = 'currentColor';
const ACC = 'var(--glifo-acento)';
const PAPER = 'var(--glifo-fondo)';
const SOFT = 'var(--glifo-suave)';

const f = (n: number) => +n.toFixed(1);
const L = (x1: number, y1: number, x2: number, y2: number, c: string, w = 1.6, extra = '') =>
  `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const C = (x: number, y: number, r: number, fill: string, extra = '') =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}" ${extra}/>`;
const R = (x: number, y: number, w: number, h: number, fill: string, extra = '') =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`;
const rnd = (s: number) => () => (s = (s * 9301 + 49297) % 233280) / 233280;

const G: Record<string, () => string> = {
  // grafo: el LLM propone nodos; uno no pasa las reglas (tachado)
  info() {
    const n = [[-26, -18], [0, -30], [24, -14], [-18, 12], [10, 8], [30, 22], [-4, 32]];
    const e = [[0, 1], [1, 2], [0, 3], [3, 4], [1, 4], [2, 4], [4, 6], [3, 6]];
    let s = e.map(([a, b]) => L(n[a][0], n[a][1], n[b][0], n[b][1], INK, 1.4)).join('');
    s += L(n[4][0], n[4][1], n[5][0], n[5][1], ACC, 1.4, 'stroke-dasharray="3 3"');
    s += n.slice(0, 5).concat([n[6]]).map(([x, y], i) => C(x, y, i === 4 ? 6 : 4.2, INK)).join('');
    s += C(n[5][0], n[5][1], 5, 'none', `stroke="${ACC}" stroke-width="1.6"`);
    s += L(26, 18, 34, 26, ACC, 1.8) + L(34, 18, 26, 26, ACC, 1.8);
    return s;
  },
  // libro: lo leído se ve; lo que viene, no
  read() {
    let s = `<path d="M-36 -26 Q-18 -32 0 -24 Q18 -32 36 -26 L36 30 Q18 24 0 32 Q-18 24 -36 30Z" fill="none" stroke="${INK}" stroke-width="1.6"/>` + L(0, -24, 0, 32, INK, 1.2);
    for (let i = 0; i < 6; i++) s += L(-30, -14 + i * 7, -6, -14 + i * 7, INK, 1.3);
    for (let i = 0; i < 2; i++) s += L(6, -14 + i * 7, 30, -14 + i * 7, INK, 1.3);
    s += L(4, -3, 34, -3, ACC, 1.8);
    for (let i = 0; i < 4; i++) s += L(6, 4 + i * 7, 30, 4 + i * 7, SOFT, 3.2, 'opacity=".55"');
    s += `<path d="M24 -30 L24 -18 L28 -21 L32 -18 L32 -30" fill="${ACC}"/>`;
    return s;
  },
  // C4: contenedores conectados
  museo() {
    const b = [[-34, -30, 26, 16], [8, -30, 26, 16], [-12, -2, 26, 16], [-34, 26, 26, 10], [8, 26, 26, 10]];
    let s = L(-21, -14, 1, -2, INK, 1.2) + L(21, -14, 1, -2, INK, 1.2) + L(1, 14, -21, 26, INK, 1.2) + L(1, 14, 21, 26, INK, 1.2);
    s += b.map(([x, y, w, h], i) => R(x, y, w, h, i === 2 ? ACC : PAPER, `stroke="${i === 2 ? ACC : INK}" stroke-width="1.5" rx="2"`)).join('');
    return s;
  },
  // enjambre: muchos puntos que se agrupan
  hack() {
    // 140 puntos en dos paths (tinta y acento): menos nodos en el DOM
    const r = rnd(7);
    let tinta = '', acento = '';
    const punto = (x: number, y: number) => `M${f(x - 1.6)} ${f(y)}a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0`;
    for (let i = 0; i < 140; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 40;
      const p = punto(Math.cos(a) * d, Math.sin(a) * d * 0.9);
      if (i % 9 === 0) acento += p;
      else tinta += p;
    }
    return `<path d="${tinta}" fill="${INK}"/><path d="${acento}" fill="${ACC}"/>`;
  },
  // squads: varios grupos chicos, cada uno con su propuesta
  dsc() {
    const grupos = [[-24, -18], [22, -20], [-20, 22], [24, 20]];
    let s = '';
    grupos.forEach(([gx, gy], k) => {
      s += R(gx - 15, gy - 13, 30, 26, 'none', `stroke="${INK}" stroke-width="1.2" rx="7"`);
      [[-6, -3], [6, -3], [0, 6]].forEach(([x, y], i) => (s += C(gx + x, gy + y, 3.2, k === 0 && i === 0 ? ACC : INK)));
    });
    return s;
  },
  // ideathon: muchas ideas; dos salen con alcance
  ideathon() {
    let s = '';
    const ideas = [[-30, -26], [-10, -30], [10, -26], [30, -30], [-22, -8], [0, -10], [22, -8]];
    ideas.forEach(([x, y]) => (s += C(x, y, 4.5, 'none', `stroke="${INK}" stroke-width="1.4"`)));
    s += `<path d="M-10 -25 Q-14 4 -18 18" fill="none" stroke="${ACC}" stroke-width="1.6" stroke-dasharray="3 3"/>`;
    s += `<path d="M0 -5 Q8 6 16 18" fill="none" stroke="${ACC}" stroke-width="1.6" stroke-dasharray="3 3"/>`;
    s += C(-10, -30, 4.5, ACC) + C(0, -10, 4.5, ACC);
    s += R(-30, 18, 22, 16, PAPER, `stroke="${INK}" stroke-width="1.5" rx="2"`) + R(6, 18, 22, 16, PAPER, `stroke="${INK}" stroke-width="1.5" rx="2"`);
    s += L(-26, 24, -13, 24, INK, 1.2) + L(-26, 29, -17, 29, INK, 1.2) + L(10, 24, 23, 24, INK, 1.2) + L(10, 29, 19, 29, INK, 1.2);
    return s;
  },
  // catálogo: 22 equipos
  gue() {
    let s = '', k = 0;
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 5; c++) {
        if (k++ >= 22) break;
        s += R(-32 + c * 13.5, -32 + r * 13.5, 10, 10, k === 8 ? ACC : 'none', `stroke="${k === 8 ? ACC : INK}" stroke-width="1.3" rx="1.5"`);
      }
    return s;
  },
  // Excel → base de datos
  fiee() {
    let s = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) s += R(-40 + c * 9, -18 + r * 9, 9, 9, 'none', `stroke="${INK}" stroke-width="1.1"`);
    s += L(-8, 0, 10, 0, ACC, 1.8) + `<path d="M6 -5 L12 0 L6 5" fill="none" stroke="${ACC}" stroke-width="1.8"/>`;
    s += `<ellipse cx="28" cy="-14" rx="12" ry="5" fill="none" stroke="${INK}" stroke-width="1.5"/><path d="M16 -14 V16 A12 5 0 0 0 40 16 V-14" fill="none" stroke="${INK}" stroke-width="1.5"/><path d="M16 1 A12 5 0 0 0 40 1" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
    return s;
  },
  // propuesta que sí recibe respuesta
  educa() {
    let s = `<path d="M-38 -26 H6 V0 H-22 L-30 8 V0 H-38Z" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
    s += L(-32, -18, 0, -18, INK, 1.2) + L(-32, -10, -8, -10, INK, 1.2);
    s += `<path d="M-2 8 Q12 8 18 18" fill="none" stroke="${INK}" stroke-width="1.3" stroke-dasharray="3 3"/>`;
    s += C(26, 24, 13, ACC) + `<path d="M19 24 L24 29 L33 19" fill="none" stroke="${PAPER}" stroke-width="2.4" stroke-linecap="round"/>`;
    return s;
  },
  // compuerta: el sobre solo sale si alguien aprueba
  cert() {
    let s = `<rect x="-40" y="-16" width="34" height="24" fill="none" stroke="${INK}" stroke-width="1.5" rx="2"/><path d="M-40 -16 L-23 -2 L-6 -16" fill="none" stroke="${INK}" stroke-width="1.3"/>`;
    s += L(4, -30, 4, 30, INK, 1.6) + L(0, -30, 8, -30, INK, 1.6) + L(0, 30, 8, 30, INK, 1.6);
    s += C(26, -4, 12, ACC) + `<path d="M20 -4 L24 0 L32 -9" fill="none" stroke="${PAPER}" stroke-width="2.4" stroke-linecap="round"/>`;
    return s;
  },
  // pixel art
  kallpa() {
    const m = ['..XXXX..', '.XXXXXX.', '.X.XX.X.', '.XXXXXX.', '..XAAX..', '.XXXXXX.', 'X.XXXX.X', '..X..X..'];
    let s = '';
    m.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') s += R(-36 + x * 9, -36 + y * 9, 9, 9, ch === 'A' ? ACC : INK); }));
    return s;
  },
  // mismo texto, dos formatos, grafos iguales
  narr() {
    const g = (dx: number) => {
      const p = [[-8, -10], [8, -12], [0, 4], [10, 12], [-10, 14]];
      return [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4]].map(([a, b]) => L(p[a][0] + dx, p[a][1], p[b][0] + dx, p[b][1], INK, 1.2)).join('') + p.map(([x, y]) => C(x + dx, y, 3, INK)).join('');
    };
    return g(-22) + g(22) + L(-4, -3, 4, -3, ACC, 2) + L(-4, 3, 4, 3, ACC, 2)
      + `<text x="-22" y="-24" text-anchor="middle" font-size="9" font-family="var(--f-dato)" fill="${INK}">txt</text><text x="22" y="-24" text-anchor="middle" font-size="9" font-family="var(--f-dato)" fill="${INK}">{ }</text>`;
  },
  // terminal en un chat
  claudio() {
    return `<path d="M-36 -28 H36 V18 H-8 L-20 30 V18 H-36Z" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`
      + `<path d="M-26 -14 L-16 -6 L-26 2" fill="none" stroke="${ACC}" stroke-width="2.2" stroke-linecap="round"/>` + L(-10, 4, 8, 4, ACC, 2.2);
  },
  // arco de instrumentos
  lisn() {
    let s = `<path d="M-38 24 A38 38 0 0 1 38 24" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
    let puntos = '';
    for (let i = 0; i <= 50; i++) {
      const a = Math.PI + (i / 50) * Math.PI;
      const x = Math.cos(a) * 38, y = 24 + Math.sin(a) * 38;
      if (i === 31) s += C(x, y, 2.2, ACC);
      else puntos += `M${f(x - 1.5)} ${f(y)}a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0`;
    }
    return s + `<path d="${puntos}" fill="${INK}"/>` + L(0, 24, 18, -6, ACC, 1.6);
  },
  // imagen ↔ texto
  clip() {
    return R(-38, -22, 30, 30, 'none', `stroke="${INK}" stroke-width="1.5" rx="2"`) + `<path d="M-36 4 L-26 -8 L-18 0 L-12 -6 L-10 6" fill="none" stroke="${INK}" stroke-width="1.3"/>` + C(-16, -14, 3, INK)
      + L(10, -16, 38, -16, INK, 1.4) + L(10, -6, 32, -6, INK, 1.4) + L(10, 4, 36, 4, INK, 1.4) + L(-6, -6, 8, -6, ACC, 1.8, 'stroke-dasharray="2 3"');
  },
  // antes / después
  abl() {
    return L(-34, 30, 34, 30, INK, 1.4) + R(-24, 30 - 41 * 0.9, 18, 41 * 0.9, 'none', `stroke="${INK}" stroke-width="1.5"`) + R(6, 30 - 56 * 0.9, 18, 56 * 0.9, ACC)
      + `<text x="-15" y="-15" text-anchor="middle" font-size="9" font-family="var(--f-dato)" fill="${INK}">.41</text><text x="15" y="-28" text-anchor="middle" font-size="9" font-family="var(--f-dato)" fill="${INK}">.56</text>`;
  },
  // tres voces, un grafo que crece en medio
  synapse() {
    const p = [[-34, -22], [34, -22], [0, 34]];
    const m = [[-8, -6], [8, -8], [0, 8], [12, 6]];
    let s = [[0, 1], [0, 2], [1, 3], [2, 3]].map(([a, b]) => L(m[a][0], m[a][1], m[b][0], m[b][1], ACC, 1.4)).join('') + m.map(([x, y]) => C(x, y, 3, ACC)).join('');
    p.forEach(([x, y]) => { s += C(x, y, 6, 'none', `stroke="${INK}" stroke-width="1.6"`) + L(x * 0.72, y * 0.72, x * 0.35, y * 0.35, INK, 1.1, 'stroke-dasharray="2 3"'); });
    return s;
  },
  // membresía: el carnet del titular y su familia colgando de él; la cuota, pagada
  club() {
    let s = R(-36, -32, 52, 32, 'none', `stroke="${INK}" stroke-width="1.6" rx="4"`);
    s += C(-24, -16, 6, INK) + L(-12, -22, 8, -22, INK, 1.3) + L(-12, -15, 2, -15, INK, 1.3) + L(-12, -8, 6, -8, INK, 1.1);
    s += L(-10, 0, -10, 12, INK, 1.2) + L(-28, 12, 8, 12, INK, 1.2);
    [-28, -10, 8].forEach((x, i) => { s += L(x, 12, x, 18, INK, 1.2) + C(x, 24, 5, i === 2 ? 'none' : INK, i === 2 ? `stroke="${INK}" stroke-width="1.4" stroke-dasharray="2 2"` : ''); });
    s += C(28, 8, 12, ACC) + `<path d="M22 8 L26 12 L34 3" fill="none" stroke="${PAPER}" stroke-width="2.4" stroke-linecap="round"/>`;
    return s;
  },
  // serie mensual con un pico
  kaggle() {
    const ys = [10, 6, 12, 4, 8, -22, 6, 10, 2, 8, 12, 4];
    const d = ys.map((y, i) => `${i ? 'L' : 'M'}${-38 + i * 7} ${y}`).join(' ');
    return L(-40, 24, 40, 24, INK, 1.2) + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>` + C(-3, -22, 3.5, ACC);
  },
  // RAG híbrido: la búsqueda por palabras y la de significado se funden en una respuesta
  leo() {
    let s = L(-40, -24, -18, -24, INK, 1.4) + L(-40, -16, -22, -16, INK, 1.4) + L(-40, -8, -16, -8, INK, 1.4);
    s += [[-36, 12], [-28, 12], [-20, 12], [-32, 21], [-24, 21]].map(([x, y]) => C(x, y, 2.6, INK)).join('');
    s += L(-12, -16, -1, -3, INK, 1.1, 'stroke-dasharray="2 3"') + L(-14, 16, -1, 3, INK, 1.1, 'stroke-dasharray="2 3"');
    s += C(2, 0, 4, ACC);
    s += `<path d="M14 -18 H40 a4 4 0 0 1 4 4 V8 a4 4 0 0 1 -4 4 H26 L18 20 L19 12 H14 a4 4 0 0 1 -4 -4 V-14 a4 4 0 0 1 4 -4 Z" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
    return s + L(17, -8, 37, -8, ACC, 1.5) + L(17, 0, 31, 0, ACC, 1.5);
  },
};

export const tieneGlifo = (id?: string) => !!id && id in G;
export const glifo = (id?: string) => (id && G[id] ? G[id]() : '');
