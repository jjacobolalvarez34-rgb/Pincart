/* Pincart · dónde está la persona dentro de la tienda. Tres fuentes y una sola respuesta: {x, y, etiqueta, codigo, fuente}.
   - simulada: la entrada; el recorrido avanza parada por parada cuando la persona dice "Ya lo tengo".
   - qr: cada letrero de pasillo lleva un enlace  .../app/?tienda=<id>&aqui=<código>. La cámara normal del teléfono
     lo abre sin ningún plugin; el lector dentro de la app (pendiente) entregará el mismo texto a desdeTexto().
     Códigos: P<n> (mitad del pasillo n), P<n>A y P<n>B (sus dos puntas, a y b del plano), S<código o id de sección>.
   - beacons: formato Eddystone, que sirve en Android y en iPhone. Pendiente: hoy no hay fuente y responde null.
   Todo punto cae sobre un corredor caminable: el motor de ruta lo proyecta al corredor más cercano. */
(function(g){
  function crear(T){
    const medio = (a, b) => ({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 });
    const lugar = (pt, etiqueta, codigo) => ({ x: pt.x, y: pt.y, etiqueta, codigo, fuente: 'qr' });
    // El letrero de una sección cuelga frente a ella, sobre el corredor más cercano.
    function alCorredor(pt){
      let mejor = pt, dmin = Infinity;
      for (const [a, b] of T.corredores || []){
        const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((pt.x - a[0]) * dx + (pt.y - a[1]) * dy) / l2));
        const q = { x: a[0] + t * dx, y: a[1] + t * dy }, d = Math.hypot(q.x - pt.x, q.y - pt.y);
        if (d < dmin){ dmin = d; mejor = q; }
      }
      return mejor;
    }

    function desdeCodigo(c){
      c = String(c || '').trim().toUpperCase();
      let m = c.match(/^P(\d{1,3})([AB])?$/);
      if (m){
        const p = T.pasillos.find(z => z.numero === +m[1]); if (!p) return null;
        const pt = m[2] ? { x: p[m[2].toLowerCase()][0], y: p[m[2].toLowerCase()][1] } : medio(p.a, p.b);
        return lugar(pt, 'Pasillo ' + p.numero, c);
      }
      m = c.match(/^S([A-Z0-9-]{1,40})$/);
      if (m){
        const s = (T.secciones || []).find(z => String(z.codigo).toUpperCase() === m[1] || String(z.id).toUpperCase() === m[1]);
        return s ? lugar(alCorredor(medio(s.a, s.b)), s.nombre, c) : null;
      }
      return null;
    }

    // Texto leído de un QR: el enlace completo o el código suelto. Si es de otra tienda, lo dice.
    function desdeTexto(t){
      t = String(t || '').trim();
      if (/^https?:\/\//i.test(t)){
        let u; try { u = new URL(t); } catch(e){ return null; }
        const tienda = u.searchParams.get('tienda');
        if (tienda && tienda !== T.id) return { otraTienda: tienda };
        return desdeCodigo(u.searchParams.get('aqui'));
      }
      return desdeCodigo(t);
    }

    // Todos los letreros de la tienda, para imprimirlos o probarlos.
    const letreros = () => [
      ...T.pasillos.flatMap(p => ['A', 'B'].map(k => desdeCodigo('P' + p.numero + k))),
      ...(T.secciones || []).map(s => desdeCodigo('S' + s.codigo))
    ].filter(Boolean);

    const entrada = () => ({ x: T.entrada.x, y: T.entrada.y, etiqueta: 'Entrada', codigo: null, fuente: 'simulada' });
    return { desdeCodigo, desdeTexto, letreros, entrada, beacons: null };
  }
  g.PincartUbicacion = { crear };
})(typeof window !== 'undefined' ? window : globalThis);
