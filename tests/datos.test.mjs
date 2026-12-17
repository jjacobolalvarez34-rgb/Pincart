// Integridad de cada tienda generada (web/tiendas/*.json) y de que esté al día con su fuente (datos/).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { tiendas, iconos, tipos, aSegmento, leer, raiz } from './_cargar.mjs';

const ICONS = iconos(), TIPOS = tipos();

test('web/tiendas está al día con datos/ (si falla: node scripts/generar-tiendas.mjs)', () => {
  const antes = tiendas().map(t => leer('web/' + t.archivo)).join('');
  execFileSync(process.execPath, ['scripts/generar-tiendas.mjs'], { cwd: raiz, stdio: 'ignore' });
  assert.equal(tiendas().map(t => leer('web/' + t.archivo)).join(''), antes, 'los JSON generados no coinciden con datos/: regenere y haga commit');
});

test('hay al menos dos tiendas y de tamaños distintos', () => {
  const ts = tiendas();
  assert.ok(ts.length >= 2);
  assert.ok(new Set(ts.map(t => t.datos.tienda.pasillos.length)).size >= 2, 'las tiendas tienen la misma cantidad de pasillos');
});

for (const { id, datos: D } of tiendas()) {
  const T = D.tienda, SECC = new Set(T.secciones.map(s => s.id)), NUM = new Set(T.pasillos.map(a => a.numero));

  test(`${id}: ids de producto únicos y con formato p00`, () => {
    const ids = D.productos.map(p => p.id);
    assert.equal(new Set(ids).size, ids.length, 'hay ids repetidos');
    for (const x of ids) assert.match(x, /^p\d{2,}$/);
  });

  test(`${id}: cada producto tiene los campos obligatorios`, () => {
    for (const p of D.productos) {
      assert.ok(p.nombre && p.categoria, `${p.id} sin nombre o categoría`);
      assert.ok(Number.isInteger(p.precio) && p.precio > 0, `${p.id}: precio inválido`);
      assert.ok(ICONS[p.icono], `${p.id}: el ícono "${p.icono}" no existe en ICONS de app.js`);
      assert.ok(TIPOS.has(p.tipo), `${p.id}: el tipo "${p.tipo}" no tiene color en DEPT de app.js`);
      assert.ok('imagen' in p, `${p.id}: falta el campo imagen (puede ser null)`);
      assert.ok(NUM.has(p.pasillo) !== SECC.has(p.seccion), `${p.id}: debe tener pasillo o sección, no ambos`);
    }
  });

  test(`${id}: coordenadas dentro del local y junto a su pasillo o sección`, () => {
    for (const p of D.productos) {
      assert.ok(p.x >= 0 && p.x <= T.ancho && p.y >= 0 && p.y <= T.alto, `${p.id} fuera del local`);
      if (p.pasillo) {
        const a = T.pasillos.find(z => z.numero === p.pasillo);
        assert.ok(aSegmento([p.x, p.y], a.a, a.b) <= 3.5, `${p.id} no está junto al pasillo ${p.pasillo}`);
      } else {
        const s = T.secciones.find(x => x.id === p.seccion);
        assert.ok(p.x >= s.x - 2 && p.x <= s.x + s.w + 2 && p.y >= s.y - 2 && p.y <= s.y + s.h + 2, `${p.id} no está junto a la sección ${s.id}`);
      }
    }
  });

  test(`${id}: secciones con código de 2 letras y color; pasillos numerados sin repetir`, () => {
    for (const s of T.secciones) { assert.match(s.codigo, /^[A-Z]{2}$/); assert.ok(TIPOS.has(s.tipo), `${s.id}: tipo sin color`); }
    assert.equal(new Set(T.secciones.map(s => s.codigo)).size, T.secciones.length, 'códigos de sección repetidos');
    assert.equal(NUM.size, T.pasillos.length, 'números de pasillo repetidos');
  });

  test(`${id}: los tramos A a D salen del lado de la entrada`, () => {
    const e = [T.entrada.x, T.entrada.y];
    for (const z of [...T.pasillos, ...T.secciones]) assert.ok(Math.hypot(z.a[0] - e[0], z.a[1] - e[1]) <= Math.hypot(z.b[0] - e[0], z.b[1] - e[1]) + 1e-9);
  });

  test(`${id}: las listas guardadas solo usan productos existentes`, () => {
    const ids = new Set(D.productos.map(p => p.id));
    assert.ok(D.listas.length > 0);
    for (const l of D.listas) for (const x of l.productos) assert.ok(ids.has(x), `lista ${l.id}: ${x} no existe`);
  });

  test(`${id}: el plano tiene entrada, puerta, cajas y corredores`, () => {
    assert.ok(T.entrada && T.entrada.puerta && T.cajas && T.corredores.length > 0);
    for (const c of T.corredores) assert.ok(c.length >= 2);
  });
}
