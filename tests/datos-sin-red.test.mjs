// Capa de datos sin internet (web/datos.js): copia guardada, plazo de la red y validación.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leer, tienda } from './_cargar.mjs';

const ctx = {};
new Function('globalThis', leer('web/datos.js'))(ctx);
const { crear } = ctx.PincartDatos;

const memoria = (inicial = {}) => {
  const m = new Map(Object.entries(inicial));
  return { m, leer: async k => m.get(k) || null, guardar: async (k, v) => { m.set(k, v); } };
};
const T = tienda('la-floresta');
const URL = 'tiendas/la-floresta.json';
const conVersion = v => ({ ...T, version: v });
const nunca = () => new Promise(() => {});
const falla = async () => { throw new Error('sin red'); };

test('sin copia: espera la red, guarda y responde', async () => {
  const a = memoria();
  const D = crear({ traer: async () => T, almacen: a, enLinea: () => true });
  const d = await D.tienda(URL, 'la-floresta');
  assert.equal(d.tienda.id, 'la-floresta');
  assert.ok(a.m.get(URL).fecha > 0);
  assert.equal(D.estado().sinRed, false);
});

test('con copia y sin red: usa la copia y avisa con su fecha', async () => {
  const fecha = Date.UTC(2026, 11, 10);
  const D = crear({ traer: falla, almacen: memoria({ [URL]: { datos: T, fecha } }), enLinea: () => true });
  const d = await D.tienda(URL, 'la-floresta');
  assert.equal(d.productos.length, T.productos.length);
  assert.deepEqual(D.estado(), { sinRed: true, fecha });
});

test('con copia y red lenta: no espera más del plazo', async () => {
  const D = crear({ traer: nunca, almacen: memoria({ [URL]: { datos: T, fecha: 1 } }), plazo: 50 });
  const t0 = Date.now();
  await D.tienda(URL, 'la-floresta');
  assert.ok(Date.now() - t0 < 500, 'tardó ' + (Date.now() - t0) + ' ms');
});

test('una versión nueva reemplaza la copia; una vieja no', async () => {
  const a = memoria({ [URL]: { datos: conVersion(5), fecha: 1 } });
  let d = await crear({ traer: async () => conVersion(4), almacen: a }).tienda(URL, 'la-floresta');
  assert.equal(d.version, 5);
  assert.equal(a.m.get(URL).fecha, 1);
  d = await crear({ traer: async () => conVersion(6), almacen: a }).tienda(URL, 'la-floresta');
  assert.equal(d.version, 6);
  assert.ok(a.m.get(URL).fecha > 1);
});

test('una descarga dañada nunca reemplaza datos buenos', async () => {
  const a = memoria({ [URL]: { datos: T, fecha: 1 } });
  const dañadas = [{ version: 9 }, { ...T, version: 9, productos: [] }, { ...T, version: 9, tienda: { ...T.tienda, id: 'otra' } }, null];
  for (const x of dañadas){
    const d = await crear({ traer: async () => x, almacen: a }).tienda(URL, 'la-floresta');
    assert.equal(d.version, T.version);
    assert.equal(a.m.get(URL).datos, T);
  }
});

test('la red que llega tarde actualiza la copia para la próxima vez', async () => {
  const a = memoria({ [URL]: { datos: T, fecha: 1 } });
  let soltar; const tarde = new Promise(ok => { soltar = ok; });
  const D = crear({ traer: () => tarde, almacen: a, plazo: 20 });
  const d = await D.tienda(URL, 'la-floresta');
  assert.equal(d.version, T.version);
  soltar(conVersion(T.version + 1));
  await new Promise(ok => setTimeout(ok, 20));
  assert.equal(a.m.get(URL).datos.version, T.version + 1);
});

test('sin red y sin copia: falla con un error claro', async () => {
  await assert.rejects(crear({ traer: falla, almacen: memoria() }).tienda(URL, 'la-floresta'));
});

test('el teléfono sin conexión cuenta aunque la copia responda', async () => {
  const D = crear({ traer: async () => T, almacen: memoria(), enLinea: () => false });
  await D.tienda(URL, 'la-floresta');
  assert.equal(D.estado().sinRed, true);
});
