/* Pincart · motor de ruta (sin DOM): grafo de corredores, Dijkstra, vecino más cercano y 2-opt.
   Lo usan la app (web/app.js), la landing y las pruebas (tests/_cargar.mjs).
   Uso: const M = PincartMotor(T, P)  ->  M.plan(ids, inicio, tail), M.toSteps(plan), M.keyOf(p)
   T: la tienda (corredores, cajas, metrosPorUnidad). P: mapa id -> producto (con x, y). */
(function (g){
g.PincartMotor = function PincartMotor(T, P){
function buildGraph(stops){
  const nodes = [], key = {}, adj = [];
  const node = (x, y) => { const k = x.toFixed(2) + ',' + y.toFixed(2); if (key[k] == null){ key[k] = nodes.length; nodes.push([x, y]); adj.push([]); } return key[k]; };
  const segs = [];
  for (const pl of T.corredores) for (let i = 0; i < pl.length - 1; i++) segs.push([pl[i], pl[i + 1], []]);
  stops.forEach((st, si) => {
    let best = null;
    segs.forEach(sg => {
      const [a, b] = sg, dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
      const t = Math.max(0, Math.min(1, ((st.x - a[0]) * dx + (st.y - a[1]) * dy) / L));
      const px = a[0] + t * dx, py = a[1] + t * dy, d = Math.hypot(st.x - px, st.y - py);
      if (!best || d < best.d - 1e-9) best = { d, sg, t, px, py };
    });
    st.pick = [best.px, best.py]; best.sg[2].push({ t: best.t, si });
  });
  const link = (i, j) => { if (i === j) return; const w = Math.hypot(nodes[i][0] - nodes[j][0], nodes[i][1] - nodes[j][1]); adj[i].push([j, w]); adj[j].push([i, w]); };
  segs.forEach(([a, b, ins]) => {
    ins.sort((p, r) => p.t - r.t);
    let prev = node(a[0], a[1]);
    ins.forEach(p => { const n = node(...stops[p.si].pick); stops[p.si].node = n; link(prev, n); prev = n; });
    link(prev, node(b[0], b[1]));
  });
  return { nodes, adj };
}
function dijkstra(G, src){
  const n = G.nodes.length, dist = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false);
  dist[src] = 0;
  for (let it = 0; it < n; it++){
    let u = -1; for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || dist[u] === Infinity) break; done[u] = true;
    for (const [v, w] of G.adj[u]) if (dist[u] + w < dist[v]){ dist[v] = dist[u] + w; prev[v] = u; }
  }
  return { dist, prev };
}
const pathPts = (G, sp, t) => { const out = []; for (let v = t; v !== -1; v = sp.prev[v]) out.push(G.nodes[v]); return out.reverse(); };
const len = (r, M) => r.slice(1).reduce((a, v, i) => a + M[r[i]][v], 0);
function nearest(M, start, cands, end){
  const r = [start], left = new Set(cands);
  while (left.size){ const a = r[r.length - 1]; let b = null; for (const c of left) if (b === null || M[a][c] < M[a][b]) b = c; r.push(b); left.delete(b); }
  r.push(end); return r;
}
function twoOpt(r, M){
  let better = true;
  while (better){
    better = false;
    for (let i = 1; i < r.length - 2; i++) for (let j = i + 1; j < r.length - 1; j++){
      const d = M[r[i - 1]][r[j]] + M[r[i]][r[j + 1]] - M[r[i - 1]][r[i]] - M[r[j]][r[j + 1]];
      if (d < -1e-6){ r.splice(i, j - i + 1, ...r.slice(i, j + 1).reverse()); better = true; }
    }
  }
  return r;
}
/* Ruta: desde start, recorre ids (orden óptimo), luego tail (los que no encontró), y termina en cajas */
function plan(ids, start, tail = []){
  const stops = [{ x: start.x, y: start.y }, ...ids.map(id => ({ ...P[id] })), ...tail.map(id => ({ ...P[id], tail: true })), { x: T.cajas.x, y: T.cajas.y }];
  const G = buildGraph(stops), sps = stops.map(st => dijkstra(G, st.node));
  const M = stops.map((_, i) => stops.map(t => sps[i].dist[t.node]));
  const end = stops.length - 1, A = ids.map((_, i) => i + 1), B = tail.map((_, i) => ids.length + 1 + i);
  const nn1 = nearest(M, 0, A, end), nnLen = len(nn1, M);
  const r1 = twoOpt(nn1.slice(), M); r1.pop();
  const r2 = twoOpt(nearest(M, r1[r1.length - 1], B, end), M);
  const order = r1.concat(r2.slice(1));
  const legs = order.slice(1).map((v, i) => pathPts(G, sps[order[i]], stops[v].node));
  const u = T.metrosPorUnidad;
  const seq = order.slice(1, -1).map((si, k) => {
    const p = stops[si], leg = legs[k];
    let a = null; for (let j = leg.length - 2; j >= 0; j--) if (Math.hypot(leg[j][0] - p.pick[0], leg[j][1] - p.pick[1]) > .01){ a = leg[j]; break; }
    let dir = a ? [p.pick[0] - a[0], p.pick[1] - a[1]] : null;
    if (!dir){ const nx = legs[k + 1].find(z => Math.hypot(z[0] - p.pick[0], z[1] - p.pick[1]) > .01); dir = nx ? [nx[0] - p.pick[0], nx[1] - p.pick[1]] : [0, -1]; }
    const cross = dir[0] * (p.y - p.pick[1]) - dir[1] * (p.x - p.pick[0]);
    return { ...p, side: cross > 0 ? 'derecho' : 'izquierdo', legLen: M[order[k]][si] * u };
  });
  const naive = [...Array(ids.length + 1).keys(), end];
  return { seq, legs, total: len(order, M) * u, nn: nnLen * u, naive: len(naive, M) * u };
}
const keyOf = p => p.pasillo ? 'a' + p.pasillo : 's' + p.seccion;
function toSteps(pl){
  const steps = [];
  pl.seq.forEach((p, i) => {
    let st = steps[steps.length - 1];
    if (!st || st.key !== keyOf(p)){ st = { key: keyOf(p), items: [], path: [], len: 0 }; steps.push(st); }
    st.items.push({ ...p, st: 'pend' }); st.path = st.path.concat(pl.legs[i]); st.len += p.legLen;
  });
  return { steps, final: { path: pl.legs[pl.legs.length - 1], len: pl.legs.length ? lenPts(pl.legs[pl.legs.length - 1]) : 0 } };
}
const lenPts = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0) * T.metrosPorUnidad;
return { buildGraph, dijkstra, nearest, twoOpt, plan, toSteps, keyOf, len, lenPts };
};
})(typeof window !== 'undefined' ? window : globalThis);
