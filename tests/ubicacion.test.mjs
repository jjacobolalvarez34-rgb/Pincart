// Ubicación por letreros QR (web/ubicacion.js): cada letrero cae en un corredor y la ruta sale desde ahí.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leer, tiendas, motor, aSegmento } from './_cargar.mjs';

const ctx = {};
new Function('globalThis', leer('web/ubicacion.js'))(ctx);
const { crear } = ctx.PincartUbicacion;

for (const t of tiendas()) {
  const T = t.datos.tienda, U = crear(T);

  test(`${t.id}: un letrero por punta de pasillo y por sección`, () => {
    const ls = U.letreros();
    assert.equal(ls.length, T.pasillos.length * 2 + T.secciones.length);
    assert.equal(new Set(ls.map(l => l.codigo)).size, ls.length, 'códigos repetidos');
  });

  test(`${t.id}: cada letrero queda a menos de 3 m de un corredor`, () => {
    const lejos = U.letreros().filter(l => Math.min(...T.corredores.map(([a, b]) => aSegmento([l.x, l.y], a, b))) * T.metrosPorUnidad > 3);
    assert.deepEqual(lejos.map(l => l.codigo), []);
  });

  test(`${t.id}: la ruta sale desde el letrero`, () => {
    const M = motor(T, t.datos.productos), ids = t.datos.listas[0].productos;
    const desdeEntrada = M.plan(ids, T.entrada);
    const l = U.desdeCodigo('P' + T.pasillos[Math.floor(T.pasillos.length / 2)].numero + 'B');
    const pl = M.plan(ids, l), st = M.toSteps(pl);
    assert.ok(Number.isFinite(pl.total) && pl.total > 0);
    assert.equal(st.steps.flatMap(x => x.items).length, desdeEntrada.seq.length);
    const p0 = st.steps[0].path[0];
    assert.ok(Math.hypot(p0[0] - l.x, p0[1] - l.y) * T.metrosPorUnidad < 3, 'la ruta no empieza en el letrero');
  });

  test(`${t.id}: lee el enlace del QR, el código suelto y rechaza lo ajeno`, () => {
    const n = T.pasillos[0].numero;
    assert.equal(U.desdeTexto(`https://pincart.example/app/?tienda=${T.id}&aqui=P${n}A`).etiqueta, 'Pasillo ' + n);
    assert.equal(U.desdeTexto(`p${n}`).codigo, 'P' + n);
    assert.equal(U.desdeTexto('S' + T.secciones[0].codigo).etiqueta, T.secciones[0].nombre);
    assert.deepEqual(U.desdeTexto(`https://pincart.example/app/?tienda=otra&aqui=P${n}`), { otraTienda: 'otra' });
    for (const malo of ['', 'P999', 'SNOEXISTE', 'hola', 'https://x/?aqui=<script>', null]) assert.equal(U.desdeTexto(malo), null, String(malo));
  });
}
