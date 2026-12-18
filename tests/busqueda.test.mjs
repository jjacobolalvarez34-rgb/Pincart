// Búsqueda de la app (web/busqueda.js): tildes, mayúsculas, plurales y sinónimos.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../web/busqueda.js';
import { tiendas } from './_cargar.mjs';

const B = globalThis.PincartBusqueda;
const buscar = (D, t) => D.productos.filter(p => B.coincide(p, t, p.seccion ? D.tienda.secciones.find(s => s.id === p.seccion).nombre : '')).map(p => p.nombre);

for (const { id, datos: D } of tiendas()) {
  const tiene = n => D.productos.some(p => p.nombre === n);
  test(`${id}: "sin lactosa" encuentra la leche deslactosada`, { skip: !tiene('Leche deslactosada 1 L') }, () => {
    assert.ok(buscar(D, 'sin lactosa').includes('Leche deslactosada 1 L'));
    assert.ok(buscar(D, 'Leche SIN LACTOSA').includes('Leche deslactosada 1 L'));
  });
  test(`${id}: ignora tildes y mayúsculas, y acepta plurales`, () => {
    assert.ok(buscar(D, 'CAFE').some(n => n.startsWith('Café')));
    assert.ok(buscar(D, 'frijol').some(n => n.startsWith('Fríjol')) || !tiene('Fríjol cargamanto 500 g'));
    assert.ok(buscar(D, 'huevos').some(n => n.startsWith('Huevos')));
    assert.ok(buscar(D, 'limones').includes('Limón') || !tiene('Limón'));
  });
  test(`${id}: lo que la tienda no vende sigue sin resultados`, () => {
    for (const t of ['pan sin gluten', 'kombucha', 'tofu', 'queso vegano']) assert.deepEqual(buscar(D, t), [], t);
  });
}

test('las palabras vacías no cuentan y el orden no importa', () => {
  const p = { nombre: 'Papel higiénico x4', categoria: 'Papeles', sinonimos: ['papel de baño'] };
  assert.ok(B.coincide(p, 'papel para el baño'));
  assert.ok(B.coincide(p, 'baño papel'));
  assert.ok(!B.coincide(p, 'papel aluminio'));
});
