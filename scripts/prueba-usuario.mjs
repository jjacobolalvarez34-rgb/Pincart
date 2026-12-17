// Prueba de usuario automatizada de Pincart: recorre el flujo como una persona y mide lo que importa en celular.
// Uso: pwsh -File scripts/prueba-usuario.ps1 [-Nombre antes]   (levanta la web, corre esto y la apaga)
// Simula un Android de gama media (360 px, CPU 4x más lenta, 4G regular) y un iPhone (390 px).
// Capturas y reporte en logs/diseno. Playwright vive en D:\dev-cache\playwright-runner (fuera del repo).
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.FM_PLAYWRIGHT || 'D:/dev-cache/playwright-runner/')('playwright');
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const pref = process.argv[2] || 'antes';
const URL_ = process.argv[3] || 'http://localhost:5173/';
const out = fileURLToPath(new URL('../logs/diseno/', import.meta.url));
mkdirSync(out, { recursive: true });

const equipos = [
  { nombre: 'android-360', viewport: { width: 360, height: 800 }, dpr: 2, cpu: 4, ua: 'Mozilla/5.0 (Linux; Android 13; SM-A145M) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36' },
  { nombre: 'iphone-390', viewport: { width: 390, height: 844 }, dpr: 3, cpu: 1, ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' },
];
// HORIZONTAL=1: el mismo recorrido con los teléfonos acostados.
if (process.env.HORIZONTAL === '1') for (const e of equipos){ e.nombre = e.nombre.replace(/-\d+$/, '-horizontal'); e.viewport = { width: e.viewport.height, height: e.viewport.width }; }

// Mide en la pantalla actual: botones de menos de 44 px y textos de menos de 12 px (visibles).
const medir = () => {
  const vis = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const id = el => (el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '')) + ' "' + (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 28) + '"';
  const chicos = [...document.querySelectorAll('button, a, input, [role=tab], [data-add], [data-chk]')].filter(vis)
    .map(el => ({ el, r: el.getBoundingClientRect() })).filter(x => x.r.width < 44 || x.r.height < 44)
    .map(x => `${id(x.el)} ${Math.round(x.r.width)}×${Math.round(x.r.height)}`);
  const letra = new Map();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) { const n = tw.currentNode; if (!n.textContent.trim()) continue; const el = n.parentElement; if (!vis(el)) continue; const m = el.closest('svg') && el.getScreenCTM ? el.getScreenCTM() : null; const fs = Math.round(parseFloat(getComputedStyle(el).fontSize) * (m ? Math.hypot(m.a, m.b) : 1) * 10) / 10; /* en el SVG: tamaño de letra por la escala real en pantalla */ if (fs < 12) letra.set(`${id(el)} ${fs}px`, 1); }
  return { botonesChicos: [...new Set(chicos)], letraChica: [...letra.keys()] };
};

const reporte = {};
const browser = await chromium.launch();
const listaTiendas = await (await fetch(new URL('tiendas/index.json', URL_))).json().then(x => x.tiendas.map(t => t.id)).catch(() => ['']);
for (const tiendaId of listaTiendas) for (const eq0 of equipos) {
  const eq = { ...eq0, nombre: (tiendaId ? tiendaId + '-' : '') + eq0.nombre };
  const ctx = await browser.newContext({ viewport: eq.viewport, deviceScaleFactor: eq.dpr, isMobile: true, hasTouch: true, userAgent: eq.ua, locale: 'es-CO' });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  if (eq.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: eq.cpu });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8 * 4, uploadThroughput: 750e3 / 8 });
  const r = reporte[eq.nombre] = { pantallas: {}, errores: [], externas: [], bytes: 0, toques: 0 };
  page.on('console', m => { if (m.type() === 'error') r.errores.push(m.text()); });
  page.on('pageerror', e => r.errores.push(String(e)));
  page.on('request', q => { if (!q.url().startsWith('http://localhost')) r.externas.push(q.url()); });
  page.on('response', async s => { try { const b = await s.body(); r.bytes += b.length; } catch {} });

  const t0 = Date.now();
  await page.goto(URL_ + (tiendaId ? '?tienda=' + tiendaId : ''), { waitUntil: 'load' });
  await page.waitForSelector('#go', { state: 'visible' });
  r.cargaMs = Date.now() - t0;
  r.metricas = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0], p = performance.getEntriesByType('paint'); return { domListo: Math.round(n.domContentLoadedEventEnd), primerPintado: Math.round((p.find(x => x.name === 'first-contentful-paint') || {}).startTime || 0) }; });

  const toma = async (nombre) => {
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${out}/${pref}-${eq.nombre}-${nombre}.png` });
    r.pantallas[nombre] = await page.evaluate(medir);
  };
  const toca = async (sel) => { await page.locator(sel).first().tap(); r.toques++; };

  await toma('1-bienvenida');
  // Cuenta opcional: se abre, se prueba un correo mal escrito y uno bien escrito, y se vuelve (no cuenta en los toques del flujo)
  const t0q = r.toques;
  await toca('#bCuenta'); await toma('1b-cuenta');
  await page.locator('#cCorreo').fill('maria@correo'); await toca('#cFormCorreo .btn'); await toma('1c-cuenta-correo-malo');
  await page.locator('#cCorreo').fill('maria@correo.com'); await toca('#cFormCorreo .btn'); await toma('1d-cuenta-aviso');
  await toca('#cVolver'); r.toques = t0q;
  await toca('#go'); await toma('2-buscar');
  await page.locator('#q').fill('arroz'); r.toques++; await toma('3-resultados');
  await toca('#cat [data-add]'); await toma('4-agregado');
  await page.locator('#q').fill(''); await page.locator('#q').dispatchEvent('input');
  await toca('#saved [data-list]'); await toma('5-mi-lista');
  await toca('#tMap'); await toma('6-mapa');
  await toca('#build');
  // La guía arranca en 3D si hay WebGL: se espera el lienzo (o el aviso de que no se pudo)
  await page.waitForFunction(() => document.querySelector('#route.v3 #g3d canvas') || !document.querySelector('#route').classList.contains('v3') && /disponible/.test(document.querySelector('#say').textContent), null, { timeout: 30000 }).catch(() => {});
  r.tresD = await page.evaluate(() => ({ canvas: !!document.querySelector('#g3d canvas'), en3d: document.querySelector('#route').classList.contains('v3'), aviso: document.querySelector('#say').textContent }));
  await page.waitForTimeout(1500); await toma('7-ruta-resumen-3d');
  await toca('#card .btn');
  // La cámara tiene que bajar detrás de la persona (recorrido por el camino): se mide la altura mínima en 3 s
  r.recorridoCamara = await page.evaluate(async () => {
    let min = 1e9, vio = false; const g = document.querySelector('#g3d').__guia;
    for (let i = 0; i < 15 && g; i++) { const e = g.estado(); vio = vio || e.tour; min = Math.min(min, e.cam[1]); await new Promise(r => setTimeout(r, 200)); }
    return { hubo: vio, alturaMinima: +min.toFixed(1) };
  });
  await toma('8a-recorrido-3d'); await page.waitForTimeout(6500); await toma('8b-parada-1-3d');
  await toca('#got'); await page.waitForTimeout(8000); await toma('9-parada-2-3d');
  await toca('#b3d'); await toma('10-parada-2-plano');
  await toca('#b3d'); await page.waitForTimeout(800); await toma('11-de-vuelta-3d');
  r.tresDTrasCerrar = await page.evaluate(() => ({ canvas: !!document.querySelector('#g3d canvas'), en3d: document.querySelector('#route').classList.contains('v3') }));
  await ctx.close();
}
await browser.close();
writeFileSync(`${out}/${pref}-reporte.json`, JSON.stringify(reporte, null, 2));
for (const [eq, r] of Object.entries(reporte)) {
  console.log(`\n== ${eq}: carga ${r.cargaMs} ms (primer pintado ${r.metricas.primerPintado} ms) · ${(r.bytes / 1024).toFixed(0)} KB · ${r.toques} toques · errores ${r.errores.length} · externas ${r.externas.length}`);
  if (r.errores.length) console.log('  errores:', r.errores.slice(0, 5));
  if (r.externas.length) console.log('  externas:', [...new Set(r.externas)].slice(0, 5));
  console.log('  3D:', JSON.stringify(r.tresD), '· tras alternar:', JSON.stringify(r.tresDTrasCerrar), '· recorrido de cámara:', JSON.stringify(r.recorridoCamara));
  for (const [p, m] of Object.entries(r.pantallas)) console.log(`  ${p}: botones<44 ${m.botonesChicos.length} · letra<12 ${m.letraChica.length}`);
}
