// Motor de ruta sobre cada tienda real de la demostración.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tiendas, motor } from './_cargar.mjs';

for (const { id, datos: D } of tiendas()) {
  const T = D.tienda, M = motor(T, D.productos);
  const lista = D.listas.reduce((a, l) => l.productos.length > a.length ? l.productos : a, []);

  test(`${id}: todos los productos son alcanzables desde la entrada`, () => {
    for (const p of D.productos) {
      const r = M.plan([p.id], T.entrada);
      assert.ok(Number.isFinite(r.total) && r.total > 0, `${p.id} no tiene ruta`);
    }
  });

  test(`${id}: la ruta visita cada producto una sola vez`, () => {
    const r = M.plan(lista, T.entrada);
    const vis = r.seq.map(p => p.id);
    assert.equal(vis.length, lista.length);
    assert.deepEqual([...vis].sort(), [...lista].sort());
    for (const p of r.seq) assert.ok(['izquierdo', 'derecho'].includes(p.side));
  });

  test(`${id}: 2-opt nunca empeora al vecino más cercano y gana al orden de la lista`, () => {
    const r = M.plan(lista, T.entrada);
    assert.ok(r.total <= r.nn + 1e-6, `2-opt (${r.total}) peor que NN (${r.nn})`);
    assert.ok(r.total <= r.naive + 1e-6, 'la ruta es más larga que el orden de la lista');
  });

  test(`${id}: las paradas agrupan productos seguidos del mismo pasillo`, () => {
    const { steps } = M.toSteps(M.plan(lista, T.entrada));
    for (let i = 1; i < steps.length; i++) assert.notEqual(steps[i].key, steps[i - 1].key, 'dos paradas seguidas en el mismo pasillo');
    assert.equal(steps.reduce((a, s) => a + s.items.length, 0), lista.length);
  });

  test(`${id}: "No lo encontré": los productos de la cola van al final`, () => {
    const [salto, ...resto] = lista;
    const r = M.plan(resto, T.entrada, [salto]);
    assert.equal(r.seq[r.seq.length - 1].id, salto);
  });

  test(`${id}: una ruta con toda la tienda se calcula en menos de 2 s`, () => {
    const t0 = Date.now(), r = M.plan(D.productos.map(p => p.id), T.entrada);
    assert.ok(Number.isFinite(r.total));
    assert.ok(Date.now() - t0 < 2000, `tardó ${Date.now() - t0} ms`);
  });
}
