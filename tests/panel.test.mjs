// Panel de la tienda: el esquema de eventos y sus vistas resumen bien, y los datos de la demo están completos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esquema, semilla, abrir } from '../scripts/base-datos.mjs';
import { guardar, resumen, DIAS } from '../scripts/generar-panel.mjs';
import { leer, tiendas } from './_cargar.mjs';

const db = await abrir(':memory:');
db.exec(esquema()); db.exec(semilla());
const D = JSON.parse(leer('web/tiendas/la-floresta.json'));

test('las vistas resumen los eventos: visitas, rutas, sin resultado, no encontrados y duración', () => {
  const v = (n, extra) => ({ visita: 'v' + n, tipo: 'visita', fecha: '2026-12-16 11:20', origen: 'qr_carrito', ...extra });
  guardar(db, 'la-floresta', [
    v(1), { visita: 'v1', tipo: 'busqueda', fecha: '2026-12-16 11:20', termino: 'kombucha', resultados: 0 },
    { visita: 'v1', tipo: 'ruta', fecha: '2026-12-16 11:20', metros: 200, metros_lista: 320 },
    { visita: 'v1', tipo: 'parada', fecha: '2026-12-16 11:20', producto_id: 'p01', lugar: 'P1', resultado: 'no_encontrado' },
    { visita: 'v1', tipo: 'parada', fecha: '2026-12-16 11:20', producto_id: 'p02', lugar: 'P1', resultado: 'encontrado' },
    { visita: 'v1', tipo: 'fin', fecha: '2026-12-16 11:20', metros: 210, segundos: 1250 },
    v(2, { fecha: '2026-12-16 17:05' }), { visita: 'v2', tipo: 'busqueda', fecha: '2026-12-16 17:05', termino: 'kombucha', resultados: 0 }
  ]);
  const r = resumen(db, D), i = r.dias.indexOf('2026-12-16');
  assert.equal(r.dias.length, DIAS);
  assert.equal(r.visitas[i], 2); assert.equal(r.rutas[i], 1); assert.equal(r.terminados[i], 1);
  assert.equal(r.metrosRuta[i], 200); assert.equal(r.metrosLista[i], 320);
  assert.equal(r.horas.matriz[i][11 - r.horas.desde], 1); assert.equal(r.horas.matriz[i][17 - r.horas.desde], 1);
  assert.equal(r.sinResultado[0].termino, 'kombucha'); assert.equal(r.sinResultado[0].dias[i], 2);
  const p1 = r.lugares.find(l => l.lugar === 'P1'); assert.equal(p1.paradas[i], 2); assert.equal(p1.no[i], 1);
  assert.equal(r.duracion[i][4], 1, '1250 s cae en el tramo de 20 a 25 minutos');
});

for (const t of tiendas()) {
  test(`${t.id}: los datos del panel demo existen, están alineados y dicen que son simulados`, () => {
    const S = JSON.parse(leer(`sitio/panel/datos/${t.id}.json`));
    assert.equal(S.simulado, true);
    assert.equal(S.dias.length, 60);
    for (const k of ['visitas', 'rutas', 'terminados', 'metrosRuta', 'metrosLista']) assert.equal(S[k].length, 60, k);
    assert.ok(S.rutas.every((x, i) => x <= S.visitas[i]) && S.terminados.every((x, i) => x <= S.rutas[i]));
    const ids = new Set(t.datos.productos.map(p => p.id));
    for (const x of [...S.noEncontrados, ...S.agregados]) assert.ok(ids.has(x.producto), 'producto que la tienda no vende: ' + x.producto);
    const lugares = new Set([...t.datos.tienda.pasillos.map(a => 'P' + a.numero), ...t.datos.tienda.secciones.map(s => 'S' + s.id)]);
    for (const l of S.lugares) assert.ok(lugares.has(l.lugar), 'lugar que no existe: ' + l.lugar);
  });
}
