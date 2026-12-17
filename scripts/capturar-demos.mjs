// Captura demos públicas para las hojas, a 2x. node scripts/capturar-demos.mjs <carpeta-salida>
import { chromium } from 'playwright-core';
const out = process.argv[2];
const sitios = {
  guevara: 'https://www.representacionesguevara.com/',
  hack: 'https://hack-with-dsc.vercel.app/',
  kallpa: 'https://kallpa-quest-builder.gianomontanoc.workers.dev',
  educa: 'https://ctrl-educa.vercel.app',
  narr: 'https://narrative-kg-demo.gianomontanoc.workers.dev',
};
const b = await chromium.launch({ channel: 'msedge' });
const page = await b.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 2 });
for (const [k, url] of Object.entries(sitios)) {
  try {
    const r = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${out}/${k}.png`, fullPage: false });
    console.log(k, r?.status());
  } catch (e) { console.log(k, 'ERROR', e.message.split('\n')[0]); }
}
await b.close();
