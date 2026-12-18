// Datos SIMULADOS para el panel de demostración (sitio/panel/).
// Simula 60 días de visitas en cada tienda demo, guarda cada evento en una base SQLite en memoria con el
// mismo esquema que usará el servicio real (db/migraciones/0002_eventos.sql) y arma el JSON del panel
// leyendo las vistas de resumen. Así el panel de la demo y el real calculan igual.
// Uso: node scripts/generar-panel.mjs            -> sitio/panel/datos/<tienda>.json
//      node scripts/generar-panel.mjs --base     -> además guarda los eventos en db/eventos-demo.sqlite
// Determinista: misma semilla, mismos datos.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esquema, semilla, abrir } from './base-datos.mjs';
import '../web/busqueda.js';   // la misma búsqueda de la app (globalThis.PincartBusqueda)

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = r => readFileSync(join(raiz, r), 'utf8');
export const DIAS = 60, HASTA = '2026-12-16', HORA_ABRE = 7, HORA_CIERRA = 21;   // abre de 7:00 a 21:59

// Azar con semilla (mulberry32)
function azar(semillaN){ let a = semillaN >>> 0; return () => { a = a + 0x6D2B79F5 >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const elegir = (r, pesos) => { let s = 0; for (const p of pesos) s += p; let x = r() * s; for (let i = 0; i < pesos.length; i++){ x -= pesos[i]; if (x < 0) return i; } return pesos.length - 1; };
export const normal = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim();

// Cuánto se lleva cada tipo de producto (más alto, más frecuente en las listas)
const DEMANDA = { lacteos: 3, frutas: 2.8, panaderia: 2.6, granos: 2.4, carnes: 2.2, bebidas: 1.8, despensa: 1.6, desayuno: 1.6, charcuteria: 1.4, snacks: 1.4, aseo: 1.3, cuidado: 1, congelados: 1, pescaderia: .8, licores: .7, farmacia: .6, bebe: .5, mascotas: .5 };
// Lo que la gente busca aunque quizá la tienda no lo tenga (solo cuentan los que en esa tienda dan cero resultados)
const PEDIDOS = [['pan sin gluten', 5], ['leche de almendras', 4.5], ['kombucha', 2], ['tortillas de maíz', 3.2], ['quinua', 2.6], ['yogur griego', 3.8],
  ['salsa de soya', 2.4], ['tofu', 1.4], ['pilas recargables', 1.2], ['arepas de chócolo', 3.4], ['cerveza artesanal', 2.2], ['pañitos húmedos', 2.8],
  ['proteína en polvo', 1.8], ['aguacate hass', 2.9], ['bolsas biodegradables', 1.6], ['stevia', 2.1], ['mantequilla de maní', 2.7], ['hummus', 1.7],
  ['crema de coco', 1.5], ['leche sin lactosa', 4], ['harina de almendras', 1.1], ['té verde', 1.9], ['granola sin azúcar', 2.3], ['queso vegano', 1]];
const ORIGEN = [['qr_carrito', 54], ['enlace', 21], ['directo', 15], ['qr_letrero', 10]];
// Ritmo del día: de 7 a 21 h (entre semana y fin de semana)
const HORAS_SEMANA = [2, 3.5, 4, 4.5, 6, 6.5, 5, 4, 3.6, 4.2, 6, 8.5, 8, 5.5, 2.5];
const HORAS_FINDE  = [1.5, 3, 5.5, 8, 9, 8.5, 7, 6, 5.5, 5.5, 5, 4.5, 3.5, 2.5, 1.2];
const DIA_SEMANA = [1.25, .85, .8, .9, .95, 1.15, 1.45];   // domingo..sábado

function motor(T, productos){
  const ctx = {};
  new Function('globalThis', leer('web/motor-ruta.js'))(ctx);
  return ctx.PincartMotor(T, Object.fromEntries(productos.map(p => [p.id, p])));
}
const fechaDe = i => { const d = new Date(HASTA + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (DIAS - 1 - i)); return d.toISOString().slice(0, 10); };
const dosDig = n => String(n).padStart(2, '0');

export function simular(D, semillaN){
  const r = azar(semillaN), T = D.tienda, P = D.productos, M = motor(T, P);
  // Una búsqueda "sin resultado" es la que tampoco encontraría la app (con sinónimos y sin tildes)
  const secNombre = Object.fromEntries(T.secciones.map(s => [s.id, s.nombre]));
  const memo = new Map();   // el mismo término se busca miles de veces: se calcula una sola
  const resultados = t => { if (!memo.has(t)) memo.set(t, P.filter(p => globalThis.PincartBusqueda.coincide(p, t, p.seccion ? secNombre[p.seccion] : '')).length); return memo.get(t); };
  const pedidos = PEDIDOS.filter(([t]) => resultados(t) === 0);
  const demanda = P.map(p => (DEMANDA[p.tipo] ?? .4) * (.4 + r() * 1.2));
  const lugarDe = p => p.pasillo ? 'P' + p.pasillo : 'S' + p.seccion;
  // Algunos productos se agotan seguido y un par de pasillos tienen mala señalización
  const agotados = new Map(), confusos = new Set();
  while (agotados.size < 5){ const i = elegir(r, demanda); agotados.set(P[i].id, .18 + r() * .14); }
  while (confusos.size < 2){ const a = T.pasillos[Math.floor(r() * T.pasillos.length)]; confusos.add('P' + a.numero); }
  const grande = T.pasillos.length > 15;
  const base = grande ? 380 : 125;

  // Listas de ejemplo con su ruta calculada por el motor real (se reusan para no calcular miles de rutas)
  const listas = [];
  for (let k = 0; k < 360; k++){
    const n = 2 + Math.floor(Math.pow(r(), 1.3) * (grande ? 16 : 12)), ids = [], pesos = demanda.slice();
    while (ids.length < n){ const i = elegir(r, pesos); pesos[i] = 0; ids.push(P[i].id); }
    const pl = M.plan(ids, T.entrada);
    listas.push({ ids, metros: Math.round(pl.total), metrosLista: Math.round(pl.naive) });
  }
  const porId = Object.fromEntries(P.map(p => [p.id, p]));
  const eventos = [];
  let nVisita = 0;
  for (let d = 0; d < DIAS; d++){
    const fecha = fechaDe(d), dia = new Date(fecha + 'T12:00:00Z'), ds = dia.getUTCDay(), dm = dia.getUTCDate();
    const quincena = [15, 16, 30, 31, 1].includes(dm) ? 1.3 : 1;
    const n = Math.round(base * DIA_SEMANA[ds] * quincena * (1 + .011 * d) * (.9 + r() * .2));
    const horas = ds === 0 || ds === 6 ? HORAS_FINDE : HORAS_SEMANA;
    for (let v = 0; v < n; v++){
      const visita = 'v' + (semillaN % 1000) + '-' + (++nVisita).toString(36);
      const f = `${fecha} ${dosDig(HORA_ABRE + elegir(r, horas))}:${dosDig(Math.floor(r() * 60))}`;
      const origen = ORIGEN[elegir(r, ORIGEN.map(o => o[1]))][0];
      eventos.push({ visita, tipo: 'visita', fecha: f, origen });
      const L = listas[Math.floor(r() * listas.length)];
      for (const id of L.ids){
        if (r() < .8){ const t = porId[id].nombre.toLowerCase().split(' ')[0]; eventos.push({ visita, tipo: 'busqueda', fecha: f, termino: t, resultados: resultados(t) }); }
        eventos.push({ visita, tipo: 'agregar', fecha: f, producto_id: id, cantidad: 1 + (r() < .25) + (r() < .08) });
      }
      for (let k = 0; k < 2 && pedidos.length && r() < (k ? .06 : .2); k++){
        const [t] = pedidos[elegir(r, pedidos.map(x => x[1]))];
        eventos.push({ visita, tipo: 'busqueda', fecha: f, termino: t, resultados: 0 });
      }
      if (origen === 'qr_letrero' || r() < .06){ const a = T.pasillos[Math.floor(r() * T.pasillos.length)]; eventos.push({ visita, tipo: 'ubicacion', fecha: f, lugar: 'P' + a.numero + (r() < .5 ? 'A' : 'B') }); }
      if (r() > .84) continue;   // armó la lista pero no la ruta
      eventos.push({ visita, tipo: 'ruta', fecha: f, metros: L.metros, metros_lista: L.metrosLista });
      for (const id of L.ids){
        const lugar = lugarDe(porId[id]);
        const falla = (agotados.get(id) || 0) + (confusos.has(lugar) ? .07 : 0) + .018;
        eventos.push({ visita, tipo: 'parada', fecha: f, producto_id: id, lugar, resultado: r() < falla ? 'no_encontrado' : 'encontrado' });
      }
      if (r() < .86){
        const seg = Math.round(L.metros / .55 + L.ids.length * (28 + r() * 22) + 120 + r() * 240);
        eventos.push({ visita, tipo: 'fin', fecha: f, metros: Math.round(L.metros * (1 + r() * .12)), segundos: seg });
      }
    }
  }
  return { eventos, pedidos: pedidos.map(x => x[0]), agotados: [...agotados.keys()], confusos: [...confusos] };
}

const COLS = ['visita', 'tienda_id', 'tipo', 'fecha', 'origen', 'termino', 'resultados', 'producto_id', 'cantidad', 'lugar', 'resultado', 'metros', 'metros_lista', 'segundos'];
export function guardar(db, tiendaId, eventos){
  const ins = db.prepare(`INSERT INTO eventos (${COLS.join(', ')}) VALUES (${COLS.map(() => '?').join(', ')})`);
  db.exec('BEGIN');
  for (const e of eventos){ e.tienda_id = tiendaId; ins.run(...COLS.map(c => e[c] ?? null)); }
  db.exec('COMMIT');
}

// Lee las vistas de resumen y arma el JSON del panel (arreglos alineados con "dias")
export function resumen(db, D){
  const id = D.tienda.id, dias = Array.from({ length: DIAS }, (_, i) => fechaDe(i)), ix = new Map(dias.map((d, i) => [d, i]));
  const ceros = () => new Array(DIAS).fill(0), q = sql => db.prepare(sql).all(id);
  const out = { version: 1, simulado: true, generado: HASTA, tienda: { id, nombre: D.tienda.nombre, formato: D.tienda.formato, ciudad: D.tienda.ciudad },
    dias, visitas: ceros(), rutas: ceros(), terminados: ceros(), metrosRuta: ceros(), metrosLista: ceros(),
    horas: { desde: HORA_ABRE, matriz: dias.map(() => new Array(HORA_CIERRA - HORA_ABRE + 1).fill(0)) },
    origen: Object.fromEntries(ORIGEN.map(([o]) => [o, ceros()])), sinResultado: [], lugares: [], noEncontrados: [], agregados: [],
    duracion: dias.map(() => new Array(13).fill(0)) };
  for (const f of q('SELECT * FROM resumen_diario WHERE tienda_id = ?')){
    const i = ix.get(f.dia); out.visitas[i] = f.visitas; out.rutas[i] = f.rutas; out.terminados[i] = f.terminados; out.metrosRuta[i] = f.metros_ruta; out.metrosLista[i] = f.metros_lista;
  }
  for (const f of q('SELECT * FROM visitas_por_hora WHERE tienda_id = ?')) out.horas.matriz[ix.get(f.dia)][f.hora - HORA_ABRE] = f.visitas;
  for (const f of q('SELECT * FROM visitas_por_origen WHERE tienda_id = ?')) out.origen[f.origen][ix.get(f.dia)] = f.visitas;
  for (const f of q('SELECT * FROM duracion_recorridos WHERE tienda_id = ?')) out.duracion[ix.get(f.dia)][f.tramo] = f.recorridos;
  const serie = (filas, clave, valor) => { const m = new Map(); for (const f of filas){ const k = clave(f); if (!m.has(k)) m.set(k, ceros()); m.get(k)[ix.get(f.dia)] += f[valor]; } return m; };
  const total = a => a.reduce((s, x) => s + x, 0);
  for (const [termino, a] of serie(q('SELECT * FROM busquedas_sin_resultado WHERE tienda_id = ?'), f => f.termino, 'veces')) out.sinResultado.push({ termino, dias: a });
  out.sinResultado.sort((a, b) => total(b.dias) - total(a.dias));
  const filas = q('SELECT * FROM paradas_por_lugar WHERE tienda_id = ?'), par = serie(filas, f => f.lugar, 'paradas'), no = serie(filas, f => f.lugar, 'no_encontrados');
  for (const [lugar, a] of par) out.lugares.push({ lugar, paradas: a, no: no.get(lugar) });
  out.lugares.sort((a, b) => a.lugar.localeCompare(b.lugar, 'es', { numeric: true }));
  for (const [k, a] of serie(q('SELECT * FROM no_encontrados WHERE tienda_id = ?'), f => f.producto_id + '|' + f.lugar, 'veces')){ const [producto, lugar] = k.split('|'); out.noEncontrados.push({ producto, lugar, dias: a }); }
  out.noEncontrados.sort((a, b) => total(b.dias) - total(a.dias)); out.noEncontrados.length = Math.min(out.noEncontrados.length, 30);
  const ag = q('SELECT * FROM productos_agregados WHERE tienda_id = ?'), li = serie(ag, f => f.producto_id, 'listas'), un = serie(ag, f => f.producto_id, 'unidades');
  for (const [producto, a] of li) out.agregados.push({ producto, listas: a, unidades: un.get(producto) });
  out.agregados.sort((a, b) => total(b.listas) - total(a.listas)); out.agregados.length = Math.min(out.agregados.length, 40);
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]){
  const conBase = process.argv.includes('--base');
  const archivo = conBase ? join(raiz, 'db', 'eventos-demo.sqlite') : ':memory:';
  if (conBase && existsSync(archivo)) rmSync(archivo);
  const db = await abrir(archivo);
  db.exec(esquema()); db.exec(semilla());
  const dir = join(raiz, 'sitio', 'panel', 'datos');
  mkdirSync(dir, { recursive: true });
  const ix = JSON.parse(leer('web/tiendas/index.json')).tiendas;
  ix.forEach((t, k) => {
    const D = JSON.parse(leer('web/' + t.archivo)), t0 = Date.now();
    const s = simular(D, 20261216 + k * 7919);
    guardar(db, D.tienda.id, s.eventos);
    const out = resumen(db, D);
    writeFileSync(join(dir, D.tienda.id + '.json'), JSON.stringify(out));
    console.log(`${D.tienda.nombre}: ${s.eventos.length.toLocaleString('es-CO')} eventos simulados, ${out.visitas.reduce((a, b) => a + b, 0).toLocaleString('es-CO')} visitas, ${Date.now() - t0} ms. Agotados: ${s.agotados.join(', ')}. Pasillos confusos: ${s.confusos.join(', ')}.`);
  });
  db.close();
  console.log('Listo: sitio/panel/datos/' + (conBase ? ' y db/eventos-demo.sqlite' : ''));
}
