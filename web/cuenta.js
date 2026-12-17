/* Pincart · cuentas (interfaz lista, sin servidor todavía).
   La app solo habla con PincartCuenta. Cuando se elija el proveedor (ver "Para decidir" en docs/PENDIENTES.md),
   se reemplaza el cuerpo de estas funciones y nada más cambia en la app.
   Regla: la cuenta nunca es obligatoria. Sin cuenta, la lista vive en este celular (localStorage).
   Todas devuelven promesas con { ok, motivo?, usuario? }. motivo 'pronto' = las cuentas aún no están activas. */
(function (g) {
  const CLAVE = 'pincart-cuenta';
  const SERVIDOR = null;   // URL del servicio de cuentas cuando exista
  const pronto = () => Promise.resolve({ ok: false, motivo: 'pronto' });
  const correoValido = c => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(c).trim());
  g.PincartCuenta = {
    activa: !!SERVIDOR,
    correoValido,
    actual() { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } },
    conProveedor(proveedor) { return pronto(proveedor); },                 // 'google' | 'apple'
    pedirCodigo(correo) { return correoValido(correo) ? pronto() : Promise.resolve({ ok: false, motivo: 'correo' }); },
    verificar(correo, codigo) { return /^\d{6}$/.test(codigo) ? pronto() : Promise.resolve({ ok: false, motivo: 'codigo' }); },
    salir() { try { localStorage.removeItem(CLAVE); } catch (e) {} return Promise.resolve({ ok: true }); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
