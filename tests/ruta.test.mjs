import test from 'node:test';
import assert from 'node:assert/strict';
import { datos, motor } from './_cargar.mjs';

const D = datos(), T = D.tienda, M = motor(T, D.productos);
const semana = D.listas.find(l => l.id === 'semana').productos;

test('todos los productos son alcanzables desde la entrada', () => {
  for (const p of D.productos){
    const r = M.plan([p.id], T.entrada);
    assert.ok(Number.isFinite(r.total) && r.total > 0, `${p.id} no tiene ruta`);
  }
});

test('la ruta visita cada producto una sola vez', () => {
  const r = M.plan(semana, T.entrada);
  const vis = r.seq.map(p => p.id);
  assert.equal(vis.length, semana.length);
  assert.deepEqual([...vis].sort(), [...semana].sort());
  for (const p of r.seq) assert.ok(['izquierdo', 'derecho'].includes(p.side));
});

test('2-opt nunca empeora al vecino más cercano y gana al orden de la lista', () => {
  const r = M.plan(semana, T.entrada);
  assert.ok(r.total <= r.nn + 1e-6, `2-opt (${r.total}) peor que NN (${r.nn})`);
  assert.ok(r.total <= r.naive + 1e-6, 'la ruta es más larga que el orden de la lista');
});

test('las paradas agrupan productos seguidos del mismo pasillo', () => {
  const { steps } = M.toSteps(M.plan(semana, T.entrada));
  for (let i = 1; i < steps.length; i++) assert.notEqual(steps[i].key, steps[i - 1].key, 'dos paradas seguidas en el mismo pasillo');
  assert.equal(steps.reduce((a, s) => a + s.items.length, 0), semana.length);
});

test('"No lo encontré": los productos de la cola van al final', () => {
  const [salto, ...resto] = semana;
  const r = M.plan(resto, T.entrada, [salto]);
  assert.equal(r.seq[r.seq.length - 1].id, salto);
});
