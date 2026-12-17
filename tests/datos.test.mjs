import test from 'node:test';
import assert from 'node:assert/strict';
import { datos, iconos } from './_cargar.mjs';

const D = datos(), T = D.tienda, ICONS = iconos();
const SECC = new Set(T.secciones.map(s => s.id));

test('ids de producto únicos y con formato p00', () => {
  const ids = D.productos.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'hay ids repetidos');
  for (const id of ids) assert.match(id, /^p\d{2,}$/);
});

test('cada producto tiene los campos obligatorios', () => {
  for (const p of D.productos){
    assert.ok(p.nombre && p.categoria, `${p.id} sin nombre o categoría`);
    assert.ok(Number.isInteger(p.precio) && p.precio > 0, `${p.id}: precio inválido`);
    assert.ok(ICONS[p.icono], `${p.id}: el ícono "${p.icono}" no existe en ICONS de app.js`);
    assert.ok('imagen' in p, `${p.id}: falta el campo imagen (puede ser null)`);
    assert.ok((p.pasillo >= 1 && p.pasillo <= T.pasillos.length) !== SECC.has(p.seccion), `${p.id}: debe tener pasillo (1-${T.pasillos.length}) o sección, no ambos`);
  }
});

test('coordenadas dentro del local y junto a su pasillo o sección', () => {
  for (const p of D.productos){
    assert.ok(p.x >= 0 && p.x <= T.ancho && p.y >= 0 && p.y <= T.alto, `${p.id} fuera del local`);
    if (p.pasillo){
      const a = T.pasillos[p.pasillo - 1];
      assert.ok(Math.abs(p.x - a.x) <= 3.5 && p.y >= a.y1 - 1 && p.y <= a.y2 + 1, `${p.id} no está junto al pasillo ${p.pasillo}`);
    } else {
      const s = T.secciones.find(x => x.id === p.seccion);
      assert.ok(p.x >= s.x - 2 && p.x <= s.x + s.w + 2 && p.y >= s.y - 2 && p.y <= s.y + s.h + 2, `${p.id} no está junto a la sección ${s.id}`);
    }
  }
});

test('las listas guardadas solo usan productos existentes', () => {
  const ids = new Set(D.productos.map(p => p.id));
  for (const l of D.listas) for (const id of l.productos) assert.ok(ids.has(id), `lista ${l.id}: ${id} no existe`);
});

test('el plano tiene entrada, cajas y corredores', () => {
  assert.ok(T.entrada && T.cajas && T.corredores.length > 0);
  for (const c of T.corredores) assert.ok(c.length >= 2);
});
