// Base de datos de Pincart (SQLite / Cloudflare D1): semilla desde los datos actuales y exportación al JSON de la app.
//   node scripts/base-datos.mjs semilla            -> db/semilla.sql (INSERT de catálogo, tiendas, planos, ubicaciones y listas)
//   node scripts/base-datos.mjs crear [archivo]    -> crea la base local (por defecto db/pincart.sqlite) con esquema y semilla
//   node scripts/base-datos.mjs exportar [archivo] [carpeta]  -> escribe <carpeta>/<tienda>.json igual a web/tiendas/
// En D1: npx wrangler d1 migrations apply pincart  y  npx wrangler d1 execute pincart --file db/semilla.sql
// La prueba tests/base-datos.test.mjs comprueba la ida y vuelta: JSON -> base -> JSON idéntico.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const leerJSON = r => JSON.parse(readFileSync(join(raiz, r), 'utf8'));
const lit = v => v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : typeof v === 'boolean' ? (v ? '1' : '0') : `'${String(v).replace(/'/g, "''")}'`;
const fila = (tabla, o) => `INSERT INTO ${tabla} (${Object.keys(o).join(', ')}) VALUES (${Object.values(o).map(lit).join(', ')});`;

export const esquema = () => readdirSync(join(raiz, 'db', 'migraciones')).filter(f => f.endsWith('.sql')).sort().map(f => readFileSync(join(raiz, 'db', 'migraciones', f), 'utf8')).join('\n');

export function semilla() {
  const cat = leerJSON('datos/catalogo.json');
  const ix = leerJSON('web/tiendas/index.json');
  const precioCat = new Map(cat.productos.map(p => [p.id, p.precio]));
  const l = ['-- Generado por scripts/base-datos.mjs desde datos/ y web/tiendas/. No editar a mano.', 'BEGIN TRANSACTION;'];
  for (const [id, c] of Object.entries(cat.categorias)) l.push(fila('categorias', { id, nombre: c.nombre, tipo: c.tipo }));
  for (const p of cat.productos) l.push(fila('productos', { id: p.id, nombre: p.nombre, categoria_id: p.categoria, precio: p.precio, icono: p.icono, imagen: p.imagen, sinonimos: p.sinonimos ? JSON.stringify(p.sinonimos) : null }));
  for (const t of ix.tiendas) {
    const D = leerJSON('web/' + t.archivo), T = D.tienda;
    l.push(fila('tiendas', {
      id: T.id, nombre: T.nombre, formato: T.formato, ciudad: T.ciudad, ficticia: T.ficticia, nota: T.nota ?? null, version: D.version,
      ancho: T.ancho, alto: T.alto, metros_por_unidad: T.metrosPorUnidad,
      entrada_x: T.entrada.x, entrada_y: T.entrada.y, puerta_x1: T.entrada.puerta.x1, puerta_y1: T.entrada.puerta.y1, puerta_x2: T.entrada.puerta.x2, puerta_y2: T.entrada.puerta.y2,
      cajas_x: T.cajas.x, cajas_y: T.cajas.y, cajas_zona_x: T.cajas.zona.x, cajas_zona_y: T.cajas.zona.y, cajas_zona_w: T.cajas.zona.w, cajas_zona_h: T.cajas.zona.h, cajas_cantidad: T.cajas.cantidad
    }));
    for (const a of T.pasillos) l.push(fila('pasillos', { tienda_id: T.id, numero: a.numero, categoria: a.categoria, ax: a.a[0], ay: a.a[1], bx: a.b[0], by: a.b[1] }));
    T.secciones.forEach((s, i) => l.push(fila('secciones', { tienda_id: T.id, id: s.id, orden: i, nombre: s.nombre, codigo: s.codigo, tipo: s.tipo, x: s.x, y: s.y, w: s.w, h: s.h, isla: !!s.isla, ax: s.a[0], ay: s.a[1], bx: s.b[0], by: s.b[1] })));
    T.gondolas.forEach((g, i) => l.push(fila('gondolas', { tienda_id: T.id, orden: i, x: g.x, y: g.y, w: g.w, h: g.h })));
    T.corredores.forEach(([a, b], i) => l.push(fila('corredores', { tienda_id: T.id, orden: i, x1: a[0], y1: a[1], x2: b[0], y2: b[1] })));
    D.productos.forEach((p, i) => l.push(fila('ubicaciones', { tienda_id: T.id, producto_id: p.id, orden: i, pasillo: p.pasillo ?? null, seccion: p.seccion ?? null, x: p.x, y: p.y, precio: p.precio === precioCat.get(p.id) ? null : p.precio })));
    D.listas.forEach((ls, i) => {
      l.push(fila('listas', { tienda_id: T.id, id: ls.id, orden: i, nombre: ls.nombre }));
      ls.productos.forEach((pid, k) => l.push(fila('lista_productos', { tienda_id: T.id, lista_id: ls.id, orden: k, producto_id: pid })));
    });
  }
  l.push('COMMIT;');
  return l.join('\n') + '\n';
}

// db: objeto con prepare(sql).all(...)/get(...) (node:sqlite o un adaptador de D1)
export function exportarTienda(db, id) {
  const t = db.prepare('SELECT * FROM tiendas WHERE id = ?').get(id);
  if (!t) throw new Error('No existe la tienda ' + id);
  const todas = (sql) => db.prepare(sql).all(id);
  const tienda = {
    id: t.id, nombre: t.nombre, formato: t.formato, ciudad: t.ciudad, ficticia: !!t.ficticia, ...(t.nota !== null ? { nota: t.nota } : {}),
    ancho: t.ancho, alto: t.alto, metrosPorUnidad: t.metros_por_unidad,
    pasillos: todas('SELECT * FROM pasillos WHERE tienda_id = ? ORDER BY numero').map(a => ({ numero: a.numero, categoria: a.categoria, a: [a.ax, a.ay], b: [a.bx, a.by] })),
    gondolas: todas('SELECT * FROM gondolas WHERE tienda_id = ? ORDER BY orden').map(g => ({ x: g.x, y: g.y, w: g.w, h: g.h })),
    secciones: todas('SELECT * FROM secciones WHERE tienda_id = ? ORDER BY orden').map(s => ({ id: s.id, nombre: s.nombre, codigo: s.codigo, tipo: s.tipo, x: s.x, y: s.y, w: s.w, h: s.h, ...(s.isla ? { isla: true } : {}), a: [s.ax, s.ay], b: [s.bx, s.by] })),
    entrada: { x: t.entrada_x, y: t.entrada_y, puerta: { x1: t.puerta_x1, y1: t.puerta_y1, x2: t.puerta_x2, y2: t.puerta_y2 } },
    cajas: { x: t.cajas_x, y: t.cajas_y, zona: { x: t.cajas_zona_x, y: t.cajas_zona_y, w: t.cajas_zona_w, h: t.cajas_zona_h }, cantidad: t.cajas_cantidad },
    corredores: todas('SELECT * FROM corredores WHERE tienda_id = ? ORDER BY orden').map(c => [[c.x1, c.y1], [c.x2, c.y2]])
  };
  const productos = todas(`SELECT p.id, p.nombre, c.nombre AS categoria, c.tipo, COALESCE(u.precio, p.precio) AS precio, p.icono, p.imagen, p.sinonimos, u.pasillo, u.seccion, u.x, u.y
    FROM ubicaciones u JOIN productos p ON p.id = u.producto_id JOIN categorias c ON c.id = p.categoria_id WHERE u.tienda_id = ? ORDER BY u.orden`)
    .map(p => ({ id: p.id, nombre: p.nombre, categoria: p.categoria, tipo: p.tipo, precio: p.precio, icono: p.icono, imagen: p.imagen, ...(p.sinonimos ? { sinonimos: JSON.parse(p.sinonimos) } : {}), ...(p.pasillo !== null ? { pasillo: p.pasillo } : { seccion: p.seccion }), x: p.x, y: p.y }));
  const items = todas('SELECT lista_id, producto_id FROM lista_productos WHERE tienda_id = ? ORDER BY lista_id, orden');
  const listas = todas('SELECT id, nombre FROM listas WHERE tienda_id = ? ORDER BY orden').map(ls => ({ id: ls.id, nombre: ls.nombre, productos: items.filter(i => i.lista_id === ls.id).map(i => i.producto_id) }));
  return { version: t.version, tienda, productos, listas };
}

export async function abrir(archivo) {
  const { DatabaseSync } = await import('node:sqlite');
  return new DatabaseSync(archivo);
}

// Línea de comandos
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd, a1, a2] = process.argv.slice(2);
  if (cmd === 'semilla') {
    writeFileSync(join(raiz, 'db', 'semilla.sql'), semilla());
    console.log('db/semilla.sql listo.');
  } else if (cmd === 'crear') {
    const archivo = a1 || join(raiz, 'db', 'pincart.sqlite');
    if (existsSync(archivo)) rmSync(archivo);
    const db = await abrir(archivo);
    db.exec(esquema()); db.exec(semilla()); db.close();
    console.log('Base creada en ' + archivo);
  } else if (cmd === 'exportar') {
    const db = await abrir(a1 || join(raiz, 'db', 'pincart.sqlite')), dir = a2 || join(raiz, 'dist', 'tiendas');
    mkdirSync(dir, { recursive: true });
    for (const { id } of db.prepare('SELECT id FROM tiendas ORDER BY id').all()) writeFileSync(join(dir, id + '.json'), JSON.stringify(exportarTienda(db, id)));
    db.close();
    console.log('Tiendas exportadas en ' + dir);
  } else {
    console.log('Uso: node scripts/base-datos.mjs semilla | crear [archivo] | exportar [archivo] [carpeta]');
    process.exit(1);
  }
}
