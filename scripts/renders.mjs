// Renders de la guía 3D en calidad de presentación (iPhone 390 px a 3x), cuadro por cuadro con reloj controlado:
// así se ve el recorrido de cámara como en un celular real aunque este PC dibuje el WebGL por software.
// Uso: node scripts/renders.mjs [http://localhost:5173/] [id-tienda]   (RENDER_DPR=2 para ir más rápido)   (la web tiene que estar servida)
// Salida: logs/renders/<tienda>-NN-<momento>.png
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.FM_PLAYWRIGHT || 'D:/dev-cache/playwright-runner/')('playwright');
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const URL_ = process.argv[2] || 'http://localhost:5173/';
const out = fileURLToPath(new URL('../logs/renders/', import.meta.url));
mkdirSync(out, { recursive: true });
const solo = process.argv[3];
const tiendas = solo ? [solo] : (await (await fetch(new URL('tiendas/index.json', URL_))).json()).tiendas.map(t => t.id);
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization'] });

for (const id of tiendas) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +(process.env.RENDER_DPR || 3), isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.clock.install();
  page.on('pageerror', e => console.log(id, 'error:', String(e)));
  await page.goto(URL_ + '?tienda=' + id, { waitUntil: 'load' });
  await page.waitForSelector('#go', { state: 'visible' });
  let n = 0;
  const foto = async nombre => { await page.screenshot({ path: `${out}${id}-${String(++n).padStart(2, '0')}-${nombre}.png` }); console.log(id, n, nombre); };
  const avanza = ms => page.clock.runFor(ms);

  await page.tap('#go'); await avanza(400);
  await page.tap('#saved [data-list]'); await avanza(400);
  await page.tap('#build');
  await page.waitForFunction(() => document.querySelector('#g3d canvas'), null, { timeout: 60000 });
  await avanza(3500); await foto('resumen');
  await page.tap('#card .btn');
  for (const [ms, nombre] of [[900, 'recorrido-a'], [900, 'recorrido-b'], [900, 'recorrido-c'], [900, 'recorrido-d'], [3500, 'parada-1']]) { await avanza(ms); await foto(nombre); }
  await page.tap('#got');
  for (const [ms, nombre] of [[1400, 'recorrido-2a'], [1400, 'recorrido-2b'], [4000, 'parada-2']]) { await avanza(ms); await foto(nombre); }
  await page.tap('#zoom'); await avanza(2500); await foto('toda-la-tienda');
  await page.tap('#b3d'); await avanza(1200); await foto('plano');
  await ctx.close();
}
await browser.close();
