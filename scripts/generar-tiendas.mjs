// Genera web/tiendas/<id>.json y web/tiendas/index.json desde datos/catalogo.json y datos/tiendas/*.json.
// Uso: node scripts/generar-tiendas.mjs
// El plano fuente es compacto (bloques de pasillos, secciones y corredores principales). Aquí se calculan:
// - las góndolas y los pasillos (cada pasillo es un segmento de "a" = extremo más cercano a la entrada, a "b"),
// - la red de corredores, partida en cada cruce para que el motor de ruta pueda girar en cualquier esquina,
// - la posición de cada producto según su pasillo o sección, tramo (A-D) y lado.
// Determinista: la misma fuente da siempre el mismo resultado.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = r => JSON.parse(readFileSync(join(raiz, r), 'utf8'));
const r2 = v => Math.round(v * 100) / 100;
const cat = leer('datos/catalogo.json');

// Pseudoaleatorio estable por texto (para variar la posición dentro de un tramo sin cambiar en cada corrida)
const azar = s => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };

// Parte todos los segmentos en sus cruces y en los puntos donde otro segmento los toca.
function nodificar(polilineas) {
  const segs = [];
  for (const pl of polilineas) for (let i = 0; i < pl.length - 1; i++) segs.push([pl[i], pl[i + 1]]);
  const cortes = segs.map(() => [0, 1]);
  const EPS = 1e-6;
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
    const [p, p2] = segs[i], [q, q2] = segs[j];
    const r = [p2[0] - p[0], p2[1] - p[1]], s = [q2[0] - q[0], q2[1] - q[1]];
    const den = r[0] * s[1] - r[1] * s[0];
    const qp = [q[0] - p[0], q[1] - p[1]];
    if (Math.abs(den) < EPS) {
      // Paralelos: si son colineales, cada uno se corta en los extremos del otro
      if (Math.abs(qp[0] * r[1] - qp[1] * r[0]) > EPS) continue;
      const proy = (a, b, x) => { const L = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2; return ((x[0] - a[0]) * (b[0] - a[0]) + (x[1] - a[1]) * (b[1] - a[1])) / L; };
      for (const x of [q, q2]) { const t = proy(p, p2, x); if (t > EPS && t < 1 - EPS) cortes[i].push(t); }
      for (const x of [p, p2]) { const t = proy(q, q2, x); if (t > EPS && t < 1 - EPS) cortes[j].push(t); }
      continue;
    }
    const t = (qp[0] * s[1] - qp[1] * s[0]) / den, u = (qp[0] * r[1] - qp[1] * r[0]) / den;
    if (t >= -EPS && t <= 1 + EPS && u >= -EPS && u <= 1 + EPS) { cortes[i].push(t); cortes[j].push(u); }
  }
  const out = new Map();
  segs.forEach(([a, b], i) => {
    const ts = [...new Set(cortes[i].map(t => Math.min(1, Math.max(0, t)).toFixed(6)))].map(Number).sort((x, y) => x - y);
    for (let k = 0; k < ts.length - 1; k++) {
      if (ts[k + 1] - ts[k] < 1e-4) continue;
      const A = [r2(a[0] + (b[0] - a[0]) * ts[k]), r2(a[1] + (b[1] - a[1]) * ts[k])];
      const B = [r2(a[0] + (b[0] - a[0]) * ts[k + 1]), r2(a[1] + (b[1] - a[1]) * ts[k + 1])];
      const key = [A.join(','), B.join(',')].sort().join('|');
      if (!out.has(key)) out.set(key, [A, B]);
    }
  });
  return [...out.values()];
}

function generar(plano) {
  const e = plano.entrada;
  const dist = p => Math.hypot(p[0] - e.x, p[1] - e.y);
  const ordenar = (p, q) => dist(p) <= dist(q) ? [p, q] : [q, p];   // "a" = extremo del lado de la entrada (tramo A)
  const gondolas = [], pasillos = [], lineas = [];
  const vendidas = new Map();   // categoría -> { pasillo } o { seccion }

  for (const b of plano.bloques) {
    const v = b.orient !== 'h';
    for (let k = 0; k <= b.n; k++) {
      const g0 = (v ? b.x : b.y) + k * b.paso;
      gondolas.push(v ? { x: r2(g0), y: b.y1, w: b.ancho, h: r2(b.y2 - b.y1) } : { x: b.x1, y: r2(g0), w: r2(b.x2 - b.x1), h: b.ancho });
    }
    const c0 = (v ? b.x : b.y) + b.ancho + (b.paso - b.ancho) / 2;
    const centros = [];
    for (let k = 0; k < b.n; k++) {
      const c = r2(c0 + k * b.paso); centros.push(c);
      const numero = b.numero + k, cats = [].concat(b.categorias[k] || []);
      const [a, z] = ordenar(v ? [c, b.y2] : [b.x2, c], v ? [c, b.y1] : [b.x1, c]);
      pasillos.push({ numero, categoria: cats.map(id => cat.categorias[id].nombre).join(' · '), a, b: z });
      for (const id of cats) if (!vendidas.has(id)) vendidas.set(id, { pasillo: numero });
      lineas.push(v ? [[c, b.lineas[0]], [c, b.lineas[1]]] : [[b.lineas[0], c], [b.lineas[1], c]]);
    }
    // Cruces de los extremos del bloque (de la primera a la última calle)
    const ini = centros[0], fin = centros[centros.length - 1];
    for (const l of b.lineas) lineas.push(v ? [[ini, l], [fin, l]] : [[l, ini], [l, fin]]);
  }

  const secciones = plano.secciones.map(s => {
    const largo = s.h > s.w;
    const p1 = largo ? [s.x + s.w / 2, s.y] : [s.x, s.y + s.h / 2], p2 = largo ? [s.x + s.w / 2, s.y + s.h] : [s.x + s.w, s.y + s.h / 2];
    const [a, b] = ordenar(p1, p2);
    for (const id of s.categorias) if (!vendidas.has(id)) vendidas.set(id, { seccion: s.id });
    const { categorias, ...resto } = s;
    return { ...resto, a: a.map(r2), b: b.map(r2) };
  });

  const corredores = nodificar([...plano.corredores, ...lineas]);

  // Productos: los del catálogo cuyas categorías vende esta tienda
  const centro = [plano.ancho / 2, plano.alto / 2];
  const grupos = new Map();
  for (const p of cat.productos) {
    const u = vendidas.get(p.categoria); if (!u) continue;
    const k = u.pasillo ? 'a' + u.pasillo : 's' + u.seccion;
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push({ p, u });
  }
  const productos = [];
  for (const [k, items] of grupos) {
    items.forEach(({ p, u }, i) => {
      let x, y;
      if (u.pasillo) {
        const a = pasillos.find(z => z.numero === u.pasillo);
        const L = Math.hypot(a.b[0] - a.a[0], a.b[1] - a.a[1]), d = [(a.b[0] - a.a[0]) / L, (a.b[1] - a.a[1]) / L];
        const tramo = Math.min(3, Math.floor(i * 4 / items.length));
        const t = (tramo + 0.2 + 0.6 * azar(p.id + plano.id)) / 4;
        const lado = i % 2 ? 1 : -1, off = 2.6 * lado;   // a cada lado del pasillo, sobre la cara de la góndola
        x = a.a[0] + d[0] * L * t - d[1] * off; y = a.a[1] + d[1] * L * t + d[0] * off;
      } else {
        const s = secciones.find(z => z.id === u.seccion), sp = plano.secciones.find(z => z.id === u.seccion);
        const t = (i + 0.5) / items.length;
        if (sp.isla) {
          // Isla: productos repartidos por su borde (se recorre por todos los lados)
          const per = 2 * (s.w + s.h) - 8, d0 = t * per, w = s.w - 4, h = s.h - 4;
          let dd = d0;
          if (dd < w) { x = s.x + 2 + dd; y = s.y + 2; }
          else if ((dd -= w) < h) { x = s.x + s.w - 2; y = s.y + 2 + dd; }
          else if ((dd -= h) < w) { x = s.x + s.w - 2 - dd; y = s.y + s.h - 2; }
          else { dd -= w; x = s.x + 2; y = s.y + s.h - 2 - dd; }
        } else {
          // Contra la pared: sobre el borde que mira al centro de la tienda, de A a B
          const largo = s.h > s.w;
          const px = s.a[0] + (s.b[0] - s.a[0]) * t, py = s.a[1] + (s.b[1] - s.a[1]) * t;
          if (largo) { x = (s.x + s.w / 2 < centro[0]) ? s.x + s.w - 2 : s.x + 2; y = py; }
          else { y = (s.y + s.h / 2 < centro[1]) ? s.y + s.h - 2 : s.y + 2; x = px; }
        }
      }
      const c = cat.categorias[p.categoria];
      productos.push({ id: p.id, nombre: p.nombre, categoria: c.nombre, tipo: c.tipo, precio: p.precio, icono: p.icono, imagen: p.imagen ?? null, ...(p.sinonimos ? { sinonimos: p.sinonimos } : {}), ...u, x: r2(x), y: r2(y) });
    });
  }
  productos.sort((p, q) => +p.id.slice(1) - +q.id.slice(1));

  const porNombre = new Map(productos.map(p => [p.nombre, p.id]));
  const listas = plano.listas.map(l => {
    const ids = l.productos.map(nm => { const id = porNombre.get(nm); if (!id) throw new Error(`${plano.id}: la lista "${l.nombre}" usa "${nm}", que esta tienda no vende`); return id; });
    return { id: l.id, nombre: l.nombre, productos: ids };
  });

  const tienda = {
    id: plano.id, nombre: plano.nombre, formato: plano.formato, ciudad: plano.ciudad, ficticia: plano.ficticia, nota: plano.nota,
    ancho: plano.ancho, alto: plano.alto, metrosPorUnidad: plano.metrosPorUnidad,
    pasillos, gondolas, secciones, entrada: plano.entrada, cajas: plano.cajas, corredores
  };
  return { version: plano.version, tienda, productos, listas };
}

const dirFuente = join(raiz, 'datos', 'tiendas'), dirSalida = join(raiz, 'web', 'tiendas');
mkdirSync(dirSalida, { recursive: true });
const indice = [];
for (const f of readdirSync(dirFuente).filter(f => f.endsWith('.json')).sort()) {
  const plano = leer(join('datos', 'tiendas', f));
  const d = generar(plano);
  writeFileSync(join(dirSalida, `${plano.id}.json`), JSON.stringify(d) + '\n');
  const m2 = Math.round(plano.ancho * plano.alto * plano.metrosPorUnidad ** 2);
  indice.push({ id: plano.id, nombre: plano.nombre, formato: plano.formato, ciudad: plano.ciudad, archivo: `tiendas/${plano.id}.json`, version: plano.version, productos: d.productos.length, pasillos: d.tienda.pasillos.length, secciones: d.tienda.secciones.length, area_m2: m2 });
  console.log(`${plano.id}: ${d.productos.length} productos, ${d.tienda.pasillos.length} pasillos, ${d.tienda.secciones.length} secciones, ${d.tienda.corredores.length} tramos de corredor, ${m2} m²`);
}
// El hipermercado primero en la lista no: el orden lo da el nombre del archivo; la tienda por defecto es la primera.
writeFileSync(join(dirSalida, 'index.json'), JSON.stringify({ tiendas: indice }, null, 1) + '\n');
// La semilla de la base de datos sale de lo mismo: se regenera aquí para que nunca quede atrás.
const { semilla } = await import('./base-datos.mjs');
writeFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'db', 'semilla.sql'), semilla());
console.log('db/semilla.sql al día.');
