/* Pincart · cuentas con Google o con Apple (interfaz lista, sin servidor todavía).
   La app solo habla con PincartCuenta. Plan de conexión (docs/CUENTAS.md): en el celular, el plugin de inicio de
   sesión nativo entrega un idToken de Google o de Apple y el servicio de cuentas lo verifica; en la web, el mismo
   servicio hace el inicio de sesión por redirección. Al conectar, solo cambia el cuerpo de estas funciones.
   Reglas:
   - La cuenta nunca es obligatoria. Sin cuenta, la lista vive en este celular (localStorage).
   - Apple exige "Continuar con Apple" si se ofrece Google, y que la cuenta se pueda borrar desde la app (borrar()).
   - La cuenta guarda nombre y correo solo para sincronizar listas; nunca se une con los eventos de web/medicion.js.
   Todas devuelven promesas con { ok, motivo?, usuario? }. motivo 'pronto' = las cuentas aún no están activas. */
(function (g) {
  const CLAVE = 'pincart-cuenta';
  const SERVIDOR = null;   // URL del servicio de cuentas cuando exista
  const pronto = () => Promise.resolve({ ok: false, motivo: 'pronto' });
  const guardar = u => { try { u ? localStorage.setItem(CLAVE, JSON.stringify(u)) : localStorage.removeItem(CLAVE); } catch (e) {} };
  g.PincartCuenta = {
    activa: !!SERVIDOR,
    proveedores: ['apple', 'google'],
    // { id, nombre, correo, proveedor } o null
    actual() { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } },
    conProveedor(proveedor) { return this.proveedores.includes(proveedor) ? pronto() : Promise.resolve({ ok: false, motivo: 'proveedor' }); },
    salir() { guardar(null); return Promise.resolve({ ok: true }); },
    // Borra la cuenta y las listas guardadas en el servidor; en el celular queda la lista actual, sin cuenta
    borrar() { if (!SERVIDOR) { guardar(null); return Promise.resolve({ ok: true, motivo: 'local' }); } return pronto(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
