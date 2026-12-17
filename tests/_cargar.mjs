// Utilidades de prueba: cargan las tiendas (web/tiendas) y el motor de ruta (web/motor-ruta.js) sin navegador.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
export const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
export const leer = r => readFileSync(join(raiz, r), 'utf8');
export const indice = () => JSON.parse(leer('web/tiendas/index.json')).tiendas;
export const tienda = id => JSON.parse(leer(`web/tiendas/${id}.json`));
export const tiendas = () => indice().map(t => ({ ...t, datos: JSON.parse(leer('web/' + t.archivo)) }));
export const appJs = () => leer('web/app.js');
export function iconos(){
  const m = leer('web/iconos.js').match(/const ICONS = (\{.*?\});\n/s);
  if (!m) throw new Error('No se encontró const ICONS en web/iconos.js');
  return JSON.parse(m[1]);
}
export function tipos(){
  const m = leer('web/colores.js').match(/const DEPT = \{([\s\S]*?)\n  \};/);
  if (!m) throw new Error('No se encontró const DEPT en web/colores.js');
  return new Set([...m[1].matchAll(/(\w+): \[/g)].map(x => x[1]));
}
export function motor(T, productos){
  const P = Object.fromEntries(productos.map(p => [p.id, p]));
  const ctx = {};
  new Function('globalThis', leer('web/motor-ruta.js'))(ctx);
  if (typeof ctx.PincartMotor !== 'function') throw new Error('web/motor-ruta.js no define PincartMotor');
  return ctx.PincartMotor(T, P);
}
// Distancia de un punto a un segmento [a, b]
export const aSegmento = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
};
