import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto(process.argv[2] ?? 'http://localhost:4321/', { waitUntil: 'networkidle' });
const r = await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > 392 && getComputedStyle(e).display !== 'none').slice(0, 8).map((e) => `${e.tagName}.${e.getAttribute('class') ?? ''} → ${Math.round(e.getBoundingClientRect().right)}`));
console.log(r.join('\n'));
await b.close();
