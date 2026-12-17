// Utilidades de prueba: carga data.json y extrae el motor de ruta de web/app.js sin navegador.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
export const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
export const leer = r => readFileSync(join(raiz, r), 'utf8');
export const datos = () => JSON.parse(leer('web/data.json'));
export const appJs = () => leer('web/app.js');
export function iconos(){
  const m = appJs().match(/const ICONS = (\{.*?\});\n/s);
  if (!m) throw new Error('No se encontró const ICONS en web/app.js');
  return JSON.parse(m[1]);
}
export function motor(T, productos){
  const P = Object.fromEntries(productos.map(p => [p.id, p]));
  const src = appJs();
  const a = src.indexOf('/* ---------- Grafo de pasillos'), b = src.indexOf('/* ---------- Dirección');
  if (a < 0 || b < 0) throw new Error('No se encontraron las secciones "Grafo de pasillos" y "Dirección" en web/app.js. Si las renombraste, actualiza tests/_cargar.mjs.');
  return new Function('T', 'P', src.slice(a, b) + '\nreturn { buildGraph, dijkstra, nearest, twoOpt, plan, toSteps, keyOf, len };')(T, P);
}
