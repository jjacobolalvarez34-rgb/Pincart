/* Pincart · panel de la tienda. Lo usan sitio/panel/index.html (panel completo) y la landing (muestra).
   Sin dependencias. Datos: panel/datos/<tienda>.json (scripts/generar-panel.mjs, sale de las vistas de
   db/migraciones/0002_eventos.sql) y app/tiendas/<tienda>.json (plano, pasillos y productos).
   Colores: verde (#0F6B45) para cantidad de uso y terracota (#A4501E) para problemas (no encontrado, sin
   resultado). Cada escala es de un solo tono, de claro a oscuro (docs/DISENO.md, "Panel"). */
(function (g) {
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => Math.round(n).toLocaleString('es-CO');
const pct = (x, d = 0) => (x * 100).toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d }) + ' %';
const sum = a => a.reduce((s, x) => s + x, 0);
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const fecha = s => new Date(s + 'T12:00:00');
const corta = s => { const d = fecha(s); return d.getDate() + '/' + (d.getMonth() + 1); };
const larga = s => { const d = fecha(s); return DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; };
const VERDE = ['#DCEFE3', '#A9D8BA', '#6DB98B', '#2F8F5B', '#0F6B45'];
const TERRA = ['#FBE8DA', '#F2C3A2', '#E09466', '#C46A35', '#A4501E'];
const MINIMO = 5;   // una búsqueda hecha menos de 5 veces en el periodo no aparece (docs/DATOS.md)
const ORIGEN = { qr_carrito: 'Código QR del carrito', enlace: 'Enlace (redes o WhatsApp)', directo: 'Abrió la app por su cuenta', qr_letrero: 'Código QR de un letrero' };

/* ---------- Modelo: lo que muestra el panel para un rango de días ---------- */
function rangoTexto(dias){
  const a = fecha(dias[0]), b = fecha(dias[dias.length - 1]);
  return a.getMonth() === b.getMonth() ? `Del ${a.getDate()} al ${b.getDate()} de ${MESES[b.getMonth()]}` : `Del ${a.getDate()} de ${MESES[a.getMonth()]} al ${b.getDate()} de ${MESES[b.getMonth()]}`;
}
function modelo(S, D, n){
  const L = S.dias.length, a = L - n, pa = Math.max(0, a - n);
  const ra = x => x.slice(a), pr = x => x.slice(pa, a), T = D.tienda;
  const P = Object.fromEntries(D.productos.map(p => [p.id, p]));
  const sec = id => T.secciones.find(z => z.id === id), pas = k => T.pasillos.find(z => z.numero === +k);
  const lugar = l => l[0] === 'P' ? { tipo: 'pasillo', z: pas(l.slice(1)), nombre: 'Pasillo ' + l.slice(1), detalle: (pas(l.slice(1)) || {}).categoria || '' }
                                  : { tipo: 'seccion', z: sec(l.slice(1)), nombre: (sec(l.slice(1)) || {}).nombre || l.slice(1), detalle: 'Sección' };
  const dias = ra(S.dias);
  const visitas = sum(ra(S.visitas)), visitasAntes = sum(pr(S.visitas)), rutas = sum(ra(S.rutas)), terminados = sum(ra(S.terminados));
  const lugares = S.lugares.map(x => ({ id: x.lugar, ...lugar(x.lugar), paradas: sum(ra(x.paradas)), no: sum(ra(x.no)), noAntes: sum(pr(x.no)), paradasAntes: sum(pr(x.paradas)) }))
    .map(x => ({ ...x, tasa: x.paradas ? x.no / x.paradas : 0, tasaAntes: x.paradasAntes ? x.noAntes / x.paradasAntes : 0 }));
  const sinResultado = S.sinResultado.map(x => ({ termino: x.termino, veces: sum(ra(x.dias)), antes: sum(pr(x.dias)) })).filter(x => x.veces >= MINIMO).sort((p, q) => q.veces - p.veces);   // privacidad: menos de 5 no se muestra
  const noEncontrados = S.noEncontrados.map(x => ({ p: P[x.producto], lugar: lugar(x.lugar), veces: sum(ra(x.dias)), antes: sum(pr(x.dias)) })).filter(x => x.p && x.veces).sort((p, q) => q.veces - p.veces);
  const agregados = S.agregados.map(x => ({ p: P[x.producto], listas: sum(ra(x.listas)), unidades: sum(ra(x.unidades)) })).filter(x => x.p).sort((p, q) => q.listas - p.listas);
  // Visitas promedio por día de la semana y hora
  const horas = S.horas.matriz[0].length, semana = Array.from({ length: 7 }, () => new Array(horas).fill(0)), cuantos = new Array(7).fill(0);
  dias.forEach((d, i) => { const w = fecha(d).getDay(); cuantos[w]++; S.horas.matriz[a + i].forEach((v, h) => semana[w][h] += v); });
  semana.forEach((fila, w) => fila.forEach((v, h) => fila[h] = cuantos[w] ? v / cuantos[w] : 0));
  const duracion = new Array(13).fill(0); for (let i = a; i < L; i++) S.duracion[i].forEach((v, k) => duracion[k] += v);
  const origen = Object.entries(S.origen).map(([k, v]) => ({ id: k, nombre: ORIGEN[k] || k, visitas: sum(ra(v)) })).sort((p, q) => q.visitas - p.visitas);
  return { S, D, T, P, n, dias, texto: rangoTexto(dias), antesTexto: n === 7 ? 'la semana anterior' : `los ${n} días anteriores`,
    porDia: dias.map((d, i) => ({ dia: d, visitas: S.visitas[a + i], rutas: S.rutas[a + i], terminados: S.terminados[a + i] })),
    visitas, visitasAntes, rutas, terminados, metrosRuta: sum(ra(S.metrosRuta)), metrosLista: sum(ra(S.metrosLista)),
    lugares, sinResultado, noEncontrados, agregados, semana, desde: S.horas.desde, duracion, origen };
}
function tramo(T, p){
  const z = p.pasillo ? T.pasillos.find(a => a.numero === p.pasillo) : T.secciones.find(s => s.id === p.seccion);
  if (!z) return '';
  const dx = z.b[0] - z.a[0], dy = z.b[1] - z.a[1], f = ((p.x - z.a[0]) * dx + (p.y - z.a[1]) * dy) / (dx * dx + dy * dy);
  return 'ABCD'[Math.max(0, Math.min(3, Math.floor(f * 4)))];
}
const direccion = (T, p) => p.pasillo ? `<span class="addr">${p.pasillo}<small>${tramo(T, p)}</small></span>`
  : `<span class="addr w">${esc((T.secciones.find(s => s.id === p.seccion) || {}).codigo || '')}<small>${tramo(T, p)}</small></span>`;
function miniatura(p){
  const [b, c] = g.PincartColores ? g.PincartColores.tono(p.tipo) : ['#EEF1EF', '#3A433E'];
  const ic = g.PincartIconos && g.PincartIconos[p.icono] || '';
  return `<span class="th" style="background:${b};color:${c}" aria-hidden="true"><svg viewBox="0 0 24 24">${ic}</svg></span>`;
}
const cambio = (ahora, antes, txt) => {
  if (!antes) return '';
  const d = (ahora - antes) / antes;
  if (Math.abs(d) < .02) return `, casi igual que ${txt}`;
  return `, <b>${pct(Math.abs(d))} ${d > 0 ? 'más' : 'menos'}</b> que ${txt}`;
};
function medianaDuracion(h){
  const t = sum(h); if (!t) return null;
  let c = 0; for (let k = 0; k < h.length; k++){ c += h[k]; if (c >= t / 2) return k; }
  return h.length - 1;
}
function horaPico(m){
  let mejor = [0, 0, -1];
  m.semana.forEach((f, w) => f.forEach((v, h) => { if (v > mejor[2]) mejor = [w, h, v]; }));
  const h = m.desde + mejor[1];
  return { dia: DIAS[mejor[0]], desde: h, hasta: h + 1, visitas: mejor[2] };
}
// Las frases del resumen: lo importante primero, cada una lleva a su gráfico
function resumen(m){
  const r = [], pico = horaPico(m), med = medianaDuracion(m.duracion);
  r.push({ ir: 'visitas', html: `<b>${num(m.visitas)}</b> visitas usaron Pincart${cambio(m.visitas, m.visitasAntes, m.antesTexto)}.` });
  if (m.rutas) r.push({ ir: 'visitas', html: `El <b>${pct(m.rutas / m.visitas)}</b> armó su ruta y caminó en promedio <b>${num(m.metrosRuta / m.rutas)} m</b>, en vez de ${num(m.metrosLista / m.rutas)} m siguiendo el orden de su lista.` });
  const s = m.sinResultado[0];
  if (s) r.push({ ir: 'sin', html: `Lo que más buscaron y la tienda no tiene: <b>${esc(s.termino)}</b>, ${num(s.veces)} veces.` });
  const peor = m.lugares.filter(x => x.paradas >= 30).sort((p, q) => q.tasa - p.tasa)[0];
  if (peor) r.push({ ir: 'plano', html: `Donde más se quedan sin encontrar el producto: <b>${esc(peor.nombre)}</b>${peor.tipo === 'pasillo' ? ' (' + esc(peor.detalle) + ')' : ''}, en el <b>${pct(peor.tasa, 1)}</b> de las paradas.` });
  const ne = m.noEncontrados[0];
  if (ne) r.push({ ir: 'plano', html: `El producto que más reportan como no encontrado: <b>${esc(ne.p.nombre)}</b>, ${num(ne.veces)} veces. Revise si está agotado o mal ubicado.` });
  r.push({ ir: 'horas', html: `La hora con más gente: <b>${pico.dia} de ${pico.desde}:00 a ${pico.hasta}:00</b>, con ${num(pico.visitas)} visitas en promedio.` });
  if (med !== null) r.push({ ir: 'duracion', html: med >= 12 ? 'La mitad de los recorridos dura <b>más de una hora</b>.' : `La mitad de los recorridos termina en menos de <b>${(med + 1) * 5} minutos</b>.` });
  return r;
}

/* ---------- Tooltip: uno por gráfico, sigue al dedo o al cursor ---------- */
function tooltip(caja){
  let t = caja.querySelector(':scope > .tip');
  if (!t){ t = document.createElement('div'); t.className = 'tip'; t.setAttribute('role', 'status'); caja.appendChild(t); }
  return {
    mostrar(html, x, y){
      t.innerHTML = html; t.classList.add('on');
      const W = caja.clientWidth, w = t.offsetWidth, h = t.offsetHeight;
      t.style.left = Math.max(4, Math.min(W - w - 4, x - w / 2)) + 'px';
      t.style.top = Math.max(4, y - h - 12) + 'px';
    },
    ocultar(){ t.classList.remove('on'); }
  };
}
const escala = (v, max, rampa) => rampa[Math.min(rampa.length - 1, Math.floor(max ? v / max * rampa.length : 0))];
function techo(v){ if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); for (const k of [1, 2, 2.5, 5, 10]) if (k * p >= v) return k * p; return 10 * p; }
const barra = (x, y, w, base, r = 4) => { const h = base - y, rr = Math.min(r, w / 2, h); return h <= 0 ? '' : `M${x},${base}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${base}Z`; };

/* ---------- Visitas por día (barras) ---------- */
function barrasDia(el, m){
  const W = Math.max(280, el.clientWidth), H = 220, iz = 44, ab = 26, ar = 10, datos = m.porDia;
  const max = techo(Math.max(...datos.map(d => d.visitas))), paso = (W - iz - 4) / datos.length, gap = Math.max(2, Math.min(6, paso * .25));
  const y = v => ar + (H - ar - ab) * (1 - v / max), base = H - ab;
  const lineas = [0, .5, 1].map(f => `<line x1="${iz}" x2="${W}" y1="${y(max * f)}" y2="${y(max * f)}" class="grid"/><text x="${iz - 8}" y="${y(max * f) + 4}" class="eje" text-anchor="end">${num(max * f)}</text>`).join('');
  const cada = Math.ceil(datos.length / Math.floor((W - iz) / (datos.length <= 7 ? 34 : 54)));
  const barras = datos.map((d, i) => `<path class="b" data-i="${i}" d="${barra(iz + i * paso + gap / 2, y(d.visitas), paso - gap, base)}"/>`).join('');
  const etiquetas = datos.map((d, i) => (datos.length - 1 - i) % cada ? '' : `<text x="${iz + i * paso + paso / 2}" y="${H - 8}" class="eje" text-anchor="middle">${datos.length <= 7 ? DIAS[fecha(d.dia).getDay()].slice(0, 3) : corta(d.dia)}</text>`).join('');
  el.innerHTML = `<svg class="graf" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Visitas por día: ${esc(m.texto)}">${lineas}<g class="barras">${barras}</g>${etiquetas}<rect class="foco" x="0" y="0" width="0" height="${base - ar}" /></svg>`;
  const svg = el.querySelector('svg'), tip = tooltip(el), foco = svg.querySelector('.foco');
  const mover = e => {
    const r = svg.getBoundingClientRect(), i = Math.floor((e.clientX - r.left - iz) / paso);
    if (i < 0 || i >= datos.length){ salir(); return; }
    const d = datos[i];
    foco.setAttribute('x', iz + i * paso); foco.setAttribute('y', ar); foco.setAttribute('width', paso);
    svg.querySelectorAll('.b').forEach((b, k) => b.classList.toggle('on', k === i));
    tip.mostrar(`<b>${larga(d.dia)}</b><span>${num(d.visitas)} visitas</span><span>${num(d.rutas)} rutas · ${num(d.terminados)} terminadas</span>`, iz + i * paso + paso / 2, y(d.visitas));
  };
  const salir = () => { tip.ocultar(); foco.setAttribute('width', 0); svg.querySelectorAll('.b.on').forEach(b => b.classList.remove('on')); };
  svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover); svg.addEventListener('pointerleave', salir);
}

/* ---------- A qué hora llegan (mapa de calor día × hora) ---------- */
function calorHoras(el, m){
  const orden = [1, 2, 3, 4, 5, 6, 0], max = Math.max(...m.semana.flat()), H = m.semana[0].length;
  const cab = `<span></span>` + Array.from({ length: H }, (_, h) => `<span class="h">${(m.desde + h) % 2 ? '' : m.desde + h}</span>`).join('');
  const filas = orden.map(w => `<span class="d">${DIAS[w].slice(0, 3)}</span>` + m.semana[w].map((v, h) =>
    `<span class="c" tabindex="-1" style="background:${escala(v, max * 1.0001, VERDE)}" data-t="${esc(DIAS[w])}, de ${m.desde + h}:00 a ${m.desde + h + 1}:00|${num(v)} visitas en promedio"></span>`).join('')).join('');
  el.innerHTML = `<div class="calor" style="--h:${H}" role="img" aria-label="Visitas promedio por día de la semana y hora">${cab}${filas}</div>
    <div class="leyenda"><span>Menos</span>${VERDE.map(c => `<i style="background:${c}"></i>`).join('')}<span>Más visitas</span></div>`;
  const tip = tooltip(el);
  const mover = e => {
    const c = e.target.closest('.c'); if (!c){ tip.ocultar(); return; }
    const [a, b] = c.dataset.t.split('|'), r = el.getBoundingClientRect(), rc = c.getBoundingClientRect();
    el.querySelectorAll('.c.on').forEach(x => x.classList.remove('on')); c.classList.add('on');
    tip.mostrar(`<b>${a}</b><span>${b}</span>`, rc.left - r.left + rc.width / 2, rc.top - r.top);
  };
  el.addEventListener('pointermove', mover); el.addEventListener('pointerdown', mover);
  el.addEventListener('pointerleave', () => { tip.ocultar(); el.querySelectorAll('.c.on').forEach(x => x.classList.remove('on')); });
}

/* ---------- Lista con barras (sin resultado, cómo llegan, más agregados) ---------- */
function listaBarras(el, filas, { rampa = 'verde', max } = {}){
  const tope = max || Math.max(...filas.map(f => f.valor), 1);
  el.innerHTML = `<ol class="lb ${rampa}">` + filas.map((f, i) => `<li style="--i:${i}">
    ${f.antes || ''}<span class="t">${f.html}</span><span class="v">${f.texto}</span>
    <span class="pista" aria-hidden="true"><i style="width:${Math.max(1.5, f.valor / tope * 100).toFixed(1)}%"></i></span></li>`).join('') + '</ol>';
}

/* ---------- Plano: dónde no encuentran los productos ---------- */
const CORTES = [.02, .04, .06, .08];
const tonoTasa = t => TERRA[CORTES.filter(c => t >= c).length];
function plano(el, m, { compacto = false } = {}){
  const T = m.T, W = T.ancho, H = T.alto, por = Object.fromEntries(m.lugares.map(l => [l.id, l]));
  const rect = (o, cls, extra = '') => `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" class="${cls}" ${extra}/>`;
  const gond = T.gondolas.map(o => rect(o, 'gon')).join('');
  const secs = T.secciones.map(s => { const l = por['S' + s.id]; return rect(s, 'z', `rx="2" style="fill:${l ? tonoTasa(l.tasa) : '#EEF1EF'}" data-l="S${esc(s.id)}"`); }).join('');
  const secTxt = compacto ? '' : T.secciones.map(s => `<text x="${s.x + s.w / 2}" y="${s.y + s.h / 2}" class="zt" text-anchor="middle" dominant-baseline="central">${esc(s.codigo)}</text>`).join('');
  const pas = T.pasillos.map(a => { const l = por['P' + a.numero]; return `<line x1="${a.a[0]}" y1="${a.a[1]}" x2="${a.b[0]}" y2="${a.b[1]}" class="p" style="stroke:${l ? tonoTasa(l.tasa) : '#EEF1EF'}" data-l="P${a.numero}"/>`; }).join('');
  const top = new Set(m.lugares.filter(l => l.paradas >= 30).sort((p, q) => q.tasa - p.tasa).slice(0, 3).map(l => l.id));
  const marcas = T.pasillos.map(a => { const x = a.a[0], y = a.a[1], fuerte = top.has('P' + a.numero); return `<g class="pn${fuerte ? ' f' : ''}" transform="translate(${x} ${y})"><circle r="${fuerte ? 4.6 : 3.6}"/><text text-anchor="middle" dominant-baseline="central">${a.numero}</text></g>`; }).join('');
  const z = T.cajas.zona, e = T.entrada.puerta;
  el.innerHTML = `<svg class="plano" viewBox="-6 -6 ${W + 12} ${H + 12}" role="img" aria-label="Plano de ${esc(T.nombre)} con el porcentaje de paradas sin encontrar el producto por pasillo y sección">
    <rect x="0" y="0" width="${W}" height="${H}" rx="3" class="piso"/>${gond}${secs}${secTxt}
    <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="2" class="cajas"/>${compacto ? '' : `<text x="${z.x + z.w / 2}" y="${z.y + z.h / 2}" class="zt" text-anchor="middle" dominant-baseline="central">Cajas</text>`}
    <line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" class="puerta"/>${pas}${marcas}</svg>
    <div class="leyenda"><span>Paradas sin encontrar el producto</span>${TERRA.map((c, i) => `<i style="background:${c}" title="${i ? (i === 4 ? 'más de 8 %' : `${CORTES[i - 1] * 100} a ${CORTES[i] * 100} %`) : 'menos de 2 %'}"></i>`).join('')}<span>de menos de 2 % a más de 8 %</span></div>`;
  const svg = el.querySelector('svg'), tip = tooltip(el);
  const mover = e => {
    const t = e.target.closest('[data-l]'); svg.querySelectorAll('.on').forEach(x => x.classList.remove('on'));
    if (!t){ tip.ocultar(); return; }
    const l = por[t.dataset.l]; if (!l){ tip.ocultar(); return; }
    t.classList.add('on');
    const r = el.getBoundingClientRect();
    tip.mostrar(`<b>${esc(l.nombre)}${l.tipo === 'pasillo' ? ' · ' + esc(l.detalle) : ''}</b><span>${pct(l.tasa, 1)} sin encontrar</span><span>${num(l.no)} de ${num(l.paradas)} paradas</span>`, e.clientX - r.left, e.clientY - r.top);
  };
  svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover);
  svg.addEventListener('pointerleave', () => { tip.ocultar(); svg.querySelectorAll('.on').forEach(x => x.classList.remove('on')); });
}

/* ---------- Duración de los recorridos (histograma) ---------- */
function histograma(el, m){
  const W = Math.max(280, el.clientWidth), H = 200, iz = 44, ab = 26, ar = 22, h = m.duracion, max = techo(Math.max(...h)), paso = (W - iz - 4) / h.length, gap = Math.max(2, paso * .12);
  const y = v => ar + (H - ar - ab) * (1 - v / max), base = H - ab, med = medianaDuracion(h);
  const lineas = [0, .5, 1].map(f => `<line x1="${iz}" x2="${W}" y1="${y(max * f)}" y2="${y(max * f)}" class="grid"/><text x="${iz - 8}" y="${y(max * f) + 4}" class="eje" text-anchor="end">${num(max * f)}</text>`).join('');
  const et = k => k >= 12 ? '60+' : String(k * 5);
  const barras = h.map((v, k) => `<path class="b" d="${barra(iz + k * paso + gap / 2, y(v), paso - gap, base)}"/>`).join('');
  const ejes = h.map((_, k) => k % 2 ? '' : `<text x="${iz + k * paso}" y="${H - 8}" class="eje" text-anchor="middle">${et(k)}</text>`).join('');
  const xm = med === null ? 0 : iz + (med + 1) * paso;
  el.innerHTML = `<svg class="graf" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Recorridos terminados según su duración en minutos">${lineas}${barras}${ejes}
    ${med === null ? '' : `<line x1="${xm}" x2="${xm}" y1="${ar - 6}" y2="${base}" class="med"/><text x="${xm + 6}" y="${ar - 8}" class="medt">La mitad, en menos de ${(med + 1) * 5} min</text>`}
    <text x="${W}" y="${H - 8}" class="eje" text-anchor="end">min</text></svg>`;
  const svg = el.querySelector('svg'), tip = tooltip(el);
  const mover = e => {
    const r = svg.getBoundingClientRect(), k = Math.floor((e.clientX - r.left - iz) / paso);
    if (k < 0 || k >= h.length){ tip.ocultar(); return; }
    svg.querySelectorAll('.b').forEach((b, i) => b.classList.toggle('on', i === k));
    tip.mostrar(`<b>${k >= 12 ? 'Una hora o más' : `De ${k * 5} a ${k * 5 + 5} minutos`}</b><span>${num(h[k])} recorridos</span>`, iz + k * paso + paso / 2, y(h[k]));
  };
  svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover);
  svg.addEventListener('pointerleave', () => { tip.ocultar(); svg.querySelectorAll('.b.on').forEach(b => b.classList.remove('on')); });
}

/* ---------- Tablas (vista accesible y base de las exportaciones) ---------- */
function tablas(m){
  const T = m.T, dir = p => p.pasillo ? `Pasillo ${p.pasillo}, tramo ${tramo(T, p)}` : `${(T.secciones.find(s => s.id === p.seccion) || {}).nombre}, tramo ${tramo(T, p)}`;
  const DUR = Array.from({ length: 13 }, (_, k) => k >= 12 ? '60 o más' : `${k * 5} a ${k * 5 + 5}`);
  return {
    visitas: { titulo: 'Visitas por día', cab: ['Fecha', 'Visitas', 'Rutas armadas', 'Recorridos terminados'], filas: m.porDia.map(d => [d.dia, d.visitas, d.rutas, d.terminados]) },
    horas: { titulo: 'Visitas promedio por día y hora', cab: ['Día', ...m.semana[0].map((_, h) => `${m.desde + h}:00`)], filas: [1, 2, 3, 4, 5, 6, 0].map(w => [DIAS[w], ...m.semana[w].map(v => Math.round(v * 10) / 10)]) },
    sin: { titulo: 'Búsquedas sin resultado', cab: ['Búsqueda', 'Veces', 'Periodo anterior'], filas: m.sinResultado.map(s => [s.termino, s.veces, s.antes]) },
    lugares: { titulo: 'Paradas sin encontrar el producto por lugar', cab: ['Lugar', 'Detalle', 'Paradas', 'No encontrado', '% no encontrado'], filas: m.lugares.map(l => [l.nombre, l.detalle, l.paradas, l.no, Math.round(l.tasa * 1000) / 10]) },
    noEncontrados: { titulo: 'Productos no encontrados', cab: ['Producto', 'Dirección', 'Veces', 'Periodo anterior'], filas: m.noEncontrados.map(x => [x.p.nombre, dir(x.p), x.veces, x.antes]) },
    agregados: { titulo: 'Productos más agregados a las listas', cab: ['Producto', 'Dirección', 'Listas', 'Unidades'], filas: m.agregados.map(x => [x.p.nombre, dir(x.p), x.listas, x.unidades]) },
    origen: { titulo: 'Cómo abrieron Pincart', cab: ['Origen', 'Visitas'], filas: m.origen.map(o => [o.nombre, o.visitas]) },
    duracion: { titulo: 'Duración de los recorridos', cab: ['Minutos', 'Recorridos'], filas: m.duracion.map((v, k) => [DUR[k], v]) }
  };
}
const celda = v => typeof v === 'number' ? v.toLocaleString('es-CO') : esc(v);
const tablaHTML = t => `<div class="tabla"><table><caption>${esc(t.titulo)}</caption><thead><tr>${t.cab.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.filas.map(f => `<tr>${f.map((v, i) => i ? `<td>${celda(v)}</td>` : `<th scope="row">${celda(v)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;

/* ---------- Exportar: CSV para Excel en español (punto y coma, coma decimal, BOM) y JSON ---------- */
const csvValor = v => { if (typeof v === 'number') return String(v).replace('.', ','); const s = String(v ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csv = t => '\uFEFF' + [t.cab, ...t.filas].map(f => f.map(csvValor).join(';')).join('\r\n') + '\r\n';
function descargar(nombre, contenido, tipo){
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo })), a = document.createElement('a');
  a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function exportarCSV(m, clave){
  const t = tablas(m)[clave];
  descargar(`pincart-${m.T.id}-${clave}-${m.dias[0]}-a-${m.dias[m.dias.length - 1]}.csv`, csv(t), 'text/csv;charset=utf-8');
}
function exportarJSON(m){
  const t = tablas(m), out = { tienda: m.T.nombre, desde: m.dias[0], hasta: m.dias[m.dias.length - 1], datosSimulados: !!m.S.simulado, resumen: resumen(m).map(r => r.html.replace(/<[^>]+>/g, '')) };
  for (const [k, v] of Object.entries(t)) out[k] = v.filas.map(f => Object.fromEntries(v.cab.map((c, i) => [c, f[i]])));
  descargar(`pincart-${m.T.id}-${m.dias[0]}-a-${m.dias[m.dias.length - 1]}.json`, JSON.stringify(out, null, 2), 'application/json');
}

function cargar(id, base = ''){
  return Promise.all([fetch(base + 'panel/datos/' + id + '.json').then(r => r.json()), fetch(base + 'app/tiendas/' + id + '.json').then(r => r.json())]);
}

g.PincartPanel = { modelo, resumen, barrasDia, calorHoras, listaBarras, plano, histograma, tablas, tablaHTML, exportarCSV, exportarJSON, cargar, miniatura, direccion, tramo, num, pct, esc, larga, tonoTasa, VERDE, TERRA };
})(typeof window !== 'undefined' ? window : globalThis);
