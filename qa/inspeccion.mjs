import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
console.log(await p.evaluate(() => { const c = document.querySelector('.cierre'); const s = getComputedStyle(c); return [s.paddingTop, c.getBoundingClientRect().top + scrollY, document.querySelector('.cierre-t').getBoundingClientRect().top + scrollY, document.documentElement.scrollHeight]; }));
await b.close();
