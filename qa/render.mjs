// Capturas de QA sobre `astro preview`. node qa/render.mjs [base] [salida]
// Basado en render.mjs de las maquetas: playwright-core con Edge.
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
const base = process.argv[2] ?? 'http://localhost:4321';
const out = process.argv[3] ?? 'qa/salida';
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'msedge' });
const errores = [];
async function pagina(w, h) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', (e) => errores.push(`${w}: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(`${w}: ${m.text()}`); });
  return p;
}
const listo = async (p) => { await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); };
const shot = (p, n, full = false) => p.screenshot({ path: `${out}/${n}.png`, fullPage: full });

for (const [w, h] of [[1440, 900], [1280, 800]]) {
  const p = await pagina(w, h);
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await listo(p);
  await shot(p, `${w}-0-portada`);
  for (const id of ['equipos', 'comunidad', 'solo', 'ideas', 'tambien', 'trayectoria', 'sobre-mi']) {
    await p.evaluate((id) => { const el = document.getElementById(id); window.scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.3); }, id);
    await p.waitForTimeout(450);
    await shot(p, `${w}-cap-${id}`);
  }
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(300);
  await p.hover('.nodo[data-p="museo"]');
  await p.waitForTimeout(350);
  await shot(p, `${w}-hover-museo`);
  await p.click('.nodo[data-p="infoknows"]');
  await p.waitForTimeout(450);
  await shot(p, `${w}-hoja-infoknows`);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p.waitForTimeout(300);
  await shot(p, `${w}-cierre`);
  await p.close();
}
{
  const p = await pagina(390, 844);
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await listo(p);
  await shot(p, '390-portada');
  await shot(p, '390-completa', true);
  await p.click('.tarjeta[data-abrir="museo"]');
  await p.waitForTimeout(450);
  await shot(p, '390-hoja-museo');
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log('scrollWidth 390:', sw);
  await p.close();
}
for (const ruta of ['/proyectos/infoknows/', '/404']) {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await pagina(w, h);
    await p.goto(base + ruta, { waitUntil: 'networkidle' }).catch(() => {});
    await listo(p);
    // recorrer la página para que carguen las imágenes diferidas
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } scrollTo(0, 0); });
    await p.waitForTimeout(600);
    await shot(p, `${w}-${ruta.replace(/\W+/g, '-')}`, true);
    await p.close();
  }
}
console.log('errores:', errores.length ? errores : 'ninguno');
await b.close();
