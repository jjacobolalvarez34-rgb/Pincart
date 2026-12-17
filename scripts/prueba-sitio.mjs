// Prueba del sitio armado (dist/sitio): la landing en celular y escritorio, y la app sin internet.
// Uso: node scripts/sitio.mjs && (servir dist/sitio en el puerto 5174) && node scripts/prueba-sitio.mjs [url]
// Capturas y reporte en logs/sitio/.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.FM_PLAYWRIGHT || 'D:/dev-cache/playwright-runner/')('playwright');
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const URL_ = process.argv[2] || 'http://localhost:5174/';
const out = fileURLToPath(new URL('../logs/sitio/', import.meta.url));
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const reporte = {}; let fallas = 0;
const falla = (m) => { fallas++; console.log('FALLA', m); };

for (const eq of [{ n: 'celular', vp: { width: 390, height: 844 }, m: true }, { n: 'escritorio', vp: { width: 1440, height: 900 }, m: false }]) {
  const ctx = await browser.newContext({ viewport: eq.vp, deviceScaleFactor: 2, isMobile: eq.m, hasTouch: eq.m });
  const page = await ctx.newPage(), r = reporte['landing-' + eq.n] = { errores: [], externas: [] };
  page.on('pageerror', e => r.errores.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') r.errores.push(m.text()); });
  page.on('request', q => { if (!q.url().startsWith(URL_.replace(/\/$/, ''))) r.externas.push(q.url()); });
  const t0 = Date.now();
  await page.goto(URL_, { waitUntil: 'load' });
  r.cargaMs = Date.now() - t0;
  await page.waitForSelector('#escena.lista canvas', { timeout: 60000 }).catch(() => falla(`${eq.n}: la escena 3D no cargó`));
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}landing-${eq.n}-1.png` });
  r.ahorro = await page.locator('#ahorro').innerText();
  await page.waitForTimeout(6000);
  await page.screenshot({ path: `${out}landing-${eq.n}-2-recorrido.png` });
  await page.locator('#seg button').nth(1).click(); await page.waitForTimeout(3000);
  await page.screenshot({ path: `${out}landing-${eq.n}-3-otra-tienda.png` });
  await page.screenshot({ path: `${out}landing-${eq.n}-4-completa.png`, fullPage: true });
  if (r.errores.length) falla(`${eq.n}: errores ${r.errores.slice(0, 3)}`);
  if (r.externas.length) falla(`${eq.n}: recursos externos ${r.externas.slice(0, 3)}`);
  await ctx.close();
}

// Sin internet: primera visita con red (el trabajador de servicio guarda todo), luego sin red y recargar
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(), r = reporte.sinInternet = { errores: [] };
  page.on('pageerror', e => r.errores.push(String(e)));
  await page.goto(URL_ + 'app/?sw=1', { waitUntil: 'load' });
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller || false, null, { timeout: 30000 }).catch(() => {});
  await page.reload({ waitUntil: 'load' });
  r.controlada = await page.evaluate(() => !!navigator.serviceWorker.controller);
  await ctx.setOffline(true);
  await page.reload({ waitUntil: 'load' }).catch(e => r.errores.push('recarga: ' + e.message));
  r.abre = await page.waitForSelector('#go', { state: 'visible', timeout: 15000 }).then(() => true).catch(() => false);
  if (r.abre) {
    r.avisoBienvenida = await page.textContent('#wModo');
    await page.screenshot({ path: `${out}app-sin-internet-bienvenida.png` });
    await page.tap('#go');
    r.aviso = await page.isVisible('#sinRed') && await page.textContent('#sinRed');
    await page.screenshot({ path: `${out}app-sin-internet-lista.png` }); await page.tap('#saved [data-list]'); await page.tap('#build');
    r.ruta = await page.waitForSelector('#route.on', { timeout: 15000 }).then(() => true).catch(() => false);
    r.tresD = await page.waitForSelector('#g3d canvas', { timeout: 30000 }).then(() => true).catch(() => false);
    await page.waitForTimeout(2000);
    await page.screenshot({ path: `${out}app-sin-internet.png` });
  }
  if (!r.controlada) falla('sin internet: el trabajador de servicio no tomó control');
  if (r.abre && !/^Sin conexión/.test(r.aviso || '')) falla('sin internet: no aparece el aviso discreto');
  if (!r.abre || !r.ruta || !r.tresD) falla(`sin internet: abre ${r.abre}, ruta ${r.ruta}, 3D ${r.tresD}`);
  await ctx.close();
}
await browser.close();
writeFileSync(`${out}reporte.json`, JSON.stringify(reporte, null, 2));
console.log(JSON.stringify(reporte, null, 1));
console.log(fallas ? `${fallas} fallas` : 'Sitio OK');
process.exit(fallas ? 1 : 0);
