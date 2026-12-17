/* Pincart · datos sin internet.
   Cada archivo de datos (índice y tiendas) se guarda en el teléfono la primera vez que llega.
   - Si ya hay copia guardada, la red tiene 0,8 s para responder; si no alcanza, se usa la copia y la red
     termina en segundo plano para la próxima vez. Nunca se deja la pantalla esperando.
   - Solo se reemplaza la copia si lo nuevo pasa la validación y no es una versión más vieja.
   - estado() dice si se está sin conexión y de qué fecha es la copia en uso, para el aviso discreto.
   El almacén es IndexedDB; las pruebas le pasan uno en memoria con crear({ traer, almacen }). */
(function(g){
  const espera = (ms, v) => new Promise(ok => setTimeout(() => ok(v), ms));

  function almacenIDB(){
    let bdP = null;
    const bd = () => bdP || (bdP = new Promise((ok, mal) => {
      if (!g.indexedDB) return mal(new Error('Sin IndexedDB'));
      const r = g.indexedDB.open('pincart', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('datos');
      r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); r.onblocked = () => mal(new Error('IndexedDB bloqueada'));
    }));
    return {
      async leer(k){
        try {
          const b = await Promise.race([bd(), espera(400, null)]); if (!b) return null;
          return await new Promise(ok => { const r = b.transaction('datos').objectStore('datos').get(k); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); });
        } catch(e){ return null; }
      },
      async guardar(k, v){
        try {
          const b = await bd();
          await new Promise(ok => { const t = b.transaction('datos', 'readwrite'); t.objectStore('datos').put(v, k); t.oncomplete = t.onerror = t.onabort = ok; });
        } catch(e){}
      }
    };
  }

  const finito = Number.isFinite;
  function validaTienda(d, id){
    return !!d && finito(d.version) && !!d.tienda && (!id || d.tienda.id === id)
      && Array.isArray(d.tienda.pasillos) && Array.isArray(d.productos) && d.productos.length > 0
      && d.productos.every(p => p && p.id && p.nombre && finito(p.x) && finito(p.y));
  }
  const validaIndice = d => !!d && Array.isArray(d.tiendas) && d.tiendas.length > 0 && d.tiendas.every(t => t && t.id && t.archivo);

  function crear(op = {}){
    const traer = op.traer || (u => fetch(u).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }));
    const almacen = op.almacen || almacenIDB();
    const plazo = op.plazo ?? 800;
    const enLinea = op.enLinea || (() => !g.navigator || g.navigator.onLine !== false);
    const est = { sinRed: false, fecha: null };
    const avisos = new Set();
    const avisar = () => avisos.forEach(f => { try { f(estado()); } catch(e){} });
    const estado = () => ({ sinRed: est.sinRed || !enLinea(), fecha: est.fecha });

    // Guarda d si es válido, distinto de lo guardado y no más viejo. Devuelve el registro vigente.
    async function poner(url, d, antes){
      const v = x => (x && finito(x.version)) ? x.version : 0;
      if (antes && (v(d) < v(antes.datos) || JSON.stringify(d) === JSON.stringify(antes.datos))) return antes;
      const reg = { datos: d, fecha: Date.now() };
      await almacen.guardar(url, reg);
      return reg;
    }

    async function obtener(url, valida){
      const antes = await almacen.leer(url);
      const red = Promise.resolve().then(() => traer(url)).then(d => { if (!valida(d)) throw new Error('Datos no válidos: ' + url); return d; });
      if (!antes || !valida(antes.datos)){
        const d = await red;                     // sin copia no hay de dónde más sacar
        const reg = await poner(url, d, null);
        est.sinRed = false; est.fecha = reg.fecha; avisar();
        return d;
      }
      const r = await Promise.race([red.then(d => ({ d }), e => ({ falla: e })), espera(plazo, { tarde: true })]);
      if (r.d){
        const reg = await poner(url, r.d, antes);
        est.sinRed = false; est.fecha = reg.fecha; avisar();
        return reg.datos;
      }
      est.sinRed = !!r.falla; est.fecha = antes.fecha; avisar();
      if (r.tarde) red.then(d => poner(url, d, antes).then(() => { est.sinRed = false; avisar(); }), () => { est.sinRed = true; avisar(); });
      return antes.datos;
    }

    if (g.addEventListener) { g.addEventListener('online', avisar); g.addEventListener('offline', avisar); }
    return {
      indice: url => obtener(url, validaIndice),
      tienda: (url, id) => obtener(url, d => validaTienda(d, id)),
      estado,
      alCambiar(f){ avisos.add(f); return () => avisos.delete(f); },
      validaTienda, validaIndice
    };
  }

  g.PincartDatos = { crear };
})(typeof window !== 'undefined' ? window : globalThis);
