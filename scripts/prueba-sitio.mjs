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

for (const eq of [{ n: 'celular', vp: { width: 390, height: 844 }, m: true }, { n: 'escritorio', vp: { width: 1440, height: 900 }, m: false, dsf: 1 }]) {
  const ctx = await browser.newContext({ viewport: eq.vp, deviceScaleFactor: eq.dsf || 2, isMobile: eq.m, hasTouch: eq.m });
  const page = await ctx.newPage(), r = reporte['landing-' + eq.n] = { errores: [], externas: [] };
  page.on('pageerror', e => r.errores.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') r.errores.push(m.text()); });
  page.on('request', q => { if (!q.url().startsWith(URL_.replace(/\/$/, ''))) r.externas.push(q.url()); });
  const t0 = Date.now();
  await page.goto(URL_, { waitUntil: 'load' });
  r.cargaMs = Date.now() - t0;
  // Entrada: en celular el plano liviano (2D); en computador el 3D de noche cruzando la puerta
  const sel = eq.m ? '#escena.lista #plano2d svg' : '#escena.lista canvas';
  await page.waitForSelector(sel, { timeout: 60000 }).catch(() => falla(`${eq.n}: la entrada (${sel}) no cargó`));
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}landing-${eq.n}-1.png` });
  r.nota = await page.waitForSelector('#nota.on', { timeout: 40000 }).then(h => h.innerText()).catch(() => null);
  if (!r.nota) falla(`${eq.n}: la ruta de la entrada no terminó (sin nota)`);
  await page.screenshot({ path: `${out}landing-${eq.n}-2-ruta.png` });
  if (eq.m) {
    // Paradas del plano: ningún par de números se tapa
    r.choques = await page.evaluate(() => { const c = [...document.querySelectorAll('#plano2d circle')].map(x => [+x.getAttribute('cx'), +x.getAttribute('cy'), +x.getAttribute('r')]); let n = 0;
      for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) if (Math.hypot(c[i][0] - c[j][0], c[i][1] - c[j][1]) < c[i][2] + c[j][2]) n++; return { paradas: c.length, choques: n }; });
    if (!r.choques.paradas || r.choques.choques) falla(`celular: paradas del plano ${JSON.stringify(r.choques)}`);
  }
  // clic directo: con gráficos por software (unos 330 ms por cuadro) la espera de estabilidad de Playwright se agota
  await page.$eval('#seg button:nth-child(2)', b => b.click());
  r.nota2 = await page.waitForFunction(n => { const x = document.querySelector('#nota.on'); return x && x.innerText !== n && x.innerText; }, r.nota, { timeout: 40000 }).then(h => h.jsonValue()).catch(() => null);
  if (!r.nota2) falla(`${eq.n}: el cambio de tienda no mostró su ruta`);
  await page.screenshot({ path: `${out}landing-${eq.n}-3-otra-tienda.png` });
  // Pasillo 3 (parada real) y Pasillo 4 (cifras del panel)
  r.parada = await page.locator('#cel').innerText();
  if (!/Parada \d+ de \d+/.test(r.parada)) falla(`${eq.n}: la parada de ejemplo no se armó`);
  await page.locator('#panel').scrollIntoViewIfNeeded();
  r.cifras = await page.waitForFunction(() => document.querySelectorAll('#resumen .fila').length, null, { timeout: 15000 }).then(h => h.jsonValue()).catch(() => 0);
  if (r.cifras < 3) falla(`${eq.n}: el resumen tiene ${r.cifras} cifras`);
  await page.evaluate(() => document.querySelectorAll('.rev').forEach(x => x.classList.add('ve'))); await page.waitForTimeout(900);
  r.desborde = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (r.desborde > 0) falla(`${eq.n}: desborde horizontal de ${r.desborde}px`);
  await page.screenshot({ path: `${out}landing-${eq.n}-4-completa.png`, fullPage: true });
  if (r.errores.length) falla(`${eq.n}: errores ${r.errores.slice(0, 3)}`);
  if (r.externas.length) falla(`${eq.n}: recursos externos ${r.externas.slice(0, 3)}`);
  await ctx.close();
}

// Panel de tienda: carga, cambia de rango y exporta un CSV
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, acceptDownloads: true });
  const page = await ctx.newPage(), r = reporte.panel = { errores: [], externas: [] };
  page.on('pageerror', e => r.errores.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') r.errores.push(m.text()); });
  page.on('request', q => { if (!q.url().startsWith(URL_.replace(/\/$/, ''))) r.externas.push(q.url()); });
  await page.goto(URL_ + 'panel/', { waitUntil: 'networkidle' });
  r.resumen = await page.locator('.res li').count();
  await page.locator('#sRango button[data-n="30"]').click(); await page.waitForTimeout(600);
  r.titulo30 = await page.locator('.intro h1').innerText();
  const [d] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }).catch(() => null), page.locator('#sin [data-csv]').click()]);
  r.csv = d ? d.suggestedFilename() : null;
  await page.screenshot({ path: `${out}panel-celular.png` });
  if (r.resumen < 5) falla('panel: el resumen tiene menos de 5 frases');
  if (!/^Del /.test(r.titulo30)) falla('panel: no cambió al rango de 30 días');
  if (!r.csv || !r.csv.endsWith('.csv')) falla('panel: no descargó el CSV');
  if (r.errores.length) falla(`panel: errores ${r.errores.slice(0, 3)}`);
  if (r.externas.length) falla(`panel: recursos externos ${r.externas.slice(0, 3)}`);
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
