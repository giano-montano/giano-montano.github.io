// QA sobre `npm run preview`: node qa/recorrido.mjs [base] [salida]
// Edge con playwright-core. Captura la home, la hoja, una idea, los casos, el 404 y el teléfono,
// y revisa errores de consola, respuestas 4xx/5xx, desborde horizontal y enlaces internos.
import { chromium, devices } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:4321';
const out = process.argv[3] ?? 'qa/salida';
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'msedge' });
const errores = [];
const vigilar = (p, nombre) => {
  p.on('pageerror', (e) => errores.push(`${nombre}: ${e.message}`));
  p.on('console', (m) => m.type() === 'error' && errores.push(`${nombre}: ${m.text()}`));
  p.on('response', (r) => r.status() >= 400 && errores.push(`${nombre}: ${r.status()} ${r.url()}`));
};
const shot = (p, n) => p.screenshot({ path: `${out}/${n}.png` });

const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
vigilar(p, 'home');
await p.goto(base + '/');
await p.waitForTimeout(3200);
await shot(p, '1440-home');
await p.keyboard.press('Tab');
if (!(await p.evaluate(() => document.activeElement?.classList.contains('saltar')))) errores.push('el primer Tab no va a «Saltar al contenido»');
await p.evaluate(() => { location.hash = '#p-infoknows'; });
await p.waitForTimeout(2500);
await shot(p, '1440-hoja');
await p.evaluate(() => { location.hash = '#i-agentes'; });
await p.waitForTimeout(1800);
await shot(p, '1440-idea');
await p.keyboard.press('Escape');
await p.waitForTimeout(700);
if (await p.evaluate(() => document.querySelector('.hoja')?.classList.contains('abierta'))) errores.push('Esc no cerró la hoja');
for (const id of ['trayectoria', 'sobre', 'contacto']) {
  for (let i = 0; i < 3; i++) { await p.evaluate((id) => document.getElementById(id)?.scrollIntoView(), id); await p.waitForTimeout(500); }
  await shot(p, `1440-${id}`);
}
const internos = await p.$$eval('a[href^="/"]', (as) => [...new Set(as.map((a) => a.getAttribute('href').split('#')[0]))]);

const c = await b.newPage({ viewport: { width: 1440, height: 900 } });
vigilar(c, 'casos');
const casos = await p.$$eval('a[href^="/proyectos/"]', (as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
for (const href of casos) {
  await c.goto(base + href);
  await c.waitForTimeout(900);
  await shot(c, `1440-caso-${href.split('/')[2]}`);
}
const e = await b.newPage({ viewport: { width: 1440, height: 900 } }); // el 404 es a propósito: sin vigilar
await e.goto(base + '/no-existe');
await e.waitForTimeout(800);
await shot(e, '1440-404');

const m = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
vigilar(m, 'teléfono');
for (const ruta of ['/', ...casos.slice(0, 1)]) {
  await m.goto(base + ruta);
  await m.waitForTimeout(1500);
  await shot(m, `tel-${ruta === '/' ? 'home' : ruta.split('/')[2]}`);
  const ancho = await m.evaluate(() => document.documentElement.scrollWidth);
  if (ancho > 390) errores.push(`teléfono ${ruta}: desborda a ${ancho}px`);
}
await m.goto(base + '/');
await m.waitForTimeout(1200);
await m.tap('.m-grande .m-t');
await m.waitForTimeout(1500);
await shot(m, 'tel-hoja');

for (const h of internos) {
  const r = await p.request.get(base + h);
  if (r.status() >= 400) errores.push(`enlace ${h}: ${r.status()}`);
}

await b.close();
console.log(`${casos.length} casos, ${internos.length} enlaces internos. Capturas en ${out}/`);
if (errores.length) { console.log('Errores:\n' + errores.map((e) => '  ' + e).join('\n')); process.exit(1); }
console.log('Sin errores.');
