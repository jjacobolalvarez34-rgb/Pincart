// Genera los íconos y las pantallas de inicio desde los SVG de la marca (web/brand/svg).
// PWA (web/icono-*.png, icono.svg), Android (mipmap-*, splash en drawable-*) y favicon.
// Usa el Playwright de D:/dev-cache/playwright-runner para dibujar los SVG; no descarga nada.
// Uso: node scripts/iconos-marca.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire('D:/dev-cache/playwright-runner/')('playwright');
const svg = n => readFileSync(join(raiz, 'web/brand/svg', n), 'utf8');
const ALBAHACA = '#0F6B45';
const simboloBlanco = svg('simbolo-blanco.svg'), apilado = svg('pincart-apilado.svg');
const res = join(raiz, 'android/app/src/main/res');

const b = await chromium.launch();
const p = await b.newPage();
// Dibuja un SVG (o HTML) centrado en un lienzo de w x h y guarda el PNG
async function png(ruta, w, h, { fondo = 'transparent', contenido, escala = 1, redondo = false }) {
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(`<!doctype html><html><body style="margin:0;width:${w}px;height:${h}px;display:grid;place-items:center;background:${fondo};${redondo ? 'border-radius:50%;overflow:hidden;' : ''}">
    <div style="width:${Math.round(Math.min(w, h) * escala)}px;display:grid;place-items:center">${contenido.replace('<svg ', '<svg style="width:100%;height:auto;display:block" ')}</div></body></html>`);
  await p.screenshot({ path: ruta, omitBackground: fondo === 'transparent', clip: { x: 0, y: 0, width: w, height: h } });
}

// PWA: el ícono de la app es el cuadrado albahaca con el símbolo blanco
copyFileSync(join(raiz, 'web/brand/svg/icono-app.svg'), join(raiz, 'web/icono.svg'));
copyFileSync(join(raiz, 'web/brand/png/icono-app-192.png'), join(raiz, 'web/icono-192.png'));
copyFileSync(join(raiz, 'web/brand/png/icono-app-512.png'), join(raiz, 'web/icono-512.png'));
// Enmascarable: el símbolo dentro de la zona segura (círculo del 80 %)
await png(join(raiz, 'web/icono-maskable-512.png'), 512, 512, { fondo: ALBAHACA, contenido: simboloBlanco, escala: .56 });
await png(join(raiz, 'web/icono-apple-180.png'), 180, 180, { fondo: ALBAHACA, contenido: simboloBlanco, escala: .64 });

// Android: ícono adaptable (fondo albahaca en ic_launcher_background y símbolo blanco al frente)
for (const [d, n] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
  await png(join(res, `mipmap-${d}/ic_launcher.png`), n, n, { fondo: ALBAHACA, contenido: simboloBlanco, escala: .64 });
  await png(join(res, `mipmap-${d}/ic_launcher_round.png`), n, n, { fondo: ALBAHACA, contenido: simboloBlanco, escala: .6, redondo: true });
  const f = n * 2.25;   // 108 dp sobre 48 dp
  await png(join(res, `mipmap-${d}/ic_launcher_foreground.png`), f, f, { contenido: simboloBlanco, escala: .4 });
}
writeFileSync(join(res, 'values/ic_launcher_background.xml'), `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${ALBAHACA}</color>\n</resources>\n`);

// Pantalla de inicio de Android: blanco con el logo apilado en el centro
const splash = [['drawable', 480, 320], ['drawable-land-mdpi', 480, 320], ['drawable-land-hdpi', 800, 480], ['drawable-land-xhdpi', 1280, 720], ['drawable-land-xxhdpi', 1600, 960], ['drawable-land-xxxhdpi', 1920, 1280],
  ['drawable-port-mdpi', 320, 480], ['drawable-port-hdpi', 480, 800], ['drawable-port-xhdpi', 720, 1280], ['drawable-port-xxhdpi', 960, 1600], ['drawable-port-xxxhdpi', 1280, 1920]];
for (const [d, w, h] of splash) await png(join(res, `${d}/splash.png`), w, h, { fondo: '#FFFFFF', contenido: apilado, escala: .42 });

await b.close();
console.log('Íconos y pantallas de inicio generados desde web/brand/svg.');
