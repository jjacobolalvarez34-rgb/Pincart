/* Pincart · lector del código QR de los letreros de pasillo.
   - App nativa (Android e iPhone): plugin oficial @capacitor/barcode-scanner (pantalla de cámara del sistema).
   - Navegador con BarcodeDetector (Chrome en Android): cámara dentro de la página (#lector en index.html).
   - Otros navegadores (Safari en iPhone): no hay lector; se explica que la cámara del teléfono abre el enlace del letrero.
   PincartLector.leer() -> Promise<{ texto } | { cancelado: true } | { sinLector: true } | { error }>
   La app entrega el texto al evento 'pincart:aqui' (web/ubicacion.js lo interpreta). La imagen nunca se guarda. */
(function (g) {
  const nativo = () => { const C = g.Capacitor; return !!(C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.CapacitorBarcodeScanner); };
  const conDetector = () => 'BarcodeDetector' in g && !!(g.navigator.mediaDevices && g.navigator.mediaDevices.getUserMedia);
  const disponible = () => nativo() || conDetector();

  function leerNativo(){
    return g.Capacitor.Plugins.CapacitorBarcodeScanner.scanBarcode({
      hint: 0,                                  // QR_CODE
      scanInstructions: 'Apunte al código del letrero del pasillo',
      scanButton: false, cameraDirection: 1      // cámara de atrás
    }).then(r => r && r.ScanResult ? { texto: r.ScanResult } : { cancelado: true })
      .catch(e => /cancel/i.test(String(e && (e.message || e.code))) ? { cancelado: true } : { error: String(e && e.message || e) });
  }

  // Cámara en la página: se apaga al leer, al cancelar o si la persona sale de la app
  function leerWeb(){
    const caja = document.getElementById('lector'), video = caja.querySelector('video'), msg = caja.querySelector('[data-msg]');
    let flujo = null, vivo = true, fin;
    const listo = new Promise(r => fin = r);
    const cerrar = res => {
      if (!vivo) return; vivo = false;
      if (flujo) flujo.getTracks().forEach(t => t.stop());
      video.srcObject = null; caja.classList.remove('on'); caja.hidden = true;
      document.removeEventListener('visibilitychange', oculto);
      caja.querySelector('[data-cerrar]').removeEventListener('click', cancelar);
      fin(res);
    };
    const cancelar = () => cerrar({ cancelado: true });
    const oculto = () => { if (document.hidden) cancelar(); };
    caja.hidden = false; requestAnimationFrame(() => caja.classList.add('on'));
    msg.textContent = 'Apunte al código del letrero del pasillo';
    caja.querySelector('[data-cerrar]').addEventListener('click', cancelar);
    document.addEventListener('visibilitychange', oculto);
    let det;
    try { det = new g.BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { cerrar({ sinLector: true }); return listo; }
    g.navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(s => {
      if (!vivo){ s.getTracks().forEach(t => t.stop()); return; }
      flujo = s; video.srcObject = s; return video.play();
    }).then(() => {
      const mirar = () => {
        if (!vivo) return;
        det.detect(video).then(cod => {
          if (!vivo) return;
          if (cod && cod.length && cod[0].rawValue){ try { g.navigator.vibrate && g.navigator.vibrate(15); } catch (e) {} cerrar({ texto: cod[0].rawValue }); }
          else setTimeout(mirar, 140);
        }).catch(() => setTimeout(mirar, 300));
      };
      mirar();
    }).catch(e => cerrar(e && e.name === 'NotAllowedError' ? { error: 'permiso' } : { error: String(e && e.message || e) }));
    return listo;
  }

  g.PincartLector = {
    disponible, nativo,
    leer(){ return nativo() ? leerNativo() : conDetector() ? leerWeb() : Promise.resolve({ sinLector: true }); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
