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

// El "ahorro" que muestra la app es la ruta en el orden de la lista menos la ruta de Pincart.
// Se recalcula aparte, tramo por tramo, para que no dependa de cómo el motor arma su matriz.
for (const { id, datos: D } of tiendas()) {
  const T = D.tienda, M = motor(T, D.productos), P = Object.fromEntries(D.productos.map(p => [p.id, p]));
  for (const l of D.listas) test(`${id}: el orden de la lista "${l.nombre}" se mide bien y nunca gana a Pincart`, () => {
    const r = M.plan(l.productos, T.entrada);
    let desde = T.entrada, aparte = 0;
    for (const pid of l.productos) { aparte += M.plan([pid], desde).total - M.plan([], P[pid]).total; desde = { x: P[pid].x, y: P[pid].y }; }
    aparte += M.plan([], desde).total;
    assert.ok(Math.abs(aparte - r.naive) < 0.5, `orden de la lista: motor ${r.naive.toFixed(1)} m, recalculado ${aparte.toFixed(1)} m`);
    assert.ok(r.naive >= r.total - 0.01, 'el orden de la lista no puede ser más corto que la ruta óptima');
    assert.notEqual(Math.round(r.naive - r.total), Math.round(r.naive), 'el ahorro no puede ser igual al largo de la lista');
  });
}
