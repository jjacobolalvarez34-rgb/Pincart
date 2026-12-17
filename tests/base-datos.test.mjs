// La base de datos guarda lo mismo que la app usa: JSON -> SQLite (esquema + semilla) -> JSON idéntico.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { esquema, semilla, exportarTienda, abrir } from '../scripts/base-datos.mjs';
import { tiendas } from './_cargar.mjs';

const db = await abrir(':memory:');
db.exec(esquema());
db.exec(semilla());

test('la semilla guardada (db/semilla.sql) está al día con los datos', () => {
  assert.equal(readFileSync(new URL('../db/semilla.sql', import.meta.url), 'utf8').replace(/\r\n/g, '\n'), semilla(), 'Ejecute: node scripts/base-datos.mjs semilla');
});

test('las llaves foráneas se cumplen', () => {
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
});

for (const t of tiendas()) {
  test(`${t.id}: exportar desde la base da el mismo JSON que usa la app`, () => {
    assert.deepStrictEqual(JSON.parse(JSON.stringify(exportarTienda(db, t.id))), t.datos);
  });
}
