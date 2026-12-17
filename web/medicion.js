/* Pincart · registro anónimo de lo que pasa en la tienda (para el panel del supermercado).
   Qué se guarda y por qué: docs/DATOS.md. Esquema del servidor: db/migraciones/0002_eventos.sql (mismos nombres).
   Reglas:
   - Nada identifica a la persona: "visita" es un código al azar que cambia en cada visita.
   - Todo queda en este celular hasta que la persona acepte compartirlo (se pregunta al terminar el recorrido).
     Si dice que no, se borra. Su respuesta se recuerda y se puede cambiar en "Datos y privacidad".
   - Una búsqueda que parece un correo o un teléfono no se guarda.
   - Sin servidor todavía (ENVIAR_A = null): con permiso, los eventos esperan en el celular (máximo MAX). */
(function (g) {
  const COLA = 'pincart-eventos', PERMISO = 'pincart-compartir', MAX = 600;
  const ENVIAR_A = null;   // URL del servicio de eventos cuando exista (POST JSON { eventos: [...] })
  const ls = { get(k){ try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v){ try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
  const dos = n => String(n).padStart(2, '0');
  const ahora = () => { const d = new Date(); return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())} ${dos(d.getHours())}:${dos(d.getMinutes())}`; };
  const azar = () => (g.crypto && g.crypto.randomUUID) ? g.crypto.randomUUID() : 'v' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  // En minúsculas, como se escribió; fuera lo que parezca un dato personal
  function termino(t){
    const s = String(t || '').toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 40);
    if (s.length < 3 || s.includes('@') || s.replace(/\D/g, '').length >= 7) return null;
    return s;
  }
  function crear(){
    let visita = null, tienda = null, cola = [], ultimaBusqueda = '', vistos = new Set(), alCambiar = () => {};
    try { cola = JSON.parse(ls.get(COLA) || '[]'); } catch (e) { cola = []; }
    const guardar = () => { if (cola.length > MAX) cola = cola.slice(-MAX); ls.set(COLA, cola.length ? JSON.stringify(cola) : null); };
    const permiso = () => ls.get(PERMISO);   // 'si' | 'no' | null (no se ha preguntado)
    function registrar(tipo, datos = {}){
      if (!visita || permiso() === 'no') return false;
      cola.push({ visita, tienda_id: tienda, tipo, fecha: ahora(), ...datos });
      guardar(); alCambiar();
      return true;
    }
    function enviar(){
      if (permiso() !== 'si' || !cola.length) return Promise.resolve({ ok: true, enviados: 0 });
      if (!ENVIAR_A || (g.navigator && g.navigator.onLine === false)) return Promise.resolve({ ok: false, motivo: ENVIAR_A ? 'sin-red' : 'sin-servicio' });
      const lote = cola.slice();
      return fetch(ENVIAR_A, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ eventos: lote }), keepalive: true })
        .then(r => { if (!r.ok) throw new Error(r.status); cola = cola.slice(lote.length); guardar(); return { ok: true, enviados: lote.length }; })
        .catch(() => ({ ok: false, motivo: 'error' }));
    }
    return {
      termino,
      // Una visita por tienda abierta. origen: 'qr_carrito' | 'qr_letrero' | 'enlace' | 'directo'
      iniciar(idTienda, origen){
        if (tienda === idTienda && visita) return;
        visita = azar(); tienda = idTienda; ultimaBusqueda = ''; vistos = new Set();
        registrar('visita', { origen });
      },
      busqueda(t, resultados){
        const s = termino(t);
        if (!s || s === ultimaBusqueda) return false;
        ultimaBusqueda = s;
        return registrar('busqueda', { termino: s, resultados });
      },
      agregar(id, cantidad = 1){ return registrar('agregar', { producto_id: id, cantidad }); },
      ruta(metros, metrosLista){ return registrar('ruta', { metros: Math.round(metros), metros_lista: Math.round(metrosLista) }); },
      // Una sola vez por producto y visita: lo que cuenta es la primera respuesta
      parada(id, lugar, resultado){
        const k = id + resultado; if (vistos.has(k)) return false;
        vistos.add(k); return registrar('parada', { producto_id: id, lugar, resultado });
      },
      ubicacion(codigo){ return codigo ? registrar('ubicacion', { lugar: codigo }) : false; },
      fin(metros, segundos){ return registrar('fin', { metros: Math.round(metros), segundos: Math.round(segundos) }); },
      permiso,
      fijar(v){ ls.set(PERMISO, v); if (v === 'no'){ cola = []; guardar(); } else enviar(); alCambiar(); },
      pendientes(){ return cola.length; },
      eventos(){ return cola.slice(); },
      enviar,
      alCambiar(fn){ alCambiar = fn || (() => {}); }
    };
  }
  // Por dónde llegó la persona: el QR del carrito trae ?origen=carrito; el del letrero, ?aqui=
  function origenDe(loc, referente){
    const q = new URLSearchParams(loc.search || '');
    if (q.get('origen') === 'carrito') return 'qr_carrito';
    if (q.get('aqui')) return 'qr_letrero';
    return referente ? 'enlace' : 'directo';
  }
  g.PincartMedicion = { crear, origenDe, termino };
})(typeof window !== 'undefined' ? window : globalThis);
