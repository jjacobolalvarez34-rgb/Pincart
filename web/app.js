{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const fmt = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const money = n => fmt.format(n).replace(/\s/g, ' ');
const m = n => Math.round(n) + ' m';
const svgI = d => `<svg class="ic" viewBox="0 0 24 24">${d}</svg>`;
const I = {
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  left: '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  route: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>',
  right: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  expand: svgI('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  follow: svgI('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
  hide: svgI('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 15h18M9 9.5l3 3 3-3"/>'),
  show: svgI('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 15h18M9 12.5l3-3 3 3"/>'),
  logo: '<svg class="logo" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#0F6B45"/><path d="M17 36V13h8.5a7.5 7.5 0 0 1 0 15H17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="33" cy="35" r="3.6" fill="#B8E34A"/></svg>'
};

const ICONS = PincartIconos;   // web/iconos.js
// Color de cada familia de productos: [fondo, ícono]. El "tipo" viene en cada producto y sección (ver docs/DISENO.md).
const { DEPT, tono } = PincartColores;   // web/colores.js
const thumb = (p, size = '') => { const [b, c] = tono(p.tipo); return `<span class="th ${size}" style="--tb:${b};--tc:${c}" aria-hidden="true">${p.imagen ? `<img src="${esc(p.imagen)}" alt="">` : `<svg viewBox="0 0 24 24">${ICONS[p.icono] || ''}</svg>`}</span>`; };
let D, T, P = {}, list = [], qty = {}, done = new Set(), sortBy = 'aisle', R = null, s = -1, follow = true, sel = null;
const store = {
  get(){ try { const v = JSON.parse(localStorage.getItem('pincart-list:' + T.id) || '[]'); return Array.isArray(v) ? { list: v } : v; } catch(e){ return {}; } },
  set(){ try { localStorage.setItem('pincart-list:' + T.id, JSON.stringify({ list, qty, done: [...done] })); } catch(e){} }
};
const q = id => qty[id] || 1;

/* ---------- Física: resorte (damping ratio + response) ---------- */
function spring(from, to, { response = .4, damping = 1, velocity } = {}, onFrame, onDone){
  let x = from.slice(), v = velocity ? velocity.slice() : from.map(() => 0), id, last = performance.now();
  const k = (2 * Math.PI / response) ** 2, c = 4 * Math.PI * damping / response;
  const tick = now => {
    // el sello de rAF puede ser anterior a performance.now() del arranque: sin tiempo negativo (con CPU lenta daba viewBox negativos)
    const dt = Math.max(0, Math.min(.034, (now - last) / 1000)) / 4; last = Math.max(last, now);
    for (let n = 0; n < 4; n++) for (let i = 0; i < x.length; i++){ v[i] += (-k * (x[i] - to[i]) - c * v[i]) * dt; x[i] += v[i] * dt; }
    let rest = true;
    for (let i = 0; i < x.length; i++) if (Math.abs(v[i]) > .02 || Math.abs(x[i] - to[i]) > .02) rest = false;
    if (rest){ onFrame(to.slice()); onDone && onDone(); return; }
    onFrame(x); id = requestAnimationFrame(tick);
  };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}
const rubber = (o, dim, c = .55) => (o * dim * c) / (dim + c * Math.abs(o));
const project = (v, d = .998) => (v / 1000) * d / (1 - d);

/* ---------- Grafo de pasillos (web/motor-ruta.js) ---------- */
let MR = null;   // PincartMotor(T, P), se crea en init() cuando llegan los datos
const MED = PincartMedicion.crear();   // web/medicion.js: eventos anónimos, solo se envían si la persona acepta
const lugarDe = p => p.pasillo ? 'P' + p.pasillo : 'S' + p.seccion;
let rutaT0 = 0, finYa = false, busqT = 0;
const plan = (...a) => MR.plan(...a), toSteps = pl => MR.toSteps(pl), keyOf = p => MR.keyOf(p), lenPts = pts => MR.lenPts(pts);

/* ---------- Dirección: pasillo + tramo ---------- */
const secOf = id => T.secciones.find(x => x.id === id);
const aisleOf = n => T.pasillos.find(a => a.numero === +n);
const code = id => secOf(id).codigo;
function tramo(p){
  const z = p.pasillo ? aisleOf(p.pasillo) : secOf(p.seccion), dx = z.b[0] - z.a[0], dy = z.b[1] - z.a[1];
  const f = ((p.x - z.a[0]) * dx + (p.y - z.a[1]) * dy) / (dx * dx + dy * dy);   // 0 = lado de la entrada
  return 'ABCD'[Math.max(0, Math.min(3, Math.floor(f * 4)))];
}
const addr = p => p.pasillo ? `<span class="addr" title="Pasillo ${p.pasillo}, tramo ${tramo(p)}">${p.pasillo}<small>${tramo(p)}</small></span>` : `<span class="addr w" title="${esc(secOf(p.seccion).nombre)}, tramo ${tramo(p)}">${code(p.seccion)}<small>${tramo(p)}</small></span>`;
const addrSm = p => p.pasillo ? `<i class="addr sm">${p.pasillo}<small>${tramo(p)}</small></i>` : `<i class="addr sm w">${code(p.seccion)}<small>${tramo(p)}</small></i>`;
const addrText = p => (p.pasillo ? 'Pasillo ' + p.pasillo : secOf(p.seccion).nombre) + ', tramo ' + tramo(p);
function groups(items){
  const g = new Map();
  for (const p of items){ const k = keyOf(p); if (!g.has(k)) g.set(k, []); g.get(k).push(p); }
  const order = k => k[0] === 's' ? T.secciones.findIndex(x => x.id === k.slice(1)) : 1000 + +k.slice(1);
  return [...g.entries()].sort((a, b) => order(a[0]) - order(b[0]));
}
const ghead = (k, ps) => k[0] === 's' ? `<div class="gh" id="g-${k}"><b>${esc(secOf(k.slice(1)).nombre)}</b><span>Sección</span></div>` : `<div class="gh" id="g-${k}"><span>Pasillo ${k.slice(1)}</span><b>${esc(aisleOf(k.slice(1)).categoria)}</b></div>`;

/* ---------- Mapa ---------- */
// Color de una góndola: el de lo que vende el pasillo que tiene al lado (se reconoce de lejos, igual que en 3D).
let tipoPas = null;
function tipoGondola(g){
  if (!tipoPas){ tipoPas = new Map(); for (const p of D.productos) if (p.pasillo && !tipoPas.has(p.pasillo)) tipoPas.set(p.pasillo, p.tipo); }
  const v = g.h > g.w, cx = g.x + g.w / 2, cy = g.y + g.h / 2;
  let mejor = null, dm = 1e9;
  for (const a of T.pasillos){
    const ax = (a.a[0] + a.b[0]) / 2, ay = (a.a[1] + a.b[1]) / 2;
    const paralelo = v ? Math.abs(a.a[0] - a.b[0]) < .01 : Math.abs(a.a[1] - a.b[1]) < .01;
    const dentro = v ? ay > g.y && ay < g.y + g.h : ax > g.x && ax < g.x + g.w;
    const d = v ? Math.abs(ax - cx) : Math.abs(ay - cy);
    if (paralelo && dentro && d < dm && d < 7){ dm = d; mejor = a; }
  }
  return mejor ? tipoPas.get(mejor.numero) : null;
}
function mapSVG(){
  const d = T.entrada.puerta;
  let o = `<rect class="floor" x="0" y="0" width="${T.ancho}" height="${T.alto}" rx="1.5"/>`;
  o += `<line class="door" x1="${d.x1}" y1="${d.y1}" x2="${d.x2}" y2="${d.y2}"/>`;
  for (const c of T.secciones) o += `<rect class="sec" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="1" style="fill:${tono(c.tipo)[0]}"/>`;
  for (const g of T.gondolas){ const t = tipoGondola(g), c = t ? tono(t) : null;
    o += `<rect class="gon" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx=".5"${c ? ` style="fill:${c[0]};stroke:${c[1]}"` : ''}/>`; }
  for (const a of T.pasillos){
    const L = Math.hypot(a.b[0] - a.a[0], a.b[1] - a.a[1]), ux = (a.b[0] - a.a[0]) / L, uy = (a.b[1] - a.a[1]) / L;
    for (const [px, py, k] of [[a.a[0], a.a[1], -1], [a.b[0], a.b[1], 1]]){
      const x = px + ux * k * 3.8, y = py + uy * k * 3.8;
      o += `<g><rect class="anum" x="${x - 2.6}" y="${y - 2.5}" width="5.2" height="5" rx="1"/><text x="${x}" y="${y + .1}" text-anchor="middle" dominant-baseline="central">${a.numero}</text></g>`;
    }
  }
  const z = T.cajas.zona, n = T.cajas.cantidad, hz = z.w >= z.h, L = hz ? z.w : z.h, w = Math.min(6, L / n * .6), gap = n > 1 ? (L - n * w) / (n - 1) : 0;
  for (let i = 0; i < n; i++) o += hz ? `<rect class="caja" x="${z.x + i * (w + gap)}" y="${z.y}" width="${w}" height="${z.h}" rx=".6"/>` : `<rect class="caja" x="${z.x}" y="${z.y + i * (w + gap)}" width="${z.w}" height="${w}" rx=".6"/>`;
  // Rótulos: tamaño fijo en pantalla (sirven igual en una tienda pequeña y en un hipermercado)
  const tag = (x, y, t, rot = 0, max = 0) => `<g class="tag mk" data-max="${max}" style="transform:translate(${x}px,${y}px) scale(calc(var(--k) * var(--s, 1)))"><text text-anchor="middle" dominant-baseline="central"${rot ? ' transform="rotate(-90)"' : ''}>${esc(t)}</text></g>`;
  for (const c of T.secciones){ const v = c.h > c.w * 1.6; o += tag(c.x + c.w / 2, c.y + c.h / 2, c.nombre, v, (v ? c.h : c.w) - 2); }
  o += tag(z.x + z.w / 2, z.y + z.h / 2, 'Cajas', 0, Math.max(z.w, z.h));
  o += tag((d.x1 + d.x2) / 2 + (d.y1 === d.y2 ? 0 : d.x1 < T.ancho / 2 ? 5 : -5), (d.y1 + d.y2) / 2 + (d.y1 === d.y2 ? (d.y1 > T.alto / 2 ? -3.5 : 3.5) : 0), 'Entrada');
  return o;
}
// Globo con texto de tamaño fijo en pantalla, apuntando a un punto del plano (encima de él)
const globo = (x, y, t, cls) => { const w = Math.round(t.length * 7.1 + 22);
  return `<g class="globo mk ${cls}" ${at(x, y)}><g class="gb"><rect x="${-w / 2}" y="-50" width="${w}" height="28" rx="14"/><path d="M-6 -22.5h12l-6 7z"/><text y="-36">${esc(t)}</text></g></g>`; };
const toD = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('');
// Los rótulos de sección miden 12 px en pantalla; si su sección se ve más pequeña, se encogen o se ocultan.
function fitTags(svg, k){
  for (const g of svg.querySelectorAll('.tag[data-max]')){
    const max = +g.dataset.max; if (!max) continue;
    const t = g.firstChild, w = g._w || (g._w = t.getComputedTextLength() || 1);
    const sc = Math.min(1, max / k / w);
    g.style.setProperty('--s', sc.toFixed(3)); g.classList.toggle('off', sc < .75);
  }
}
// top: píxeles de arriba tapados por botones flotantes; el encuadre los deja libres.
function MapView(el, top = 0){
  let vb = [-3, -3, 106, 146], stop = () => {};
  const fit = (x, y, w, h) => {
    const H = Math.max(1, el.clientHeight - top), ar = el.clientWidth / H;
    if (w / h > ar){ const nh = w / ar; y -= (nh - h) / 2; h = nh; } else { const nw = h * ar; x -= (nw - w) / 2; w = nw; }
    const extra = top * h / H;
    return [x, y - extra, w, h + extra];
  };
  return {
    fit, all: () => fit(-3, -3, T.ancho + 6, T.alto + 6),
    around(pts, min = 58){
      if (!pts.length) return fit(-3, -3, T.ancho + 6, T.alto + 6);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const w = Math.max(min, x1 - x0 + 22), h = Math.max(min, y1 - y0 + 22);
      return fit((x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h);
    },
    draw(inner){ el.innerHTML = `<svg viewBox="${vb.map(n => n.toFixed(2)).join(' ')}" preserveAspectRatio="xMidYMid meet" style="--k:${(vb[2] / Math.max(1, el.clientWidth)).toFixed(4)}">${mapSVG()}${inner}</svg>`; fitTags(el.firstChild, vb[2] / Math.max(1, el.clientWidth)); },
    move(t, instant){
      stop(); const svg = el.querySelector('svg'); if (!svg) return;
      const set = x => { vb = x; svg.setAttribute('viewBox', x.map(n => n.toFixed(2)).join(' ')); svg.style.setProperty('--k', (x[2] / Math.max(1, el.clientWidth)).toFixed(4)); fitTags(svg, x[2] / Math.max(1, el.clientWidth)); };
      if (instant) return set(t);
      stop = spring(vb, t, { response: .55, damping: 1 }, set);
    },
    set(t){ stop(); vb = t; },
    margen(t){ top = t; }
  };
}
const at = (x, y, z = 1) => `style="transform:translate(${x}px,${y}px) scale(calc(var(--k) * ${z}))"`;
const pin = (p, cls = '', i = 0) => `<g class="pin mk ${cls}" data-id="${p.id}" ${at(p.x, p.y, cls === 'sel' ? 1.25 : 1)}><circle r="16" cy="-14" fill="transparent" style="cursor:pointer"/><g class="cae" style="--i:${Math.min(i, 14)}"><path d="M0 0c-6-8-10-12.5-10-17.5a10 10 0 0 1 20 0c0 5-4 9.5-10 17.5z"/><circle cy="-17.5" r="4"/></g></g>`;
function heroMap(){
  const pl = plan(D.listas[0].productos, T.entrada);
  $('#heroMap').innerHTML = `<svg class="plano" viewBox="-2 -2 ${T.ancho + 4} ${T.alto + 4}">${mapSVG()}<path class="r-all" id="heroPath" d="${pl.legs.map(toD).join('')}"/></svg>`;
  const p = $('#heroPath'); p.style.setProperty('--len', p.getTotalLength());
}

/* ---------- Buscar ---------- */
function control(p){
  if (!list.includes(p.id)) return `<button class="add" data-add="${p.id}" aria-label="Agregar ${esc(p.nombre)}">${I.plus}</button>`;
  const n = q(p.id);
  return `<div class="qty"><button data-dec="${p.id}" aria-label="${n > 1 ? 'Quitar una unidad de' : 'Quitar'} ${esc(p.nombre)}">${I.minus}</button><output>${n}</output><button data-inc="${p.id}" aria-label="Agregar una unidad de ${esc(p.nombre)}">${I.plus}</button></div>`;
}
const priceOf = p => list.includes(p.id) && q(p.id) > 1 ? `${money(p.precio * q(p.id))} (${money(p.precio)} c/u)` : money(p.precio);
const srow = p => `<li class="row">${thumb(p)}<div class="t"><b>${esc(p.nombre)}</b><span>${addrSm(p)}${priceOf(p)}</span></div>${control(p)}</li>`;
function renderSearch(){
  const q = $('#q').value.trim(), term = norm(q);
  $('#pSearch').classList.toggle('conQ', !!term);
  const items = D.productos.filter(p => !term || PincartBusqueda.coincide(p, q, p.seccion ? secOf(p.seccion).nombre : ''));
  $('#savedWrap').hidden = !!term;
  clearTimeout(busqT); if (term) busqT = setTimeout(() => MED.busqueda($('#q').value, items.length), 1500);
  if (!items.length){ $('#cat').innerHTML = `<div class="empty"><b>No encontramos “${esc($('#q').value)}”</b>Pruebe con otra palabra o toque una de las sugerencias.${MED.permiso() === 'si' ? '<span class="aviso">Le avisamos a la tienda que lo busca.</span>' : MED.permiso() === null ? '<span class="aviso">Si comparte sus datos de uso, le avisamos a la tienda que lo busca.</span>' : ''}</div>`; return; }
  $('#cat').innerHTML = (term ? `<div class="gh"><span>${items.length === 1 ? '1 resultado' : items.length + ' resultados'}</span></div>` : '') +
    groups(items).map(([k, ps]) => ghead(k, ps) + `<ul class="rows">${ps.map(srow).join('')}</ul>`).join('');
}

/* ---------- Mi lista ---------- */
function lrow(p){
  const d = done.has(p.id);
  return `<li class="row ${d ? 'done' : ''}"><button class="chk" data-chk="${p.id}" aria-pressed="${d}" aria-label="${d ? 'Desmarcar' : 'Marcar'} ${esc(p.nombre)}">${d ? I.check : ''}</button>${thumb(p, 's')}<button class="t" data-show="${p.id}" aria-label="Ver ${esc(p.nombre)} en el mapa"><b>${esc(p.nombre)}${q(p.id) > 1 ? ' ×' + q(p.id) : ''}</b><span>${addrSm(p)}${money(p.precio * q(p.id))}</span></button>${control(p)}</li>`;
}
function renderList(){
  const items = list.map(id => P[id]);
  $('#listMeta').textContent = items.length ? `${items.length === 1 ? '1 producto' : items.length + ' productos'}${done.size ? ', ' + done.size + ' marcados' : ''}. Toque uno para verlo en el mapa.` : '';
  $('#sortAisle').setAttribute('aria-pressed', sortBy === 'aisle'); $('#sortAdded').setAttribute('aria-pressed', sortBy === 'added');
  $('#mine').innerHTML = !items.length
    ? `<div class="empty"><b>Su lista está vacía</b>Busque productos o cargue una lista guardada.<br><button class="btn" data-go="search">Buscar productos</button></div>`
    : sortBy === 'aisle' ? groups(items).map(([k, ps]) => ghead(k, ps) + `<ul class="rows">${ps.map(lrow).join('')}</ul>`).join('')
    : `<ul class="rows">${items.map(lrow).join('')}</ul>`;
}

/* ---------- Mapa de la lista ---------- */
let AM;
function renderMapTab(focus){
  const items = list.map(id => P[id]);
  $('#legend').textContent = items.length ? `${items.length === 1 ? '1 producto' : items.length + ' productos'} de su lista` : 'Su lista está vacía';
  AM.draw(items.filter(p => p.id !== sel).map((p, i) => pin(p, done.has(p.id) ? 'done' : '', i)).join('') + (sel && P[sel] ? pin(P[sel], 'sel') : ''));
  const card = $('#pcard');
  if (sel && P[sel]){
    const p = P[sel];
    card.hidden = false;
    card.innerHTML = `${thumb(p, 'l')}<div class="t"><b>${esc(p.nombre)}${q(p.id) > 1 ? ' ×' + q(p.id) : ''}</b><span>${addrSm(p)}${addrText(p)}</span><span>${money(p.precio * q(p.id))}</span></div><button class="chk" data-chk="${p.id}" aria-label="${done.has(p.id) ? 'Desmarcar' : 'Marcar'} ${esc(p.nombre)}" style="${done.has(p.id) ? 'background:var(--g);box-shadow:none' : ''}">${done.has(p.id) ? I.check : ''}</button>`;
  } else card.hidden = true;
  if (focus) AM.move(sel ? AM.around([[P[sel].x, P[sel].y]], 72) : AM.around(items.map(p => [p.x, p.y]), 80));
}

/* ---------- Pestañas ---------- */
let tabNow = 'search';
function tab(t, opts = {}){
  tabNow = t;
  nueva({ search: '#pSearch', list: '#pList', map: '#pMap' }[t]);
  for (const [id, pane] of [['search', '#pSearch'], ['list', '#pList'], ['map', '#pMap']]){
    $(pane).hidden = id !== t;
    $('#t' + id[0].toUpperCase() + id.slice(1)).setAttribute('aria-selected', id === t);
  }
  if (t === 'search') renderSearch();
  if (t === 'list') renderList();
  if (t === 'map'){ if (!opts.keepSel) sel = null; requestAnimationFrame(() => { AM.set(AM.all()); renderMapTab(true); }); }
}
const total = () => list.reduce((a, id) => a + P[id].precio * q(id), 0);
function sync(){
  store.set();
  document.querySelectorAll('.nueva').forEach(e => e.classList.remove('nueva'));
  const nAnt = +$('#badge').textContent || 0;
  $('#sum').textContent = money(total());
  $('#cnt').textContent = list.length === 1 ? '1 producto' : list.length + ' productos';
  $('#badge').hidden = !list.length; $('#badge').textContent = list.length;
  if (list.length !== nAnt) late($('#badge'), 'bump');
  $('#build').setAttribute('aria-disabled', !list.length);   // se ve apagado, pero al tocarlo explica qué falta
  if (tabNow === 'search') renderSearch(); else if (tabNow === 'list') renderList(); else renderMapTab(false);
}
let toastT, undo = null, barW = '0%';
// Reinicia una animación de una sola vez sobre un elemento recién pintado.
function late(el, cls){ if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); const fin = e => { if (e.target !== el) return; el.classList.remove(cls); el.removeEventListener('animationend', fin); }; el.addEventListener('animationend', fin); }
// Marca un panel como recién abierto: sus filas entran escalonadas una sola vez.
function nueva(sel){ const el = $(sel); if (!el) return; el.classList.remove('nueva'); void el.offsetWidth; el.classList.add('nueva'); clearTimeout(nueva.t); nueva.t = setTimeout(() => el.classList.remove('nueva'), 900); }
function toast(msg, before){
  undo = before; $('#toastMsg').textContent = msg; $('#undo').hidden = !before; $('#toast').classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => $('#toast').classList.remove('on'), 4500);
}
const snap = () => ({ list: list.slice(), qty: { ...qty }, done: new Set(done) });
function onClick(e){
  const t = e.target.closest('button'); if (!t) return;
  const d = t.dataset;
  if (d.go) return tab(d.go);
  if (d.show){ sel = d.show; return tab('map', { keepSel: true }); }
  if (d.chk){ const ya = done.has(d.chk); ya ? done.delete(d.chk) : done.add(d.chk); sync(); if (!ya) late($(`[data-chk="${d.chk}"]`), 'pop'); return; }
  if (d.add){ list.push(d.add); qty[d.add] = 1; MED.agregar(d.add, 1); }
  else if (d.inc) qty[d.inc] = q(d.inc) + 1;
  else if (d.dec){
    if (q(d.dec) > 1) qty[d.dec] = q(d.dec) - 1;
    else { const b = snap(); list = list.filter(x => x !== d.dec); delete qty[d.dec]; done.delete(d.dec); if (sel === d.dec) sel = null; toast(`Quitó ${P[d.dec].nombre}`, b); }
  } else return;
  sync();
  const id = d.add || d.inc || d.dec, c = id && $(`[data-inc="${id}"]`);
  if (c) d.add ? late(c.parentNode, 'pop') : late(c.parentNode.querySelector('output'), d.inc ? 'sube1' : 'baja1');
}

/* ---------- Recorrido ---------- */
let RM;
const pend = st => st.items.filter(p => p.st === 'pend');
const remaining = () => R.steps.slice(Math.max(0, s)).reduce((a, st) => a + st.len, 0) + R.final.len;
const itemsAll = () => R.steps.flatMap(st => st.items);
const nameQ = p => esc(p.nombre) + (q(p.id) > 1 ? ` ×${q(p.id)}` : '');
const stopName = st => st.key[0] === 's' ? secOf(st.key.slice(1)).nombre : 'Pasillo ' + st.key.slice(1);
const stopSub = st => st.key[0] === 's' ? 'Sección' : aisleOf(st.key.slice(1)).categoria;
function say(t){ $('#say').textContent = t; }
function moveMap(){
  if (!R) return;
  const n = R.steps.length;
  RM.margen(follow && s >= 0 ? 112 : 64);   // con el globo "Vaya aquí" encima de la parada hace falta más aire arriba
  if (!follow || s < 0) return RM.move(RM.all());
  RM.move(RM.around(s < n ? [...R.steps[s].path, ...R.steps[s].items.map(p => [p.x, p.y])] : R.final.path));
}
function drawRoute(){
  const started = s >= 0, n = R.steps.length;
  let o = '';
  R.steps.forEach((st, i) => {
    if (!started || i > s) o += `<path class="r-all" d="${toD(st.path)}"${started ? '' : ' style="opacity:.75"'}/>`;
    else if (i < s) o += `<path class="r-done" d="${toD(st.path)}"/>`;
  });
  const fin = toD(R.final.path);
  o += s === n ? `<path class="r-now" d="${fin}"/>` : `<path class="r-all" d="${fin}"${started ? '' : ' style="opacity:.75"'}/>`;
  if (started && s < n) o += `<path class="r-now" d="${toD(R.steps[s].path)}"/>`;
  const ahora = started ? (s < n ? R.steps[s].path : R.final.path) : null;
  if (ahora && ahora.length > 1) o += `<path class="r-flow" d="${toD(ahora)}"/>`;
  R.steps.forEach((st, i) => st.items.forEach(p => {
    const cls = p.st === 'ok' ? 'done' : p.st === 'skip' ? 'skip' : started && i === s ? 'now' : '';
    if (cls === 'now') o += `<g class="mk" ${at(p.x, p.y)}><circle class="pulse" r="11"/></g>`;
    o += `<g class="stop mk ${cls}" ${at(p.x, p.y)}><circle r="11"/><text y="1">${i + 1}</text></g>`;
  }));
  if (started){
    const a = s < n ? R.steps[s].path[0] : R.final.path[0];
    if (a) o += `<g class="mk" ${at(a[0], a[1])}><circle class="you" r="8"/></g>` + globo(a[0], a[1], 'Usted está aquí', 'yo');
    if (s < n){ const st = R.steps[s], xs = st.items.map(p => p.x), ys = st.items.map(p => p.y);
      o += globo(Math.min(...xs) + (Math.max(...xs) - Math.min(...xs)) / 2, Math.min(...ys), 'Vaya aquí · ' + stopName(st), 'va'); }
    else { const z = T.cajas.zona; o += globo(z.x + z.w / 2, z.y, 'Vaya a las cajas', 'va'); }
  }
  RM.draw(o);
  if (G) G.ruta(R, s);
  // el lector de pantalla oye el mapa como el paso actual, no como una imagen sin más
  const lee = !started ? `Mapa de la tienda con su ruta de ${n === 1 ? "1 parada" : n + " paradas"}` : s < n ? `Usted está aquí. Vaya a ${stopName(R.steps[s])}, a ${m(R.steps[s].items[0].legLen)}` : "Usted está aquí. Vaya a las cajas";
  $("#map").setAttribute("aria-label", lee); $("#g3d").setAttribute("aria-label", lee + ", en 3D");
}
function renderCard(){
  const c = $('#card'), n = R.steps.length, all = itemsAll();
  if (s < 0){
    const mins = Math.max(1, Math.round((R.total / .8 + all.length * 20) / 60)), saved = R.naive - R.total;
    c.innerHTML = `<div class="sum"><h2>Su ruta está lista</h2><p>${n === 1 ? '1 parada' : n + ' paradas'} de la entrada a las cajas. Los productos de un mismo pasillo van juntos.</p></div>
      <p class="facts">${all.length === 1 ? '1 producto' : all.length + ' productos'}<span>·</span>${m(R.total)}<span>·</span>unos ${mins} min</p>
      ${saved > 1 ? `<p class="gain">${I.route}<span>En el orden de su lista serían <b>${m(R.naive)}</b>. Esta ruta le ahorra ${m(saved)}.</span></p>` : ''}
      <div class="sum"><p>Total estimado <b>${money(total())}</b></p></div>
      <div class="acts"><button class="btn w" id="start">Empezar recorrido</button></div>`;
    say(`Su ruta está lista: ${all.length} productos en ${n} paradas, ${m(R.total)}.`);
  } else if (s < n){
    const st = R.steps[s], pn = pend(st).length;
    const main = pn === 0 ? 'Siguiente parada' : st.items.length === 1 || pn === 1 ? 'Ya lo tengo' : `Ya tengo los ${pn}`;
    const big = st.key[0] === 's' ? `<span class="addr w">${code(st.key.slice(1))}</span>` : `<span class="addr">${st.key.slice(1)}</span>`;
    c.innerHTML = `<div class="meta"><span>Parada ${s + 1} de ${n}</span><span>Faltan ${m(remaining())}</span></div>
      <div class="bar" role="progressbar" aria-label="Avance del recorrido" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${s}"><i style="width:${(s / n) * 100}%"></i></div>
      <div class="stopH">${big}<div><p>Siguiente, a ${m(st.items[0].legLen)}</p><h2>${esc(stopName(st))}</h2><p>${esc(stopSub(st))}</p></div></div>
      ${R.notice ? `<p class="notice">${esc(R.notice)}</p>` : ''}
      <ul class="picks">${st.items.map((p, i) => `<li class="pick ${p.st === 'ok' ? 'done' : p.st}">
        <button class="chk" data-t="${i}" aria-pressed="${p.st === 'ok'}" aria-label="${p.st === 'ok' ? 'Desmarcar' : 'Marcar'} ${esc(p.nombre)}" ${p.st === 'skip' ? 'disabled' : ''}>${p.st === 'ok' ? I.check : ''}</button>
        ${thumb(p, 's')}<div class="t"><b>${nameQ(p)}</b><span class="sd">${p.st === 'skip' ? 'No lo encontró' : (p.side === 'izquierdo' ? I.left : I.right) + `<span><strong>Tramo ${tramo(p)}</strong> · ${p.side === 'izquierdo' ? 'izquierda' : 'derecha'}</span>`}</span></div>
        ${p.st === 'pend' ? `<button class="nf" data-nf="${i}">No lo encontré</button>` : ''}
      </li>`).join('')}</ul>
      <div class="acts">${s > 0 ? '<button class="btn sec" id="prev">Atrás</button>' : ''}<button class="btn" id="got">${main}</button></div>`;
    const bi = c.querySelector('.bar i'), w = bi.style.width; bi.style.width = barW; barW = w;
    requestAnimationFrame(() => requestAnimationFrame(() => { bi.style.width = w; }));
    say(`Siguiente: ${stopName(st)}. ` + pend(st).map(p => `${p.nombre}, tramo ${tramo(p)}, lado ${p.side}`).join('; ') + '.');
  } else {
    const ok = all.filter(p => p.st === 'ok');
    const missU = [...new Map(all.filter(p => p.st === 'skip' && !ok.some(x => x.id === p.id)).map(p => [p.id, p])).values()];
    c.innerHTML = `<div class="sum"><div style="width:44px;height:44px;border-radius:50%;background:var(--g);display:grid;place-items:center;margin-bottom:10px">${I.check.replace('<svg', '<svg style="width:24px;height:24px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round"')}</div><h2>Todo listo, diríjase a las cajas.</h2><p>Las cajas quedan a ${m(R.final.len)}.</p></div>
      <p class="facts">${ok.length === 1 ? '1 recogido' : ok.length + ' recogidos'}${missU.length ? `<span>·</span>${missU.length === 1 ? '1 no encontrado' : missU.length + ' no encontrados'}` : ''}<span>·</span>${m(R.total)}</p>
      <div class="sum"><p>Total estimado <b>${money(ok.reduce((a, p) => a + p.precio * q(p.id), 0))}</b>.${missU.length ? ' No encontró: ' + missU.map(p => esc(p.nombre)).join(', ') + '. Puede preguntar en la caja.' : ''}</p></div>
      ${preguntaCompartir()}
      <div class="acts"><button class="btn sec" id="prev">Atrás</button><button class="btn" id="again">Nueva compra</button></div>`;
    say('Todo listo, diríjase a las cajas.');
  }
  renderStops(); renderPill();
  requestAnimationFrame(layoutSheet);
}
function renderStops(){
  $('#stops').innerHTML = `<ul class="dir">${R.steps.map((st, i) => `<li class="${s < 0 ? '' : i < s ? 'done' : i === s ? 'now' : ''}">${st.key[0] === 's' ? `<span class="addr w">${code(st.key.slice(1))}</span>` : `<span class="addr">${st.key.slice(1)}</span>`}<div class="t"><b>${i + 1}. ${esc(stopName(st))}</b><span>${st.items.map(p => nameQ(p) + (p.st === 'skip' ? ' (no encontrado)' : '')).join(', ')}</span></div></li>`).join('')}<li class="${s >= R.steps.length ? 'now' : ''}"><span class="addr w">$</span><div class="t"><b>Cajas</b><span>${m(R.final.len)} desde la última parada</span></div></li></ul>`;
}
function renderPill(){
  const n = R.steps.length, got = $('#pillGot');
  got.hidden = s >= n;
  if (s < 0){ $('#pillSmall').textContent = `Su ruta: ${n} paradas, ${m(R.total)}`; $('#pillName').textContent = 'Toque para ver la guía'; got.textContent = 'Empezar'; }
  else if (s < n){ const st = R.steps[s]; $('#pillSmall').textContent = `Parada ${s + 1} de ${n}, ${stopName(st)}`; $('#pillName').textContent = pend(st).map(p => `${p.nombre} (${tramo(p)}, ${p.side})`).join(', ') || 'Parada completa'; got.textContent = pend(st).length > 1 ? 'Ya tengo todo' : 'Ya lo tengo'; }
  else { $('#pillSmall').textContent = 'Recorrido terminado'; $('#pillName').textContent = 'Todo listo, diríjase a las cajas'; }
}
// Se pregunta una sola vez, al terminar: es cuando la persona ya vio para qué sirve
function preguntaCompartir(){
  if (MED.permiso() !== null) return '';
  return `<div class="compartir" id="compartir"><p><b>¿Comparte este recorrido con la tienda?</b>Así saben qué buscan sus clientes y no encuentran. Sin su nombre ni su ubicación.</p>
    <div class="dosb"><button class="btn sec" data-compartir="no">No, gracias</button><button class="btn" data-compartir="si">Compartir</button></div>
    <button class="link" data-privacidad>Qué se comparte</button></div>`;
}
function responderCompartir(v){
  MED.fijar(v);
  const c = $('#compartir'); if (!c) return;
  c.classList.add('hecho');
  c.innerHTML = `<p>${v === 'si' ? 'Gracias. Puede cambiarlo cuando quiera en Datos y privacidad.' : 'Listo, no se compartió nada y se borró de su celular.'}</p>`;
  late(c, 'pop');
  requestAnimationFrame(layoutSheet);
}
function go(n){
  const antes = s; s = Math.max(-1, Math.min(R.steps.length, n)); R.notice = '';
  if (s >= R.steps.length && !finYa){ finYa = true; MED.fin(R.total, (Date.now() - rutaT0) / 1000); }
  drawRoute(); renderCard(); moveMap(); zoomIcon();
  if (s !== antes){ const c = $('#card'); c.style.setProperty('--dx', s > antes ? '18px' : '-18px'); late(c, 'paso'); }
}
function collectAll(){
  if (s < 0 || s >= R.steps.length) return;
  pend(R.steps[s]).forEach(p => { p.st = 'ok'; done.add(p.id); MED.parada(p.id, lugarDe(p), 'encontrado'); });
  store.set();
  try { navigator.vibrate && navigator.vibrate(12); } catch(_){}
  go(s + 1);
}
function toggle(i){
  const p = R.steps[s].items[i]; if (p.st === 'skip') return;
  p.st = p.st === 'ok' ? 'pend' : 'ok'; p.st === 'ok' ? done.add(p.id) : done.delete(p.id); store.set();
  if (p.st === 'ok') MED.parada(p.id, lugarDe(p), 'encontrado');
  drawRoute(); renderCard();
  if (p.st === 'ok') late($(`#card [data-t="${i}"]`), 'pop');
}
function notFound(i){
  const st = R.steps[s], p = st.items[i];
  p.st = 'skip'; MED.parada(p.id, lugarDe(p), 'no_encontrado');
  const later = R.steps.slice(s + 1).flatMap(x => x.items).filter(x => x.st === 'pend');
  const firstTime = !p.tail;
  const tail = [...later.filter(x => x.tail).map(x => x.id), ...(firstTime ? [p.id] : [])];
  const pl = plan(later.filter(x => !x.tail).map(x => x.id), { x: p.x, y: p.y }, tail), nx = toSteps(pl);
  R.steps = R.steps.slice(0, s + 1).concat(nx.steps); R.final = nx.final;
  R.notice = firstTime ? `${p.nombre} quedó al final de la ruta. Ruta recalculada: faltan ${m(remaining())}.` : `${p.nombre} queda como no encontrado.`;
  drawRoute(); renderCard(); moveMap();
}
function zoomIcon(){ const z = $('#zoom'), t = follow ? 'Ver toda la tienda' : 'Seguir mi paso'; z.innerHTML = follow ? I.expand : I.follow; z.setAttribute('aria-label', t); z.title = t; }

/* ---------- Ubicación (web/ubicacion.js) ---------- */
// aqui: el último letrero leído (QR del pasillo o, más adelante, un beacon). La ruta arranca desde ahí y no desde la entrada.
let UB = null, aqui = null;
const enLugar = e => e.replace(/^Pasillo/, 'el pasillo');   // "Usted está en el pasillo 3"
function ubicarAlAbrir(){
  UB = PincartUbicacion.crear(T);
  const c = new URLSearchParams(location.search).get('aqui');
  aqui = c ? UB.desdeCodigo(c) : null;
  if (aqui) MED.ubicacion(aqui.codigo);
}
// Lo llama el lector de QR o los beacons a mitad de camino: rehace lo que falta desde ese punto.
function reubicar(pos){
  if (!pos || pos.otraTienda) return false;
  aqui = pos; avisoRed(DATOS.estado()); MED.ubicacion(pos.codigo);
  if (!$('#route').classList.contains('on') || !R || s < 0 || s >= R.steps.length) return true;
  const pend = R.steps.slice(s).flatMap(x => x.items).filter(x => x.st === 'pend');
  const pl = plan(pend.filter(x => !x.tail).map(x => x.id), pos, pend.filter(x => x.tail).map(x => x.id)), nx = toSteps(pl);
  const hechos = R.steps[s].items.filter(x => x.st !== 'pend');
  const antes = R.steps.slice(0, s).concat(hechos.length ? [{ ...R.steps[s], items: hechos }] : []);
  R.steps = antes.concat(nx.steps); R.final = nx.final; s = antes.length;
  R.notice = `Usted está en ${enLugar(pos.etiqueta)}. Ruta recalculada desde aquí: faltan ${m(remaining())}.`;
  drawRoute(); renderCard(); moveMap(); say(R.notice);
  return true;
}
addEventListener('pincart:aqui', e => leido(e.detail));
// Texto de un QR (lector de la app o evento externo) -> ubicación, con una respuesta clara en cada caso
function leido(texto){
  const pos = UB && UB.desdeTexto(texto);
  if (!pos){ toast('Ese código no es de un letrero de Pincart.'); return false; }
  if (pos.otraTienda){ toast('Ese letrero es de otra tienda. Cámbiela en la bienvenida.'); return false; }
  reubicar(pos);
  if (!$('#route').classList.contains('on') || !R || s < 0 || s >= R.steps.length) toast(`Usted está en ${enLugar(pos.etiqueta)}. Su ruta arrancará desde aquí.`);
  return true;
}
/* ---------- Lector de letreros (web/lector.js) ---------- */
function leerLetrero(){
  PincartLector.leer().then(r => {
    if (r.texto) leido(r.texto);
    else if (r.sinLector) toast('Este navegador no lee códigos. Abra la cámara de su celular y apunte al letrero: el enlace abre Pincart en ese pasillo.');
    else if (r.error === 'permiso') toast('Pincart necesita la cámara para leer el letrero. Permítala en los ajustes del navegador.');
    else if (r.error) toast('No se pudo abrir la cámara. Intente de nuevo.');
  });
}

/* ---------- Inicio ---------- */
// La animación del logo dura lo que tarda en estar lista la app, con un mínimo para que se alcance a ver (0,75 s)
const inicioT0 = performance.now();
function quitarInicio(){ const el = $('#inicio'); if (!el) return; setTimeout(() => { el.classList.add('fuera'); setTimeout(() => el.remove(), 400); }, Math.max(0, 750 - (performance.now() - inicioT0))); }
setTimeout(quitarInicio, 4000);   // por si algo falla al arrancar: nunca se queda tapando la app

/* ---------- Vistas ---------- */
function show(v){ for (const x of document.querySelectorAll('.view')) x.classList.toggle('on', x.id === v); }
function openRoute(){
  const ids = list.filter(id => !done.has(id)).length ? list.filter(id => !done.has(id)) : list;
  const pl = plan(ids, aqui || T.entrada), st = toSteps(pl);
  R = { ...st, total: pl.total, nn: pl.nn, naive: pl.naive, notice: '' };
  MED.ruta(pl.total, pl.naive); rutaT0 = Date.now(); finYa = false;
  s = -1; follow = true; sheetState = 'peek'; $('#route').classList.remove('solo'); hideIcon();
  show('route');
  RM.set(RM.all());
  go(-1);
  pintarVista();
  if (vista3d && hayWebGL) verVista(true);
}
/* ---------- Panel: abierto, asomado u oculto ---------- */
// Hoja al costado solo en celulares y tabletas en horizontal; en computador la app va en el marco de celular
const sideMQ = matchMedia('(orientation: landscape) and (min-width: 600px) and (max-width: 719px), (orientation: landscape) and (min-width: 600px) and (max-height: 599px)');
let ty = 0, stopSheet = () => {}, sheetState = 'peek';
const sheet = () => $('#sheet');
const peekTy = () => sheet().offsetHeight - $('#head').offsetHeight;
const hidTy = () => sheet().offsetHeight + 24;
function setTy(v){ ty = v; sheet().style.transform = `translateY(${v}px)`; }
function hideIcon(){ const h = sheetState === 'hidden', b = $('#hide'); b.innerHTML = h ? I.show : I.hide; b.setAttribute('aria-label', h ? 'Mostrar la guía' : 'Ocultar la guía y ver solo el mapa'); b.title = h ? 'Mostrar guía' : 'Solo mapa'; }
function vars(){
  const route = $('#route'), hidden = sheetState === 'hidden';
  if (sideMQ.matches){ route.style.setProperty('--panel', hidden ? '0px' : sheet().offsetWidth + 'px'); route.style.setProperty('--peek', '0px'); }
  else { route.style.setProperty('--panel', '0px'); route.style.setProperty('--peek', hidden ? '0px' : $('#head').offsetHeight + 'px'); }
}
function setSheet(state, velocity = 0, bounce = false){
  const was = sheetState; sheetState = state; stopSheet();
  $('#route').classList.toggle('solo', state === 'hidden'); hideIcon(); vars();
  if (sideMQ.matches){
    const w = sheet().offsetWidth;
    stopSheet = spring([ty], [state === 'hidden' ? w + 24 : 0], { response: .34, damping: 1 }, x => { ty = x[0]; sheet().style.transform = `translateX(${x[0]}px)`; });
  } else {
    const to = state === 'open' ? 0 : state === 'hidden' ? hidTy() : peekTy();
    stopSheet = spring([ty], [to], { response: .32, damping: bounce ? .8 : 1, velocity: [velocity] }, x => setTy(x[0]));
  }
  if (was !== state) requestAnimationFrame(moveMap);
}
function layoutSheet(){
  stopSheet(); const hidden = sheetState === 'hidden';
  if (sideMQ.matches){ ty = hidden ? sheet().offsetWidth + 24 : 0; sheet().style.transform = `translateX(${ty}px)`; }
  else setTy(sheetState === 'open' ? 0 : hidden ? hidTy() : peekTy());
  vars();
}
function bindSheet(){
  const head = $('#head'); let g = null, eat = false;
  head.addEventListener('pointerdown', e => { if (e.button || sideMQ.matches) return; g = { y0: e.clientY, t0: ty, h: [[e.clientY, e.timeStamp]], on: false, id: e.pointerId }; });
  head.addEventListener('pointermove', e => {
    if (!g) return;
    const dy = e.clientY - g.y0;
    if (!g.on){ if (Math.abs(dy) < 10) return; g.on = true; stopSheet(); head.setPointerCapture(g.id); }
    let t = g.t0 + dy, H = hidTy();
    if (t < 0) t = -rubber(-t, innerHeight); else if (t > H) t = H + rubber(t - H, innerHeight);
    setTy(t); g.h.push([e.clientY, e.timeStamp]); if (g.h.length > 6) g.h.shift();
  });
  const end = () => {
    if (!g) return;
    if (g.on){
      const a = g.h[0], b = g.h[g.h.length - 1], v = b[1] > a[1] ? (b[0] - a[0]) / ((b[1] - a[1]) / 1000) : 0;
      const land = ty + project(v), snaps = [['open', 0], ['peek', peekTy()], ['hidden', hidTy()]];
      const pick = snaps.reduce((best, x) => Math.abs(land - x[1]) < Math.abs(land - best[1]) ? x : best);
      setSheet(pick[0], v, Math.abs(v) > 300 && pick[0] !== 'hidden');
      eat = true; setTimeout(() => eat = false, 50);
    }
    g = null;
  };
  head.addEventListener('pointerup', end); head.addEventListener('pointercancel', end);
  head.addEventListener('click', e => { if (eat){ e.stopPropagation(); e.preventDefault(); } }, true);
  head.querySelector('.grab').addEventListener('click', () => setSheet(sheetState === 'open' ? 'peek' : 'open'));
  $('#hide').addEventListener('click', () => setSheet(sheetState === 'hidden' ? 'peek' : 'hidden'));
  $('#pillShow').addEventListener('click', () => setSheet('peek'));
  $('#pillGot').addEventListener('click', () => s < 0 ? go(0) : collectAll());
  sideMQ.addEventListener('change', () => { if ($('#route').classList.contains('on')) requestAnimationFrame(() => { layoutSheet(); moveMap(); }); });
}
/* ---------- Guía en 3D (web/tienda-3d.js sobre three.js) ---------- */
// Arranca en 3D si el equipo tiene WebGL: "Usted está aquí" -> "Vaya aquí" con la tienda dibujada por dentro.
// El plano 2D queda a un toque (#b3d) y la elección se recuerda. Mientras carga el 3D se ve el plano.
let G = null, G3 = null, vista3d = true;   // G: guía abierta; G3: promesa de carga
try { vista3d = localStorage.getItem('pincart-vista') !== '2d'; } catch(e){}
const hayWebGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch(e){ return false; } })();
function cargarScript(src){
  return new Promise((ok, no) => { const x = document.createElement('script'); x.src = src; x.onload = ok; x.onerror = no; document.head.appendChild(x); });
}
function abrir3D(){
  if (G) return Promise.resolve(G);
  if (!G3) G3 = (window.THREE ? Promise.resolve() : cargarScript('vendor/three-pincart.min.js'))
    .then(() => window.PincartTienda3D || cargarScript('tienda-3d.js'))
    .then(() => {
      G = PincartTienda3D(THREE, $('#g3d'), T, { tono, productos: D.productos, arriba: 64, alMover: () => { follow = false; zoomIcon(); } });
      if (!G) throw new Error('sin WebGL');
      return G;
    })
    .catch(e => { G3 = null; vista3d = false; pintarVista(); say('La vista 3D no está disponible en este equipo. Siga con el plano.'); throw e; });
  return G3;
}
function pintarVista(){
  const b = $('#b3d'), en3d = vista3d && !!G;
  $('#route').classList.toggle('v3', en3d);
  if (G) G.activo(en3d && $('#route').classList.contains('on'));
  b.textContent = vista3d ? 'Plano' : '3D';
  b.setAttribute('aria-label', vista3d ? 'Ver el plano de la tienda' : 'Ver la tienda en 3D');
  b.hidden = !hayWebGL;
}
function verVista(en3d){
  vista3d = en3d && hayWebGL;
  try { localStorage.setItem('pincart-vista', vista3d ? '3d' : '2d'); } catch(e){}
  pintarVista();
  if (!vista3d) { moveMap(); return; }
  abrir3D().then(g => { if (!R) return; g.ruta(R, s); g.seguir(follow); pintarVista(); pista3D(); }).catch(() => {});
}
let pistaVista = false;
function pista3D(){   // una sola vez por visita: cómo se mueve la cámara
  if (pistaVista) return; pistaVista = true;
  const h = $('#hint3d'); h.classList.add('on'); setTimeout(() => h.classList.remove('on'), 3600);
}
/* ---------- Cuenta (opcional; web/cuenta.js) ---------- */
// Nunca bloquea: "Seguir sin cuenta" siempre está. Mientras no haya servidor, cada intento lo explica sin fingir nada.
let cuentaDesde = 'welcome', privDesde = 'welcome';
const avisoCuenta = t => { $('#cAviso').innerHTML = t ? `<p class="aviso">${svgI('<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/>')}<span>${esc(t)}</span></p>` : ''; };
const PRONTO = 'Las cuentas se activan pronto. Por ahora su lista queda guardada en este celular y puede seguir sin cuenta.';
const vistaActual = () => ['route', 'app', 'cuenta', 'welcome'].find(v => $('#' + v).classList.contains('on')) || 'welcome';
function pintarCuenta(){
  const u = window.PincartCuenta.actual();
  $('#cInicio').hidden = !!u; $('#cSesion').hidden = !u;
  if (u){ $('#cNombre').textContent = u.nombre || 'Su cuenta'; $('#cCorreoS').textContent = u.correo || ''; $('#cAv').textContent = (u.nombre || '?').trim().charAt(0).toUpperCase(); }
  $('#cBorrarZona').innerHTML = '<button class="link peligro" id="cBorrar">Borrar mi cuenta</button>';
  $('#bCuenta').textContent = u ? 'Mi cuenta' : 'Ingresar';
}
function abrirCuenta(){ cuentaDesde = vistaActual(); avisoCuenta(''); pintarCuenta(); show('cuenta'); }
function cerrarCuenta(){ show(cuentaDesde); }
function abrirPrivacidad(){
  privDesde = vistaActual();
  $('#pvCompartir').checked = MED.permiso() === 'si';
  pendientesPriv(); show('privacidad'); scrollTo(0, 0);
}
function pendientesPriv(){
  const n = MED.pendientes(), p = MED.permiso();
  $('#pvPend').textContent = !n ? '' : p === 'si' ? `${n} datos de uso esperan conexión para enviarse.` : `${n} datos de esta visita están solo en su celular hasta que usted decida.`;
}
function bindCuenta(){
  const C = window.PincartCuenta;
  $('#bCuenta').addEventListener('click', abrirCuenta);
  $('#cVolver').addEventListener('click', cerrarCuenta);
  $('#cSin').addEventListener('click', () => { show('app'); tab(list.length ? 'list' : 'search'); });
  for (const b of document.querySelectorAll('[data-prov]')) b.addEventListener('click', () => C.conProveedor(b.dataset.prov).then(r => { if (r.ok){ pintarCuenta(); avisoCuenta(''); } else avisoCuenta(PRONTO); }));
  $('#cSalir').addEventListener('click', () => C.salir().then(() => { pintarCuenta(); avisoCuenta('Cerró sesión. Su lista sigue en este celular.'); }));
  // Borrar la cuenta: dos pasos, con lo que se pierde dicho antes
  $('#cBorrarZona').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'cBorrar'){
      $('#cBorrarZona').innerHTML = '<div class="confirma" role="alertdialog" aria-label="Confirmar"><p>¿Borrar su cuenta y las listas guardadas en ella? No se puede deshacer. La lista de este celular se queda.</p><div class="dosb"><button class="btn sec" id="cNoBorrar">Cancelar</button><button class="btn rojo" id="cSiBorrar">Borrar cuenta</button></div></div>';
      $('#cNoBorrar').focus();
    } else if (b.id === 'cNoBorrar') pintarCuenta();
    else if (b.id === 'cSiBorrar') C.borrar().then(r => { pintarCuenta(); avisoCuenta(r.ok ? 'Su cuenta se borró.' : PRONTO); });
  });
  for (const b of document.querySelectorAll('#cuenta [data-privacidad]')) b.addEventListener('click', abrirPrivacidad);
  $('#pvVolver').addEventListener('click', () => show(privDesde));
  $('#pvCompartir').addEventListener('change', e => { MED.fijar(e.target.checked ? 'si' : 'no'); pendientesPriv(); });
  MED.alCambiar(() => { if ($('#privacidad').classList.contains('on')) pendientesPriv(); });
  for (const id of ['#bQR', '#bQR2']) $(id).addEventListener('click', leerLetrero);
  pintarCuenta();
}

/* ---------- Botón Atrás del celular (web/nativo.js) ---------- */
// Recorrido -> lista; cuenta -> de donde vino; app -> bienvenida. En la bienvenida la app se minimiza.
addEventListener('pincart:atras', e => {
  const en = id => $('#' + id).classList.contains('on');
  if (en('route')){ e.preventDefault(); $('#back').click(); }
  else if (en('cuenta')){ e.preventDefault(); cerrarCuenta(); }
  else if (en('privacidad')){ e.preventDefault(); show(privDesde); }
  else if (en('app')){ e.preventDefault(); show('welcome'); }
});

/* ---------- Inicio ---------- */
function init(data){
  D = data; T = D.tienda; for (const p of D.productos) P[p.id] = p;
  MR = PincartMotor(T, P);
  MED.iniciar(T.id, PincartMedicion.origenDe(location, document.referrer));
  ubicarAlAbrir();
  $('#boot').textContent = '';
  const sv = store.get(); list = (sv.list || []).filter(id => P[id]); qty = sv.qty || {}; done = new Set((sv.done || []).filter(id => list.includes(id)));
  for (const b of ['#brandW', '#brandA']) $(b).innerHTML = '<img class="logoH" src="brand/svg/pincart-horizontal.svg" alt="Pincart" width="101" height="30">';
  $('#wStore').textContent = T.nombre; $('#tStore').textContent = T.nombre.replace(/^(Supermercado|Hipermercado)\s+/, ''); $('#tStoreB').setAttribute('aria-label', T.nombre + '. Cambiar de tienda'); $('#q').placeholder = 'Buscar en ' + T.nombre;
  $('#wKind').textContent = `${T.formato} · ${T.ciudad} · ${T.pasillos.length} pasillos`;
  $('#stores').innerHTML = TIENDAS.map(t => `<a href="?tienda=${encodeURIComponent(t.id)}" class="${t.id === T.id ? 'on' : ''}" ${t.id === T.id ? 'aria-current="true"' : ''}><b>${esc(t.nombre)}</b><span>${esc(t.formato)} · ${t.pasillos} pasillos · ${t.area_m2.toLocaleString('es-CO')} m²</span></a>`).join('');
  const tiendas = abrir => { const w = $('#storesWrap'); w.hidden = !abrir; $('#change').setAttribute('aria-expanded', String(abrir)); if (abrir) requestAnimationFrame(() => w.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); };
  $('#change').addEventListener('click', () => tiendas($('#storesWrap').hidden));
  // La tienda de la barra lleva a la entrada con la lista de tiendas abierta
  $('#tStoreB').addEventListener('click', () => { show('welcome'); scrollTo(0, 0); tiendas(true); });
  AM = MapView($('#mapA')); RM = MapView($('#map'), 64);
  $('#sugg').innerHTML = ['Arroz', 'Leche', 'Huevos', 'Café', 'Pan', 'Frutas', 'Aseo'].map(x => `<button data-q="${x}">${x}</button>`).join('');
  $('#saved').innerHTML = D.listas.map(l => `<button data-list="${l.id}"><span class="t"><b>${esc(l.nombre)}</b><span>${l.productos.length} productos, ${money(l.productos.reduce((a, id) => a + P[id].precio, 0))}</span></span><em>Agregar</em></button>`).join('');
  heroMap(); show('welcome'); sync(); quitarInicio();
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('anim')));

  $('#go').addEventListener('click', () => { show('app'); tab(list.length ? 'list' : 'search'); });
  $('#q').addEventListener('input', () => { nueva('#pSearch'); renderSearch(); });
  $('#sugg').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; $('#q').value = b.dataset.q; nueva('#pSearch'); renderSearch(); });
  $('#saved').addEventListener('click', e => {
    const b = e.target.closest('[data-list]'); if (!b) return;
    const l = D.listas.find(x => x.id === b.dataset.list), before = snap();
    for (const id of l.productos) if (!list.includes(id)){ list.push(id); qty[id] = 1; MED.agregar(id, 1); }
    const n = list.length - before.list.length;
    tab('list'); sync();
    toast(n ? `Se agregaron ${n} productos de “${l.nombre}”` : 'Esos productos ya estaban en su lista', n ? before : null);
  });
  for (const id of ['#cat', '#mine', '#pcard']) $(id).addEventListener('click', onClick);
  $('#mapA').addEventListener('click', e => { const g = e.target.closest('[data-id]'); sel = g ? g.dataset.id : null; renderMapTab(!!g); });
  $('#sortAisle').addEventListener('click', () => { sortBy = 'aisle'; renderList(); });
  $('#sortAdded').addEventListener('click', () => { sortBy = 'added'; renderList(); });
  $('#tSearch').addEventListener('click', () => tab('search'));
  $('#tList').addEventListener('click', () => tab('list'));
  $('#tMap').addEventListener('click', () => tab('map'));
  $('#undo').addEventListener('click', () => { if (undo){ ({ list, qty, done } = undo); undo = null; sync(); } $('#toast').classList.remove('on'); });
  $('#build').addEventListener('click', () => {
    if (list.length) return openRoute();
    toast('Agregue al menos un producto para armar su ruta');
    if (tabNow !== 'search') tab('search');
    $('#q').focus();
  });
  $('#back').addEventListener('click', () => { show('app'); tab('list'); sync(); if (G) G.activo(false); });
  $('#zoom').addEventListener('click', () => { follow = !follow; zoomIcon(); moveMap(); if (G) G.seguir(follow); });
  $('#b3d').addEventListener('click', () => verVista(!vista3d));
  pintarVista();
  $('#card').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t != null) return toggle(+b.dataset.t);
    if (b.dataset.nf != null) return notFound(+b.dataset.nf);
    if (b.id === 'start') go(0);
    if (b.id === 'got') collectAll();
    if (b.id === 'prev') go(s - 1);
    if (b.id === 'again'){ list = []; qty = {}; done = new Set(); show('app'); tab('search'); sync(); }
    if (b.dataset.compartir) responderCompartir(b.dataset.compartir);
    if (b.dataset.privacidad != null) abrirPrivacidad();
  });
  bindSheet();
  bindCuenta();
  addEventListener('resize', () => {
    if ($('#route').classList.contains('on')){ layoutSheet(); moveMap(); }
    if (tabNow === 'map' && $('#app').classList.contains('on')) AM.move(AM.all(), true);
  });
}
// Sin internet (web publicada): el trabajador de servicio guarda la app y los datos. En local solo con ?sw=1; en la app nativa no hace falta.
if ('serviceWorker' in navigator && !(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) && (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || /[?&]sw=1/.test(location.search)))
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
let TIENDAS = [];
function elegirTienda(lista){
  const pedida = new URLSearchParams(location.search).get('tienda');
  let ultima = null; try { ultima = localStorage.getItem('pincart-tienda'); } catch(e){}
  return lista.find(t => t.id === pedida) || lista.find(t => t.id === ultima) || lista[0];
}
// Datos: lo guardado en el teléfono primero; la red solo actualiza (web/datos.js).
const DATOS = PincartDatos.crear();
function avisoRed(e){
  const f = e.fecha ? new Date(e.fecha) : null, dd = f ? String(f.getDate()).padStart(2, '0') + '/' + String(f.getMonth() + 1).padStart(2, '0') : '';
  const txt = dd ? 'Sin conexión · usando datos guardados del ' + dd : 'Sin conexión · usando los datos guardados';
  const b = $('#sinRed'); if (b){ b.querySelector('span').textContent = txt; b.hidden = !e.sinRed; }
  const w = $('#wModo'); if (w){ w.textContent = e.sinRed ? txt : aqui ? 'Usted está en ' + enLugar(aqui.etiqueta) : 'Modo tienda activo'; w.parentNode.classList.toggle('off', e.sinRed); }
}
DATOS.alCambiar(avisoRed);
DATOS.indice('tiendas/index.json').then(ix => {
  TIENDAS = ix.tiendas; const t = elegirTienda(TIENDAS);
  try { localStorage.setItem('pincart-tienda', t.id); } catch(e){}
  return DATOS.tienda(t.archivo, t.id);
}).then(d => { init(d); avisoRed(DATOS.estado()); }).catch(() => { const b = $('#boot'); b.classList.remove('sr'); b.style.cssText = 'padding:24px;color:#B83A1B'; b.textContent = navigator.onLine === false ? 'Sin conexión. Conéctese una vez para guardar la tienda en su teléfono.' : 'No se pudo cargar la tienda. Recargue la página.'; });
}
