/* Pincart · tienda en 3D (three.js): la tienda como se ve por dentro y la guía "Usted está aquí -> Vaya aquí".
   La usan la app (recorrido en 3D) y la landing. Se carga después de vendor/three-pincart.min.js.

   const G = PincartTienda3D(THREE, host, T, { tono, alMover })
     G.ruta(R, s)        dibuja la ruta (pasos de toSteps) y deja la guía en la parada s (-1 = resumen)
     G.seguir(true)      la cámara acompaña a la persona; false = vista libre (la persona movió la cámara)
     G.vista()           vuelve a la vista general de la tienda
     G.destruir()        libera todo (geometrías, materiales, texturas y el contexto WebGL)
   T: la tienda (web/tiendas/*.json). tono(tipo) -> [fondo, ícono]. alMover(): la persona tocó la cámara.

   Lo aprendido de Antesala: todo lo creado se registra y se libera; ResizeObserver; pérdida de WebGL;
   resolución hasta 1,5x. Siempre animado (no depende de "reducir movimiento" ni del ahorro de batería,
   decisión de Jacobo 2026-12-16); el ciclo de dibujo se pausa solo cuando la vista no se ve. */
(function (g) {
'use strict';
g.PincartTienda3D = function (TH, host, T, opts = {}) {
  const tono = opts.tono || (() => ['#EEF1EF', '#3A433E']);
  const bolsa = [], guardar = o => (bolsa.push(o), o);
  let r = null;
  try { r = new TH.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) {}
  if (!r || !r.getContext()) return null;
  r.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  // opts.noche: la tienda de noche para la entrada de la landing (fondo tinta, piso oscuro y ruta en lima)
  const NOCHE = !!opts.noche, FONDO = NOCHE ? 0x15211B : 0xF1F4F2;
  r.setClearColor(FONDO);
  const el = r.domElement; el.className = 'g3d'; host.appendChild(el);

  const W = T.ancho, H = T.alto, cx = W / 2, cz = H / 2, grande = Math.max(W, H);
  const P = (x, y, h = 0) => new TH.Vector3(x - cx, h, y - cz);   // plano (x, y) -> mundo (x, altura, z)
  const sc = new TH.Scene();
  sc.fog = new TH.Fog(FONDO, grande * .9, grande * 2.6);
  const cam = new TH.PerspectiveCamera(40, 1, .5, grande * 6), prueba = new TH.PerspectiveCamera();   // prueba: para medir encuadres
  sc.add(new TH.HemisphereLight(0xffffff, 0xd9e2dc, 1.15));
  const sol = new TH.DirectionalLight(0xffffff, 1.1); sol.position.set(-grande * .4, grande, grande * .55); sc.add(sol);
  sc.add(new TH.AmbientLight(0xffffff, .25));

  const col = h => new TH.Color(h);
  const mezcla = (a, b, t) => col(a).lerp(col(b), t);
  const mats = new Map();
  const lam = c => { const k = 'l' + c; if (!mats.has(k)) mats.set(k, guardar(new TH.MeshLambertMaterial({ color: c }))); return mats.get(k); };
  const caja = guardar(new TH.BoxGeometry(1, 1, 1));
  const bloque = (x, y, w, d, h, c, y0 = 0) => { const m = new TH.Mesh(caja, typeof c === 'object' ? c : lam(c)); m.scale.set(w, h, d); m.position.copy(P(x + w / 2, y + d / 2, y0 + h / 2)); sc.add(m); return m; };

  // Texto en lienzo -> textura (letreros, números, "Usted está aquí")
  function lienzo(texto, { fondo = '#15211B', color = '#fff', px = 64, peso = 700, borde = 0, bordeColor = '#fff', radio = .3 } = {}) {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    const fuente = `${peso} ${px}px "Figtree", system-ui, -apple-system, "Segoe UI", sans-serif`;
    x.font = fuente;
    const pad = Math.round(px * .45), w = Math.ceil(x.measureText(texto).width) + pad * 2, h = Math.round(px * 1.45);
    c.width = w; c.height = h;
    const R = Math.min(h / 2, h * radio * 2);
    x.fillStyle = fondo; x.beginPath();
    if (x.roundRect) x.roundRect(borde / 2, borde / 2, w - borde, h - borde, R); else x.rect(0, 0, w, h);
    x.fill(); if (borde) { x.lineWidth = borde; x.strokeStyle = bordeColor; x.stroke(); }
    x.font = fuente; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texto, w / 2, h / 2 + px * .04);
    const t = guardar(new TH.CanvasTexture(c)); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 4;
    return { t, asp: w / h };
  }
  // alto en unidades del plano; o px: alto fijo en pantalla (lo que guía se lee igual de cerca y de lejos)
  let altoLienzo = 600;
  const fijos = new Set();
  const escalaFija = s => { const k = s.userData.px / altoLienzo * 2 * Math.tan(cam.fov * Math.PI / 360); s.scale.set(k * s.userData.asp, k, 1); };
  function letrero(texto, alto, estilo, prof = true, px = 0) {
    const { t, asp } = lienzo(texto, estilo);
    const s = new TH.Sprite(guardar(new TH.SpriteMaterial({ map: t, depthTest: prof, depthWrite: false, transparent: true, sizeAttenuation: !px })));
    s.renderOrder = prof ? 2 : 10;
    if (px) { s.userData.px = px; s.userData.asp = asp; fijos.add(s); escalaFija(s); } else s.scale.set(alto * asp, alto, 1);
    return s;
  }

  // ---------- Piso con baldosas ----------
  {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = NOCHE ? '#22302A' : '#F6F7F5'; x.fillRect(0, 0, 128, 128); x.strokeStyle = NOCHE ? '#2C3C34' : '#E3E7E4'; x.lineWidth = 2; x.strokeRect(1, 1, 126, 126);
    const t = guardar(new TH.CanvasTexture(c)); t.wrapS = t.wrapT = TH.RepeatWrapping; t.repeat.set(W / 4, H / 4); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 4;
    const piso = new TH.Mesh(guardar(new TH.PlaneGeometry(W, H)), guardar(new TH.MeshLambertMaterial({ map: t })));
    piso.rotation.x = -Math.PI / 2; sc.add(piso);
    const base = new TH.Mesh(guardar(new TH.PlaneGeometry(W * 4, H * 4)), lam(NOCHE ? 0x15211B : 0xE4E9E6)); base.rotation.x = -Math.PI / 2; base.position.y = -.05; sc.add(base);
  }

  // ---------- Paredes bajas (maqueta: se ve todo por dentro) con el hueco de la puerta ----------
  {
    const d = T.entrada.puerta, tw = .8, hw = 3, pared = lam(NOCHE ? 0x3A4C42 : 0xC9D3CD);
    const hor = d.y1 === d.y2, lo = hor ? Math.min(d.x1, d.x2) : Math.min(d.y1, d.y2), hi = hor ? Math.max(d.x1, d.x2) : Math.max(d.y1, d.y2);
    const lado = hor ? (d.y1 <= 1 ? 'arriba' : 'abajo') : (d.x1 <= 1 ? 'izq' : 'der');
    for (const [k, x, y, w, h] of [['arriba', 0, 0, W, tw], ['abajo', 0, H - tw, W, tw], ['izq', 0, 0, tw, H], ['der', W - tw, 0, tw, H]]) {
      if (k !== lado) { bloque(x, y, w, h, hw, pared); continue; }
      if (hor) { bloque(0, y, lo, h, hw, pared); bloque(hi, y, W - hi, h, hw, pared); }
      else { bloque(x, 0, w, lo, hw, pared); bloque(x, hi, w, H - hi, hw, pared); }
    }
    // Tapete verde de la entrada y su letrero
    const m = hor ? [lo, d.y1 > H / 2 ? H - 5 : 0, hi - lo, 5] : [d.x1 > W / 2 ? W - 5 : 0, lo, 5, hi - lo];
    bloque(m[0], m[1], m[2], m[3], .08, 0xCFE3D6);
    const s = letrero('Entrada', 0, { fondo: '#0F6B45' }, true, 20); s.position.copy(P(m[0] + m[2] / 2, m[1] + m[3] / 2, 6)); sc.add(s);
  }

  // ---------- Góndolas armadas como las de verdad ----------
  // Zócalo, panel central, parales cada 1,25 m, cinco repisas por cara con su cenefa de precios, copete arriba
  // con el color de lo que vende el pasillo, y productos de ancho y alto variados en cada repisa.
  // Todo va en InstancedMesh (un dibujo por tipo de pieza), así un hipermercado entero cabe en un celular.
  const ALTO_G = 4.2, NIVELES = 5, BASE = .3, HUECO = (ALTO_G - BASE - .45) / NIVELES;
  const tipoPasillo = new Map(); // número -> tipo (el del primer producto que vende)
  (opts.productos || []).forEach(p => { if (p.pasillo && !tipoPasillo.has(p.pasillo)) tipoPasillo.set(p.pasillo, p.tipo); });
  const pasilloDeGondola = gd => {   // pasillos a los lados de una góndola: [pasillo, lado -1 | 1]
    const v = gd.h > gd.w, out = [];
    for (const a of T.pasillos) {
      const ax = (a.a[0] + a.b[0]) / 2, ay = (a.a[1] + a.b[1]) / 2;
      if (v && Math.abs(a.a[0] - a.b[0]) < .01 && Math.abs(Math.abs(ax - (gd.x + gd.w / 2)) - 4) < 3 && ay > gd.y && ay < gd.y + gd.h) out.push([a, ax < gd.x + gd.w / 2 ? -1 : 1]);
      if (!v && Math.abs(a.a[1] - a.b[1]) < .01 && Math.abs(Math.abs(ay - (gd.y + gd.h / 2)) - 4) < 3 && ax > gd.x && ax < gd.x + gd.w) out.push([a, ay < gd.y + gd.h / 2 ? -1 : 1]);
    }
    return out;
  };
  const azar = (() => { let z = 7; return () => ((z = (z * 16807) % 2147483647) / 2147483647); })();   // siempre igual
  const EMPAQUE = ['#F4F1EA', '#E3E7E4', '#FFFFFF', '#D8D2C4', '#C93A2B', '#F2B705', '#2E5EAA'];
  {
    const piezas = { zocalo: [], panel: [], paral: [], repisa: [], cenefa: [], copete: [], prod: [] };
    const o = new TH.Object3D();
    // Caja en coordenadas de la góndola: t a lo largo, c de lado (desde el centro), h altura de la base
    const pon = (lista, gd, t, c, h, largo, ancho, alto, color) => {
      const v = gd.h > gd.w, cx = gd.x + gd.w / 2, cy = gd.y + gd.h / 2, L = v ? gd.h : gd.w;
      const x = v ? cx + c : gd.x + t, y = v ? gd.y + t : cy + c;
      lista.push({ p: P(x, y, h + alto / 2), s: v ? [ancho, alto, largo] : [largo, alto, ancho], color });
      return L;
    };
    for (const gd of T.gondolas) {
      const v = gd.h > gd.w, L = v ? gd.h : gd.w, A = v ? gd.w : gd.h, caras = pasilloDeGondola(gd);
      pon(piezas.zocalo, gd, L / 2, 0, 0, L, A, BASE);
      pon(piezas.panel, gd, L / 2, 0, BASE, L, .22, ALTO_G - BASE);
      for (let t = 0; t <= L + .01; t += 2.5) pon(piezas.paral, gd, Math.min(L - .15, Math.max(.15, t)), 0, BASE, .3, .4, ALTO_G - BASE + .1);
      for (const [a, lado] of caras) {
        const [fb, fi] = tono(tipoPasillo.get(a.numero)), prof = A / 2 - .2;
        pon(piezas.copete, gd, L / 2, lado * .2, ALTO_G - .05, L, .18, .55, mezcla(fi, '#ffffff', .1));
        for (let nv = 0; nv < NIVELES; nv++) {
          const h0 = BASE + nv * HUECO;
          pon(piezas.repisa, gd, L / 2, lado * (.11 + prof / 2), h0, L - .1, prof, .08);
          pon(piezas.cenefa, gd, L / 2, lado * (.11 + prof), h0 - .06, L - .1, .05, .16);
          // productos: frentes de 0,5 a 1,3 de ancho, alto variable, un poco retirados del borde
          let t = .25;
          while (t < L - .5) {
            const w = Math.min(L - .25 - t, .5 + azar() * .8), hh = HUECO * (.45 + azar() * .4), r = azar();
            const color = r < .68 ? mezcla(fi, fb, azar() * .7) : col(EMPAQUE[Math.floor(azar() * EMPAQUE.length)]);
            if (w > .3) pon(piezas.prod, gd, t + w / 2, lado * (.2 + prof * .48), h0 + .08, w - .08, prof * .85, hh, color);
            t += w;
          }
        }
      }
    }
    const malla = (lista, mat) => {
      if (!lista.length) return;
      const m = new TH.InstancedMesh(caja, mat, lista.length);
      lista.forEach((q, i) => { o.position.copy(q.p); o.scale.set(q.s[0], q.s[1], q.s[2]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (q.color) m.setColorAt(i, q.color); });
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      sc.add(m);
    };
    const blanco = () => guardar(new TH.MeshLambertMaterial({ color: 0xffffff }));
    malla(piezas.zocalo, lam(0x8E9993));
    malla(piezas.panel, lam(0xD5DBD7));
    malla(piezas.paral, lam(0x6E7872));
    malla(piezas.repisa, lam(0xF1F3F1));
    malla(piezas.cenefa, lam(0xFAFBFA));
    malla(piezas.copete, blanco());
    malla(piezas.prod, blanco());
    // Sombra suave en el piso alrededor de cada góndola (da peso sin calcular sombras reales)
    const sombra = new TH.InstancedMesh(caja, guardar(new TH.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .07, depthWrite: false })), T.gondolas.length);
    T.gondolas.forEach((gd, i) => { o.position.copy(P(gd.x + gd.w / 2, gd.y + gd.h / 2, .02)); o.scale.set(gd.w + 1.4, .02, gd.h + 1.4); o.updateMatrix(); sombra.setMatrixAt(i, o.matrix); });
    sc.add(sombra);
  }

  // ---------- Letreros colgantes de pasillo (número y lo que vende, en los dos extremos) ----------
  // Lo que vende solo se muestra en los pasillos cercanos a la cámara (de lejos se amontona); el número, siempre.
  const categorias = [];
  for (const a of T.pasillos) {
    const L = Math.hypot(a.b[0] - a.a[0], a.b[1] - a.a[1]), ux = (a.b[0] - a.a[0]) / L, uy = (a.b[1] - a.a[1]) / L;
    for (const k of [-1, 1]) {
      const [px, py] = k < 0 ? a.a : a.b;
      if (!opts.sinPasillos) {   // la portada los quita: en la vista general se confunden con los números de parada
        const n = letrero(String(a.numero), 0, { fondo: '#15211B', px: 72 }, true, 22);
        n.position.copy(P(px - ux * k * 1.5, py - uy * k * 1.5, ALTO_G + 3.6)); sc.add(n);
      }
      const c = letrero(a.categoria, 0, { fondo: '#ffffff', color: '#15211B', px: 52, peso: 600, borde: 4, bordeColor: '#15211B' }, true, 15);
      c.position.copy(P(px - ux * k * 1.5, py - uy * k * 1.5, ALTO_G + 1.7)); sc.add(c); categorias.push(c);
    }
  }

  // ---------- Secciones: mostradores o neveras con el color de su familia, y su nombre en grande ----------
  const NEVERA = new Set(['lacteos', 'congelados', 'carnes', 'pescaderia', 'charcuteria']);
  for (const x of T.secciones) {
    const [fb, fi] = tono(x.tipo), fria = NEVERA.has(x.tipo), isla = !!x.isla || (x.w > 20 && x.h > 20);
    const altoS = isla ? .5 : fria ? 3.4 : 2.2;
    bloque(x.x + .6, x.y + .6, x.w - 1.2, x.h - 1.2, altoS, mezcla(fb, '#ffffff', .2).getHex());
    // tapa de color (vidrio en las neveras)
    const tapa = bloque(x.x + 1, x.y + 1, x.w - 2, x.h - 2, .25, fria ? guardar(new TH.MeshLambertMaterial({ color: mezcla(fi, '#ffffff', .55), transparent: true, opacity: .85 })) : mezcla(fi, fb, .35).getHex(), altoS);
    // productos en orden: hileras de cajas sobre el mostrador (o mesas en las islas), como en una tienda de verdad
    const o = new TH.Object3D(), largoX = x.w >= x.h, paso = isla ? 7 : 2.4, filas = isla ? Math.max(1, Math.floor((largoX ? x.h : x.w) / 7)) : Math.max(1, Math.floor((largoX ? x.h : x.w - 2) / 3));
    const cols = Math.max(1, Math.floor(((largoX ? x.w : x.h) - 3) / paso)), n = filas * cols * (isla ? 6 : 1);
    const mi = new TH.InstancedMesh(caja, guardar(new TH.MeshLambertMaterial({ color: 0xffffff })), n);
    let k = 0;
    for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
      const u = (c + .5) / cols, v = (f + .5) / filas;
      const cxp = largoX ? x.x + 1.5 + u * (x.w - 3) : x.x + 1.5 + v * (x.w - 3), cyp = largoX ? x.y + 1.5 + v * (x.h - 3) : x.y + 1.5 + u * (x.h - 3);
      if (!isla) {
        o.position.copy(P(cxp, cyp, altoS + .25 + .45)); o.scale.set(1.6, .9, 1.6); o.rotation.y = 0; o.updateMatrix();
        mi.setMatrixAt(k, o.matrix); mi.setColorAt(k++, mezcla(fi, fb, ((c * 7 + f * 3) % 5) / 6));
        continue;
      }
      // isla: una mesa baja con productos apilados en dos hileras de tres
      for (let j = 0; j < 6; j++) {
        const dx = (j % 3 - 1) * 1.7, dy = (j < 3 ? -1 : 1) * .9, h = 1 + ((c + f + j) % 3) * .35;
        o.position.copy(P(cxp + (largoX ? dx : dy), cyp + (largoX ? dy : dx), altoS + .25 + h / 2)); o.scale.set(1.4, h, 1.4); o.rotation.y = 0; o.updateMatrix();
        mi.setMatrixAt(k, o.matrix); mi.setColorAt(k++, mezcla(fi, fb, ((c * 5 + f * 3 + j) % 6) / 7));
      }
    }
    mi.count = k;
    if (mi.instanceColor) mi.instanceColor.needsUpdate = true;
    sc.add(mi);
    const s = letrero(x.nombre, 0, { fondo: '#ffffff', color: fi, borde: 6, bordeColor: fi }, true, 20);
    s.position.copy(P(x.x + x.w / 2, x.y + x.h / 2, altoS + (isla ? 7 : 5.5))); sc.add(s);
    void tapa;
  }

  // ---------- Cajas registradoras ----------
  {
    const z = T.cajas.zona, n = T.cajas.cantidad, hz = z.w >= z.h, L = hz ? z.w : z.h, w = Math.min(5, L / n * .55), gap = n > 1 ? (L - n * w) / (n - 1) : 0;
    for (let i = 0; i < n; i++) {
      const x = hz ? z.x + i * (w + gap) : z.x, y = hz ? z.y : z.y + i * (w + gap);
      bloque(x, y, hz ? w : z.w, hz ? z.h : w, 1.8, 0xD3DAD5);
      bloque(x + (hz ? w * .15 : z.w * .15), y + (hz ? z.h * .3 : w * .15), hz ? w * .7 : z.w * .7, hz ? z.h * .4 : w * .7, .1, 0x3A433E, 1.8);
      const poste = bloque(x + (hz ? w / 2 - .15 : .3), y + (hz ? .3 : w / 2 - .15), .3, .3, 5.2, 0x8E9993);
      const luz = letrero(String(i + 1), 1.6, { fondo: '#B8E34A', color: '#15211B', px: 56 }); luz.position.copy(P(x + (hz ? w / 2 : .5), y + (hz ? .5 : w / 2), 5.9)); sc.add(luz);
      void poste;
    }
    const s = letrero('Cajas', 0, { fondo: '#15211B' }, true, 20); s.position.copy(P(z.x + z.w / 2, z.y + z.h / 2, 9)); sc.add(s);
  }

  // ---------- Ruta, "Usted está aquí" y "Vaya aquí" ----------
  const capaRuta = new TH.Group(); sc.add(capaRuta);
  const rayas = (() => {   // textura de flechas que corren por la ruta (animada con offset)
    const c = document.createElement('canvas'); c.width = 64; c.height = 16; const x = c.getContext('2d');
    x.fillStyle = NOCHE ? '#B8E34A' : '#0F6B45'; x.fillRect(0, 0, 64, 16); x.fillStyle = NOCHE ? '#7FA82A' : '#5FBF8A';
    x.beginPath(); x.moveTo(18, 2); x.lineTo(34, 8); x.lineTo(18, 14); x.lineTo(24, 8); x.closePath(); x.fill();
    const t = guardar(new TH.CanvasTexture(c)); t.wrapS = t.wrapT = TH.RepeatWrapping; t.colorSpace = TH.SRGBColorSpace; return t;
  })();
  const matAhora = guardar(new TH.MeshBasicMaterial({ map: rayas }));
  const matLuego = guardar(new TH.MeshBasicMaterial({ color: NOCHE ? 0xB8E34A : 0x0F6B45, transparent: true, opacity: NOCHE ? .6 : .35 }));
  const matHecho = guardar(new TH.MeshBasicMaterial({ color: 0x9AA6A0, transparent: true, opacity: .55 }));
  const geoRuta = [];
  function tubo(pts, radio, mat, h = .9) {
    const c = new TH.CurvePath(); let largo = 0;
    for (let i = 0; i < pts.length - 1; i++) { const a = P(pts[i][0], pts[i][1], h), b = P(pts[i + 1][0], pts[i + 1][1], h); if (a.distanceTo(b) > .01) { c.add(new TH.LineCurve3(a, b)); largo += a.distanceTo(b); } }
    if (!c.curves.length) return null;
    const geo = new TH.TubeGeometry(c, Math.max(8, c.curves.length * 8), radio, 10, false); geo.userData.largo = largo; geoRuta.push(geo);
    const m = new TH.Mesh(geo, mat); capaRuta.add(m); return { m, largo };
  }
  // Marcador de la persona: disco azul con aro que late y su letrero
  const yo = new TH.Group();
  {
    const azul = guardar(new TH.MeshLambertMaterial({ color: 0x2F6FE0 }));
    const disco = new TH.Mesh(guardar(new TH.CylinderGeometry(1.5, 1.5, .16, 40)), guardar(new TH.MeshBasicMaterial({ color: 0x2F6FE0, transparent: true, opacity: .25, depthWrite: false })));
    disco.position.y = .1; yo.add(disco);
    const cuerpo = new TH.Mesh(guardar(new TH.CapsuleGeometry(.55, 1.4, 6, 18)), azul); cuerpo.position.y = 1.25; yo.add(cuerpo);
    const cabeza = new TH.Mesh(guardar(new TH.SphereGeometry(.45, 20, 14)), lam(0xF3D9C4)); cabeza.position.y = 2.85; yo.add(cabeza);
    const frente = new TH.Mesh(caja, lam(0xffffff)); frente.scale.set(.5, .14, .14); frente.position.set(0, 1.9, -.52); yo.add(frente);   // marca hacia dónde mira
    yo.add(Object.assign(new TH.Mesh(guardar(new TH.RingGeometry(1.9, 2.5, 48)), guardar(new TH.MeshBasicMaterial({ color: 0x2F6FE0, transparent: true, opacity: .5, depthWrite: false }))), { name: 'aro' }));
    yo.getObjectByName('aro').rotation.x = -Math.PI / 2; yo.getObjectByName('aro').position.y = .1;
    const s = letrero('Usted está aquí', 0, { fondo: '#2F6FE0', px: 60 }, false, 26); s.position.y = 6.6; s.name = 'txt'; yo.add(s);
    yo.visible = false; sc.add(yo);
  }
  // Destino: haces de luz en cada producto pendiente + letrero "Vaya aquí"
  const destino = new TH.Group(); sc.add(destino);
  const geoHaz = guardar(new TH.CylinderGeometry(.55, .55, 1, 20, 1, true));
  const matHaz = guardar(new TH.MeshBasicMaterial({ color: 0xB8E34A, transparent: true, opacity: .55, depthWrite: false, side: TH.DoubleSide }));
  const geoAro = guardar(new TH.RingGeometry(1.2, 1.9, 40));
  const matAro = guardar(new TH.MeshBasicMaterial({ color: 0x0F6B45, transparent: true, opacity: .8, depthWrite: false }));
  const numeros = new TH.Group(); sc.add(numeros);
  let letreroDestino = null, tramoAhora = null, Rr = null, paso = -1;

  const centroPaso = st => { const xs = st.items.map(p => p.x), ys = st.items.map(p => p.y); return [xs.reduce((a, b) => a + b) / xs.length, ys.reduce((a, b) => a + b) / ys.length]; };

  function ruta(R, s) {
    const nuevoPaso = s !== paso || R !== Rr; Rr = R; paso = s;
    while (capaRuta.children.length) capaRuta.remove(capaRuta.children[0]);
    geoRuta.splice(0).forEach(gm => gm.dispose());
    while (destino.children.length) destino.remove(destino.children[0]);
    while (numeros.children.length) { const c = numeros.children[0]; numeros.remove(c); fijos.delete(c); c.material.map.dispose(); c.material.dispose(); }
    if (letreroDestino) { sc.remove(letreroDestino); fijos.delete(letreroDestino); letreroDestino.material.map.dispose(); letreroDestino.material.dispose(); letreroDestino = null; }
    tramoAhora = null;
    if (!R) { yo.visible = false; return; }
    const n = R.steps.length, empezo = s >= 0;
    R.steps.forEach((st, i) => {
      if (empezo && i < s) tubo(st.path, .45, matHecho, .6);
      else if (empezo && i === s) tramoAhora = tubo(st.path, .95, matAhora, 1);
      else tubo(st.path, .7, empezo ? matLuego : matAhora, .9);
      // número de la parada flotando sobre ella
      if (i === s) return;   // la parada actual la marca "Vaya aquí"
      const [x, y] = centroPaso(st), hecho = st.items.every(p => p.st !== 'pend');
      const t = letrero(String(i + 1), 0, { fondo: i === s ? '#0F6B45' : hecho ? '#9AA6A0' : '#ffffff', color: i === s || hecho ? '#fff' : '#0F6B45', borde: i === s || hecho ? 0 : 8, bordeColor: '#0F6B45', radio: .5, px: 64 }, i === s ? false : true, i === s ? 30 : 22);
      t.position.copy(P(x, y, ALTO_G + (i === s ? 7.5 : 6))); Object.assign(t.userData, { base: t.position.y, fase: i, p0: t.position.clone() }); numeros.add(t);
    });
    const fin = s === n ? tubo(R.final.path, .95, matAhora, 1) : tubo(R.final.path, .7, empezo ? matLuego : matAhora, .9);
    if (s === n) tramoAhora = fin;
    if (!empezo) { tramoAhora = null; matAhora.map.repeat.set(1, 1); }
    // "Usted está aquí": al principio del tramo actual (o en las cajas al final)
    const a = s < 0 ? null : s < n ? R.steps[s].path[0] : R.final.path[R.final.path.length - 1];
    if (a) {
      const meta = P(a[0], a[1]), antes = s > 0 && s <= n ? R.steps[s - 1].path : null;
      yo.userData.meta = meta;
      if (!yo.visible) yo.position.copy(meta);
      if (nuevoPaso && antes && antes.length > 1) {   // camina por el tramo que acaba de recorrer
        yo.userData.camino = antes; yo.userData.t0 = performance.now(); yo.position.copy(P(antes[0][0], antes[0][1]));
      }
      yo.visible = true;
      const sig = s < n ? R.steps[s].path : R.final.path;
      if (sig.length > 1) yo.userData.rumbo = Math.atan2(-(sig[1][0] - sig[0][0]), -(sig[1][1] - sig[0][1]));
    } else yo.visible = false;
    if (nuevoPaso) empezarTour();
    // Destino de la parada actual
    if (empezo && s < n) {
      const st = R.steps[s];
      for (const p of st.items) {
        if (p.st !== 'pend') continue;
        const h = new TH.Mesh(geoHaz, matHaz); h.scale.set(1, ALTO_G + 3, 1); h.position.copy(P(p.x, p.y, (ALTO_G + 3) / 2)); destino.add(h);
        const aro = new TH.Mesh(geoAro, matAro); aro.rotation.x = -Math.PI / 2; aro.position.copy(P(p.x, p.y, .12)); destino.add(aro);
      }
      const [x, y] = centroPaso(st), quien = st.key[0] === 's' ? (T.secciones.find(z => z.id === st.key.slice(1)) || {}).nombre : 'Pasillo ' + st.key.slice(1);
      letreroDestino = letrero('Vaya aquí · ' + quien, 0, { fondo: '#0F6B45', px: 60 }, false, 28);
      // bajo: al llegar, el recorrido lo deja a la vista
      letreroDestino.position.copy(P(x, y, ALTO_G + 4.5)); sc.add(letreroDestino);
    } else if (s === n) {
      const z = T.cajas.zona;
      letreroDestino = letrero('Vaya a las cajas', 0, { fondo: '#0F6B45', px: 60 }, false, 28);
      letreroDestino.position.copy(P(z.x + z.w / 2, z.y + z.h / 2, 9)); sc.add(letreroDestino);
    }
    if (letreroDestino) letreroDestino.userData.y0 = letreroDestino.position.y;
    if (tramoAhora) matAhora.map.repeat.set(Math.max(1, tramoAhora.largo / 3), 1);
    objetivo();
  }

  // ---------- Cámara ----------
  // general: la tienda entera. recorrido: al llegar a una parada nueva la cámara sale detrás de la persona, a 2,8 m
  // de altura, y avanza por el camino hasta el producto (así se ve cómo es a donde va). seguir: queda detrás de la
  // persona mostrando a la vez dónde está y a dónde va. Tocar la vista la deja libre.
  let sigue = true, giro = 0, inclina = 0, zoomU = 1, tour = null, cine = null, dib = null;
  // Punto y rumbo a una distancia d sobre un camino del plano (antes del inicio o después del final sigue derecho)
  function sobre(pts, d) {
    let i = 0;
    const seg = j => { const a = pts[j], b = pts[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; return { a, l, ux: (b[0] - a[0]) / l, uy: (b[1] - a[1]) / l }; };
    if (pts.length < 2) return { x: pts[0][0], y: pts[0][1], ux: 0, uy: -1 };
    if (d <= 0) { const g = seg(0); return { x: g.a[0] + g.ux * d, y: g.a[1] + g.uy * d, ux: g.ux, uy: g.uy }; }
    for (; i < pts.length - 1; i++) { const g = seg(i); if (d <= g.l || i === pts.length - 2) return { x: g.a[0] + g.ux * d, y: g.a[1] + g.uy * d, ux: g.ux, uy: g.uy }; d -= g.l; }
  }
  const largoDe = pts => { let L = 0; for (let i = 0; i < pts.length - 1; i++) L += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); return L; };
  const suave = u => u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
  function empezarTour() {
    if (!Rr || paso < 0 || !sigue) { tour = null; return; }
    const n = Rr.steps.length, pts = paso < n ? Rr.steps[paso].path : Rr.final.path;
    const fin = paso < n ? centroPaso(Rr.steps[paso]) : [T.cajas.zona.x + T.cajas.zona.w / 2, T.cajas.zona.y + T.cajas.zona.h / 2];
    const L = largoDe(pts);
    if (L < 6) { tour = null; return; }
    tour = { pts, L, fin, t0: performance.now() + 350, dur: Math.max(2.4, Math.min(6.5, L / 24)) };
  }
  const camPos = new TH.Vector3(), camMira = new TH.Vector3(), quierePos = new TH.Vector3(), quiereMira = new TH.Vector3();
  // Números de parada: tienen tamaño fijo en pantalla, así que al alejarse pueden taparse. Se proyectan, se
  // separan en píxeles hasta que no se toquen y se corren en el mundo sobre el plano de la cámara.
  const _v = new TH.Vector3(), _der = new TH.Vector3(), _arr = new TH.Vector3();
  function separarNumeros(t) {
    const cs = numeros.children; if (!cs.length) return;
    cam.updateMatrixWorld();
    const h = altoLienzo, w = h * cam.aspect, tg = Math.tan(cam.fov * Math.PI / 360);
    const pt = cs.map(c => { _v.copy(c.userData.p0).project(cam); return { x: _v.x * w / 2, y: _v.y * h / 2, dx: 0, dy: 0, r: (c.userData.px || 22) * .5 + 2 }; });
    for (let k = 0; k < 24; k++) for (let i = 0; i < pt.length; i++) for (let j = i + 1; j < pt.length; j++) {
      const a = pt[i], b = pt[j], vx = (b.x + b.dx) - (a.x + a.dx), vy = (b.y + b.dy) - (a.y + a.dy), d = Math.hypot(vx, vy) || .01, min = a.r + b.r;
      if (d < min) { const e = (min - d) / 2, ux = d > .02 ? vx / d : 1, uy = d > .02 ? vy / d : 0; a.dx -= ux * e; a.dy -= uy * e; b.dx += ux * e; b.dy += uy * e; }
    }
    _der.setFromMatrixColumn(cam.matrixWorld, 0); _arr.setFromMatrixColumn(cam.matrixWorld, 1);
    cs.forEach((c, i) => {
      const p = pt[i], prof = _v.copy(c.userData.p0).applyMatrix4(cam.matrixWorldInverse).z * -1, mpp = 2 * prof * tg / h;
      c.position.copy(c.userData.p0).addScaledVector(_der, p.dx * mpp).addScaledVector(_arr, p.dy * mpp);
      c.position.y += Math.sin(t * 2 + c.userData.fase) * .35;
    });
  }
  function general() {
    const d = grande * 1.05 * zoomU * (opts.distancia || 1), ang = -.55 + giro, el2 = .95 + inclina;
    quiereMira.set(0, 0, H * .04);
    quierePos.set(Math.sin(ang) * Math.cos(el2) * d, Math.sin(el2) * d, Math.cos(ang) * Math.cos(el2) * d).add(quiereMira);
  }
  function objetivo() {
    if (!Rr || paso < 0 || !sigue) return general();
    const n = Rr.steps.length, desde = paso < n ? Rr.steps[paso].path[0] : Rr.final.path[0];
    const hasta = paso < n ? centroPaso(Rr.steps[paso]) : [T.cajas.zona.x + T.cajas.zona.w / 2, T.cajas.zona.y + T.cajas.zona.h / 2];
    const a = P(desde[0], desde[1]), b = P(hasta[0], hasta[1]), dir = b.clone().sub(a); dir.y = 0;
    const largo = dir.length(); dir.normalize();
    if (!(largo > .5)) dir.set(0, 0, -1);
    const lado = new TH.Vector3(-dir.z, 0, dir.x);
    // Encuadre con perspectiva real: la persona ("Usted está aquí") abajo y el letrero "Vaya aquí" arriba tienen
    // que verse a la vez, libres de los botones de arriba y del panel de abajo. Se prueban varios puntos de mira
    // a lo largo del tramo y se queda el que deja la cámara más cerca.
    const el2 = Math.max(.35, Math.min(1.35, .8 + inclina));
    const atras = dir.clone().multiplyScalar(-Math.cos(giro)).add(lado.clone().multiplyScalar(Math.sin(giro)));
    const h = host.clientHeight || 600, arriba = opts.arriba || 0;
    const tope = 1 - 2 * (arriba + 26) / h, piso = -1 + 2 * (48 + (opts.abajo || 0)) / h;
    const pa = a.clone().setY(1.2), pb = b.clone().setY(ALTO_G + 4.5), q = new TH.Vector3(), m = new TH.Vector3();
    prueba.copy(cam, false); prueba.fov = 40; prueba.updateProjectionMatrix();
    let mejor = null;
    for (const f of [.5, .6, .4, .7, .3]) {
      m.copy(a).lerp(b, f);
      for (let d = 30; d < 700; d *= 1.06) {
        prueba.position.copy(m).addScaledVector(atras, d * Math.cos(el2)); prueba.position.y += d * Math.sin(el2);
        prueba.lookAt(m); prueba.updateMatrixWorld();
        q.copy(pa).project(prueba); const ya = q.y, xa = q.x;
        q.copy(pb).project(prueba);
        if (ya > piso && q.y < tope && Math.abs(xa) < .88 && Math.abs(q.x) < .88) { if (!mejor || d < mejor.d) mejor = { d, f }; break; }
      }
    }
    const dist = (mejor ? mejor.d : 160) * zoomU;
    quiereMira.copy(a).lerp(b, mejor ? mejor.f : .5);
    quierePos.copy(quiereMira).addScaledVector(atras, dist * Math.cos(el2)).add(new TH.Vector3(0, dist * Math.sin(el2), 0));
  }

  // ---------- Gestos: un dedo gira, dos dedos o la rueda acercan ----------
  const dedos = new Map(); let pellizco = 0;
  const sep = () => { const [p, q] = [...dedos.values()]; return Math.hypot(p[0] - q[0], p[1] - q[1]); };
  const tocado = () => { if (cine) { const fin = cine.fin; cine = null; fin && fin(); } tour = null; if (sigue && Rr && paso >= 0) { sigue = false; opts.alMover && opts.alMover(); } };
  el.addEventListener('pointerdown', e => { if (cine) tocado(); el.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); pellizco = dedos.size === 2 ? sep() : 0; });
  el.addEventListener('pointermove', e => {
    const p = dedos.get(e.pointerId); if (!p) return;
    if (dedos.size === 1) { giro -= (e.clientX - p[0]) * .006; inclina = Math.max(-.5, Math.min(.45, inclina - (e.clientY - p[1]) * .004)); }
    dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (dedos.size === 2) { const d = sep(); if (pellizco && d) zoomU = Math.max(.35, Math.min(1.8, zoomU * pellizco / d)); pellizco = d; }
    tocado(); objetivo();
  });
  const suelta = e => { dedos.delete(e.pointerId); pellizco = dedos.size === 2 ? sep() : 0; };
  el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', suelta);
  if (opts.rueda !== false) el.addEventListener('wheel', e => { e.preventDefault(); zoomU = Math.max(.35, Math.min(1.8, zoomU * (1 + Math.max(-.25, Math.min(.25, e.deltaY * .001))))); tocado(); objetivo(); }, { passive: false });

  // ---------- Ciclo: siempre animado mientras se ve ----------
  let vivo = true, visible = true, activo = true, raf = 0, ult = performance.now(), primera = true;
  function cuadro() {
    const ahora = performance.now();   // misma base que t0 del recorrido (el sello de rAF puede venir de otro reloj)
    raf = 0; if (!vivo) return;
    const real = Math.min(.25, (ahora - ult) / 1000), dt = Math.min(.05, real); ult = ahora;
    let k = 1 - Math.exp(-real * 3.2);   // suavizado de la cámara (sin rebote)
    // Entrada de cine: desde la calle cruza la puerta y sube hasta la vista general (se salta con un toque)
    let fovCine = 0;
    if (cine) {
      const u = Math.max(0, Math.min(1, (ahora - cine.t0) / cine.dur));
      const a = suave(Math.min(1, u / .5)), b = u < .42 ? 0 : suave((u - .42) / .58);
      const pos = cine.afuera.clone().lerp(cine.adentro, a).lerp(quierePos, b), mira = cine.mira.clone().lerp(quiereMira, b);
      camPos.copy(pos); camMira.copy(mira); k = 0; primera = false; fovCine = 58 - 18 * b;
      if (u >= 1) { const fin = cine.fin; cine = null; fin && fin(); }
    }
    // La ruta se dibuja de la entrada a las cajas, tramo por tramo
    if (dib) {
      const u = Math.min(1, (ahora - dib.t0) / dib.dur); let falta = u * dib.total;
      for (const g of dib.geos) { const n = g.index.count, v = Math.max(0, Math.min(n, Math.round(falta / g.userData.largo * n / 6) * 6)); g.setDrawRange(0, v); falta -= g.userData.largo; }
      numeros.visible = u > .98;
      if (u >= 1) { dib.geos.forEach(g => g.setDrawRange(0, Infinity)); dib = null; numeros.visible = true; }
    }
    if (tour && sigue && ahora >= tour.t0) {
      const u = (ahora - tour.t0) / 1000 / tour.dur;
      if (u > 1.35) { tour = null; objetivo(); }
      else {
        // la cámara va 13 unidades detrás del punto que avanza, a 2,9 m de altura; al llegar mira la parte alta
        // de la góndola, para que se vean los haces y el letrero "Vaya aquí" juntos
        const e = suave(Math.min(1, u)), d = e * tour.L, c = sobre(tour.pts, d - 13 - e * 4), m = sobre(tour.pts, d + 9);
        const mira = P(m.x, m.y, 1.8), fin = P(tour.fin[0], tour.fin[1], ALTO_G * .9), w = Math.max(0, Math.min(1, (e - .6) / .4));
        quierePos.copy(P(c.x, c.y, 5.8 + e * 2.2)); quiereMira.copy(mira.lerp(fin, w * w * .85));
        // nunca pegada al destino: al menos 15 unidades en el piso (si no, una nevera llena toda la pantalla)
        const dx = quierePos.x - fin.x, dz = quierePos.z - fin.z, dd = Math.hypot(dx, dz);
        if (dd < 15) { const k2 = dd > .01 ? 15 / dd : 0; quierePos.x = fin.x + (dd > .01 ? dx * k2 : 0); quierePos.z = fin.z + (dd > .01 ? dz * k2 : 15); }
        k = 1 - Math.exp(-real * 4.5);
      }
    }
    // Lente: abierto (62°) en el recorrido, como la cámara de un teléfono; cerrado (40°) en las vistas desde arriba
    const fovQ = fovCine || (tour && sigue ? 62 : 40);
    if (Math.abs(cam.fov - fovQ) > .05) { cam.fov += (fovQ - cam.fov) * k; cam.updateProjectionMatrix(); fijos.forEach(escalaFija); }
    if (primera) { camPos.copy(quierePos).add(new TH.Vector3(0, grande * .5, grande * .3)); camMira.copy(quiereMira); primera = false; }
    camPos.lerp(quierePos, k); camMira.lerp(quiereMira, k);
    cam.position.copy(camPos); cam.lookAt(camMira);
    const t = ahora / 1000;
    matAhora.map.offset.x = -t * 1.2;                            // flechas que avanzan por la ruta
    separarNumeros(t);
    destino.children.forEach((c, i) => { if (c.geometry === geoAro) { const f = (t * .8 + i * .1) % 1; c.scale.setScalar(1 + f * 1.4); c.material.opacity = .8 * (1 - f); } });
    matHaz.opacity = .35 + Math.sin(t * 3) * .15;
    if (letreroDestino) letreroDestino.position.y = letreroDestino.userData.y0 + Math.sin(t * 1.6) * .4;
    if (yo.visible) {
      const aro = yo.getObjectByName('aro'), f = (t * .9) % 1; aro.scale.setScalar(1 + f * 1.6); aro.material.opacity = .55 * (1 - f);
      const cm = yo.userData.camino;
      if (cm && cm.length > 1) {   // camina por el tramo que acaba de recorrer hasta su punto nuevo
        const dur = .9, u = Math.min(1, (ahora - yo.userData.t0) / 1000 / dur), e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        let total = 0; const seg = []; for (let i = 0; i < cm.length - 1; i++) { const l = Math.hypot(cm[i + 1][0] - cm[i][0], cm[i + 1][1] - cm[i][1]); seg.push(l); total += l; }
        let d = e * total, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const f2 = seg[i] ? d / seg[i] : 1, x = cm[i][0] + (cm[i + 1][0] - cm[i][0]) * f2, y = cm[i][1] + (cm[i + 1][1] - cm[i][1]) * f2;
        yo.position.copy(P(x, y)); yo.rotation.y = Math.atan2(-(cm[i + 1][0] - cm[i][0]), -(cm[i + 1][1] - cm[i][1]));
        if (u >= 1) { yo.userData.camino = null; yo.position.copy(yo.userData.meta); }
      } else {
        if (yo.userData.meta) yo.position.lerp(yo.userData.meta, k);
        if (yo.userData.rumbo !== undefined) { let dr = yo.userData.rumbo - yo.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); yo.rotation.y += dr * Math.min(1, dt * 6); }
      }
      yo.children[1].position.y = 1.25 + Math.abs(Math.sin(t * 3)) * (cm ? .12 : .03);   // paso o respiración
    }
    for (const c of categorias) c.visible = c.position.distanceToSquared(cam.position) < 55 * 55;
    r.render(sc, cam);
    pedir();
  }
  const pedir = () => { if (!raf && vivo && visible && activo && !document.hidden) raf = requestAnimationFrame(cuadro); };
  const io = new IntersectionObserver(es => { visible = es[0] ? es[0].isIntersecting : true; if (visible) { ult = performance.now(); pedir(); } });
  io.observe(el);
  const alVer = () => { if (!document.hidden) { ult = performance.now(); pedir(); } };
  document.addEventListener('visibilitychange', alVer);
  const tam = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h;
    const arriba = opts.arriba || 0, abajo = opts.abajo || 0;   // px tapados por botones flotantes arriba y por una tarjeta abajo
    if (arriba || abajo) cam.setViewOffset(w, h + arriba + abajo, 0, abajo, w, h); else cam.clearViewOffset();
    cam.updateProjectionMatrix(); altoLienzo = h + arriba + abajo; fijos.forEach(escalaFija);
    if (sigue && !tour && Rr && paso >= 0) objetivo();   // el encuadre depende del alto visible
    pedir(); };
  const ro = new ResizeObserver(tam); ro.observe(host); tam();
  el.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; });
  el.addEventListener('webglcontextrestored', () => pedir());
  general(); pedir();

  const api = {
    el,
    ruta,
    estado: () => ({ tour: !!tour, sigue, paso, cam: cam.position.toArray().map(n => +n.toFixed(1)), mira: camMira.toArray().map(n => +n.toFixed(1)), fin: tour ? P(tour.fin[0], tour.fin[1]).toArray().map(n => +n.toFixed(1)) : null }),
    seguir(v) { sigue = v; if (v) { giro = 0; inclina = 0; zoomU = 1; empezarTour(); } else tour = null; objetivo(); },
    vista() { sigue = false; tour = null; giro = 0; inclina = 0; zoomU = 1; general(); },
    // Cámara de cine: de la calle, por la puerta, hasta la vista general. alTerminar corre al final o al saltarla.
    entrada(ms = 5000, alTerminar) {
      sigue = false; tour = null; giro = 0; inclina = 0; zoomU = 1; general();
      const d = T.entrada.puerta, hor = d.y1 === d.y2, mx = (d.x1 + d.x2) / 2, my = (d.y1 + d.y2) / 2;
      const nx = hor ? 0 : (d.x1 <= 1 ? 1 : -1), ny = hor ? (d.y1 <= 1 ? 1 : -1) : 0;   // hacia adentro de la tienda
      cine = { t0: performance.now(), dur: ms, fin: alTerminar, afuera: P(mx - nx * 34, my - ny * 34, 2.4), adentro: P(mx + nx * 20, my + ny * 20, 3.4), mira: P(mx + nx * 80, my + ny * 80, 2) };
      pedir();
    },
    dibujar(ms = 2200) { const geos = geoRuta.slice(); if (!geos.length) return; dib = { t0: performance.now(), dur: ms, geos, total: geos.reduce((a, g) => a + g.userData.largo, 0) }; numeros.visible = false; pedir(); },
    saltar() { tocado(); },
    girar(v) { giro = v; objetivo(); },
    activo(v) { activo = v; if (v) { ult = performance.now(); pedir(); } else { cancelAnimationFrame(raf); raf = 0; } },
    destruir() {
      vivo = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', alVer);
      geoRuta.forEach(gm => gm.dispose());
      sc.traverse(o => { if (o.isSprite) { o.material.map && o.material.map.dispose(); o.material.dispose(); } });
      bolsa.forEach(o => o.dispose && o.dispose()); r.dispose(); r.forceContextLoss(); el.remove(); delete host.__guia;
    }
  };
  host.__guia = api;   // para las pruebas automáticas (estado de la cámara)
  return api;
};
})(typeof window !== 'undefined' ? window : globalThis);
