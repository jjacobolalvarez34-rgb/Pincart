/* Pincart · puente con la app nativa (Capacitor). En el navegador no hace nada.
   - Barra de estado clara con íconos oscuros.
   - Botón "Atrás" de Android: retrocede dentro de la app (recorrido -> lista -> bienvenida) y solo al final sale.
   app.js escucha el evento 'pincart:atras' y llama a e.preventDefault() si pudo retroceder. */
(function () {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  document.documentElement.classList.add('nativa');
  const { StatusBar, App } = C.Plugins || {};
  try { StatusBar && StatusBar.setStyle({ style: 'LIGHT' }); StatusBar && StatusBar.setBackgroundColor && StatusBar.setBackgroundColor({ color: '#FFFFFF' }); } catch (e) {}
  if (App) App.addListener('backButton', () => {
    const e = new CustomEvent('pincart:atras', { cancelable: true });
    if (window.dispatchEvent(e)) App.minimizeApp ? App.minimizeApp() : App.exitApp();
  });
})();
