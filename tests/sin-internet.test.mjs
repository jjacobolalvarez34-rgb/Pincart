// La app tiene que funcionar sin internet: nada de la web se carga desde otro servidor,
// y el three.js empaquetado trae todas las clases que usa la vista 3D.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const web = f => new URL(`../web/${f}`, import.meta.url);
const leer = f => readFileSync(web(f), 'utf8');

test('index.html y app.js no cargan nada de internet (fuentes, scripts, estilos)', () => {
  for (const f of ['index.html', 'app.js', 'motor-ruta.js', 'tienda-3d.js']) {
    const sinComentarios = leer(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    const externas = [...sinComentarios.matchAll(/(?:src|href)\s*=\s*["'`](https?:)?\/\/[^"'`]+|url\(\s*["']?(https?:)?\/\/[^)]+\)|\.src\s*=\s*["'`]https?:\/\/[^"'`]+/g)].map(m => m[0]);
    assert.deepEqual(externas, [], `${f} carga recursos de internet`);
  }
});

test('la landing (sitio/index.html) tampoco carga nada de internet', () => {
  const html = readFileSync(new URL('../sitio/index.html', import.meta.url), 'utf8').replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<a\s[^>]*>/g, '');   // un vínculo que la persona toca (WhatsApp) no se descarga: no cuenta
  const externas = [...html.matchAll(/(?:src|href)\s*=\s*["'](https?:)?\/\/[^"']+|url\(\s*["']?(https?:)?\/\/[^)]+\)/g)].map(m => m[0]);
  assert.deepEqual(externas, [], 'la landing carga recursos de internet');
});

test('la app trae manifiesto, íconos y trabajador de servicio', () => {
  for (const f of ['manifest.webmanifest', 'sw.js', 'icono.svg', 'icono-192.png', 'icono-512.png'])
    assert.ok(existsSync(web(f)), `falta web/${f}`);
  const m = JSON.parse(leer('manifest.webmanifest'));
  for (const i of m.icons) assert.ok(existsSync(web(i.src)), `el manifiesto pide ${i.src} y no existe`);
});

test('las fuentes de la marca y three.js están dentro del proyecto, con su licencia', () => {
  const css = leer('brand/marca.css');
  for (const u of css.matchAll(/url\("([^"]+)"\)/g)) assert.ok(existsSync(web('brand/' + u[1])), 'marca.css pide brand/' + u[1] + ' y no existe');
  for (const f of ['brand/fonts/OFL-figtree.txt', 'brand/fonts/OFL-bricolage-grotesque.txt', 'vendor/three-pincart.min.js', 'vendor/three-LICENSE.txt'])
    assert.ok(existsSync(web(f)), `falta web/${f}`);
});

test('vendor/three-pincart.min.js trae todas las clases que usan app.js y tienda-3d.js', () => {
  const ctx = { self: {}, window: {} };
  vm.createContext(ctx);
  vm.runInContext(leer('vendor/three-pincart.min.js') + ';this.T = THREE;', ctx);
  const fuente = ['app.js', 'tienda-3d.js'].map(leer).join('\n');
  const usadas = [...new Set([...fuente.matchAll(/\bTH\.([A-Z]\w+)/g)].map(m => m[1]))];
  assert.ok(usadas.length > 5, 'no se encontraron usos de TH.');
  const faltan = usadas.filter(k => ctx.T[k] === undefined);
  assert.deepEqual(faltan, [], 'agregue estas clases a la entrada del paquete (ver docs/REFERENCIAS.md)');
});
