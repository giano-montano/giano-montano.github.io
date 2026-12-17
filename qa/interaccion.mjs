// Prueba de interacción: teclado, hoja, Esc, atrás, #p-id, ideas, video. node qa/interaccion.mjs [base]
import { chromium } from 'playwright-core';
const base = process.argv[2] ?? 'http://localhost:4321';
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errores = [];
p.on('pageerror', (e) => errores.push(e.message));
let fallas = 0;
const ok = (cond, msg) => { if (!cond) fallas++; console.log(cond ? 'OK   ' : 'FALLA', msg); };
await p.goto(base + '/', { waitUntil: 'networkidle' });

// Tab: saltar, contacto, luego nodos del mapa
const focos = [];
for (let i = 0; i < 9; i++) {
  await p.keyboard.press('Tab');
  focos.push(await p.evaluate(() => { const a = document.activeElement; return a.dataset?.p ? 'nodo:' + a.dataset.p : (a.textContent || a.tagName).trim().slice(0, 20); }));
}
console.log('orden de foco:', focos.join(' | '));
ok(focos.some((f) => f.startsWith('nodo:')), 'el Tab llega a los nodos del mapa');
const estilo = await p.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a.querySelector('.hit') ?? a); return s.stroke + ' ' + s.strokeWidth; });
console.log('foco del nodo (stroke del área):', estilo);

// Enter abre la hoja y el foco pasa al título
const nodo = await p.evaluate(() => document.activeElement.dataset.p);
await p.keyboard.press('Enter');
await p.waitForTimeout(350);
ok(await p.evaluate(() => !document.getElementById('panel').hidden), 'Enter abre la hoja');
ok(await p.evaluate(() => document.activeElement.classList.contains('hoja-titulo')), 'el foco pasa al título de la hoja');
ok((await p.evaluate(() => location.hash)) === `#p-${nodo}`, 'la URL lleva #p-id');

// Siguiente dentro del capítulo
const pos1 = await p.textContent('.panel-pos');
await p.click((await p.$('[data-ir="1"]:not([disabled])')) ? '[data-ir="1"]' : '[data-ir="-1"]');
await p.waitForTimeout(250);
const pos2 = await p.textContent('.panel-pos');
ok(pos1 !== pos2, `siguiente cambia de proyecto (${pos1} → ${pos2})`);

// Esc cierra y devuelve el foco al nodo
await p.keyboard.press('Escape');
await p.waitForTimeout(400);
ok(await p.evaluate(() => document.getElementById('panel').hidden), 'Esc cierra la hoja');
ok((await p.evaluate(() => document.activeElement.dataset?.p)) === nodo, 'el foco vuelve al nodo de origen');
ok((await p.evaluate(() => location.hash)) === '', 'la URL queda sin #p-id');

// Atrás del navegador cierra la hoja
await p.click('.tarjeta[data-abrir="museo"]');
await p.waitForTimeout(300);
await p.goBack();
await p.waitForTimeout(400);
ok(await p.evaluate(() => document.getElementById('panel').hidden), 'atrás cierra la hoja');

// Enlace directo
await p.goto(base + '/#p-reading-companion', { waitUntil: 'networkidle' });
await p.waitForTimeout(300);
ok(await p.evaluate(() => !document.getElementById('panel').hidden && !!document.querySelector('#panel #p-reading-companion')), 'el enlace directo abre la hoja');

// Video: el iframe solo al hacer clic
ok((await p.$$('iframe')).length === 0, 'sin iframes antes del clic');
await p.click('#panel a[data-yt]');
await p.waitForTimeout(300);
ok((await p.$$('iframe[src*="youtube-nocookie"]')).length === 1, 'el clic carga el iframe de youtube-nocookie');
await p.keyboard.press('Escape');

// Ideas: una a la vez
await p.goto(base + '/', { waitUntil: 'networkidle' });
await p.evaluate(() => document.getElementById('ideas').scrollIntoView());
await p.waitForTimeout(400);
await p.click('.chip-idea[data-idea="rag"]');
await p.waitForTimeout(250);
ok(await p.evaluate(() => !!document.querySelector('.punto-idea[data-idea="rag"].on') && document.querySelectorAll('.arista[data-idea="rag"].on').length > 0), 'elegir RAG enciende su punto y sus aristas');
ok(await p.evaluate(() => [...document.querySelectorAll('#ideas .idea')].filter((s) => getComputedStyle(s).display !== 'none').length === 1), 'el carril muestra una idea a la vez');

// Hover solo resalta: el panel no cambia
await p.evaluate(() => scrollTo(0, 0));
await p.waitForTimeout(300);
await p.hover('.nodo[data-p="museo"]');
await p.waitForTimeout(200);
ok(await p.evaluate(() => document.getElementById('panel').hidden), 'el hover no abre la hoja');
ok(await p.evaluate(() => !document.getElementById('rotulo').hidden), 'el hover muestra el rótulo «Abrir»');

// Sin JS
const sj = await b.newPage({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
await sj.goto(base + '/', { waitUntil: 'networkidle' });
ok(await sj.evaluate(() => getComputedStyle(document.getElementById('fichas')).display !== 'none'), 'sin JS las fichas se ven');
ok(await sj.evaluate(() => document.querySelectorAll('#fichas .hoja').length > 10), 'sin JS están todas las hojas');

// Movimiento reducido
const rm = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await rm.goto(base + '/#p-infoknows', { waitUntil: 'networkidle' });
await rm.waitForTimeout(100);
await rm.keyboard.press('Escape');
await rm.waitForTimeout(50);
ok(await rm.evaluate(() => document.getElementById('panel').hidden), 'con movimiento reducido la hoja cierra al instante');

// Móvil: la hoja a pantalla completa
const m = await b.newPage({ viewport: { width: 390, height: 844 } });
await m.goto(base + '/', { waitUntil: 'networkidle' });
await m.click('.tarjeta[data-abrir="guevara"]');
await m.waitForTimeout(350);
const r = await m.evaluate(() => { const b = document.getElementById('panel').getBoundingClientRect(); return [b.width, b.height]; });
ok(r[0] === 390 && r[1] === 844, `en móvil la hoja ocupa la pantalla (${r.join('×')})`);

console.log('errores de página:', errores.length ? errores : 'ninguno', '| fallas:', fallas);
await b.close();
