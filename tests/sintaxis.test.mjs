import test from 'node:test';
import assert from 'node:assert/strict';
import { appJs, leer } from './_cargar.mjs';

test('web/app.js se puede leer sin errores de sintaxis', () => {
  assert.doesNotThrow(() => new Function(appJs()));
});

test('index.html carga app.js y tiene título y viewport', () => {
  const h = leer('web/index.html');
  assert.match(h, /<script src="motor-ruta\.js"><\/script>/);
  assert.match(h, /<script src="app\.js"><\/script>/);
  assert.match(h, /<title>[^<]+<\/title>/);
  assert.match(h, /name="viewport"/);
});

test('cada #id que usa app.js existe en index.html o lo crea el propio app.js', () => {
  const h = leer('web/index.html');
  const ids = [...new Set([...appJs().matchAll(/\$\('#([A-Za-z][\w-]*)'\)/g)].map(m => m[1]))];
  const js = appJs(), faltan = ids.filter(id => !h.includes(`id="${id}"`) && !js.includes(`id="${id}"`));
  assert.deepEqual(faltan, [], 'ids usados en app.js que no existen en index.html: ' + faltan.join(', '));
});
