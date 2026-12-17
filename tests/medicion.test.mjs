// Registro anónimo de uso (web/medicion.js): nada sale sin permiso, "no" borra, y lo que parece un dato personal no se guarda.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { leer } from './_cargar.mjs';

const memoria = new Map();
globalThis.localStorage = { getItem: k => memoria.has(k) ? memoria.get(k) : null, setItem: (k, v) => memoria.set(k, String(v)), removeItem: k => memoria.delete(k) };
const ctx = { localStorage: globalThis.localStorage, crypto: globalThis.crypto, navigator: { onLine: true } };
new Function('globalThis', 'window', leer('web/medicion.js'))(ctx, ctx);
const { crear, origenDe, termino } = ctx.PincartMedicion;
const eventos = () => JSON.parse(memoria.get('pincart-eventos') || '[]');
beforeEach(() => memoria.clear());

test('las búsquedas que parecen un correo o un teléfono no se guardan', () => {
  assert.equal(termino('maria@correo.com'), null);
  assert.equal(termino('300 123 4567'), null);
  assert.equal(termino('ab'), null);
  assert.equal(termino('  Leche   DESLACTOSADA '), 'leche deslactosada');
  assert.equal(termino('Aceite 1000 ml'), 'aceite 1000 ml');
});

test('sin respuesta, los eventos esperan en el celular; con "no" se borran y no se registra más', () => {
  const M = crear();
  M.iniciar('la-floresta', 'qr_carrito');
  M.busqueda('pan sin gluten', 0); M.agregar('p01'); M.ruta(203.4, 330.2);
  assert.equal(M.permiso(), null);
  assert.deepEqual(eventos().map(e => e.tipo), ['visita', 'busqueda', 'agregar', 'ruta']);
  assert.equal(eventos()[3].metros, 203);
  M.fijar('no');
  assert.equal(eventos().length, 0);
  assert.equal(M.agregar('p02'), false);
  assert.equal(eventos().length, 0);
});

test('cada evento lleva la visita y la tienda, nunca datos de la persona', () => {
  const M = crear();
  M.iniciar('gran-plaza', 'directo'); M.parada('p09', 'P5', 'no_encontrado'); M.fin(512, 1300);
  for (const e of eventos()) {
    assert.ok(e.visita && e.tienda_id === 'gran-plaza' && /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(e.fecha));
    for (const k of Object.keys(e)) assert.ok(['visita', 'tienda_id', 'tipo', 'fecha', 'origen', 'termino', 'resultados', 'producto_id', 'cantidad', 'lugar', 'resultado', 'metros', 'metros_lista', 'segundos'].includes(k), 'campo inesperado: ' + k);
  }
});

test('la misma búsqueda seguida y la misma parada solo cuentan una vez por visita', () => {
  const M = crear();
  M.iniciar('la-floresta', 'enlace');
  M.busqueda('arroz', 3); M.busqueda('Arroz ', 3);
  M.parada('p01', 'P1', 'encontrado'); M.parada('p01', 'P1', 'encontrado');
  assert.equal(eventos().filter(e => e.tipo === 'busqueda').length, 1);
  assert.equal(eventos().filter(e => e.tipo === 'parada').length, 1);
  M.iniciar('gran-plaza', 'directo');
  assert.notEqual(eventos().at(-1).visita, eventos()[0].visita, 'otra tienda es otra visita');
});

test('el origen sale del enlace: carrito, letrero, enlace o directo', () => {
  assert.equal(origenDe({ search: '?tienda=x&origen=carrito' }, ''), 'qr_carrito');
  assert.equal(origenDe({ search: '?aqui=P3A' }, ''), 'qr_letrero');
  assert.equal(origenDe({ search: '' }, 'https://wa.me/'), 'enlace');
  assert.equal(origenDe({ search: '' }, ''), 'directo');
});

test('los nombres de los eventos coinciden con el esquema de la base (0002_eventos.sql)', () => {
  const sql = leer('db/migraciones/0002_eventos.sql');
  for (const t of ['visita', 'busqueda', 'agregar', 'ruta', 'parada', 'ubicacion', 'fin']) assert.ok(sql.includes(`'${t}'`), 'falta el tipo ' + t);
});
