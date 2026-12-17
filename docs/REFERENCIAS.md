# Referencias

## Producto: modo tienda (Target y Walmart)

Patrón que se copia: la app cambia al entrar a la tienda; cada producto tiene una dirección fija (pasillo y zona) que se ve igual en la búsqueda, la lista, el mapa y el letrero físico; la lista y el mapa están unidos; la lista muestra el total y se tacha; y hay plan B cuando no hay producto. Ninguna de las dos arma la ruta: esa es la diferencia de Pincart.

- Walmart, Store Assistant (lista con pasillo, total e ir tachando): https://corporate.walmart.com/news/2018/02/08/your-shopping-trip-just-got-easier-with-this-new-store-assistant
- Walmart, mapas y letreros amarillos al final del pasillo: https://corporate.walmart.com/news/2019/11/27/walmart-apps-store-maps-help-customers-find-time-and-products-this-holiday-season
- Walmart, pasillo, sección y módulo: https://sparkdriverapp-walmart.helpdocs.io/l/en/article/u38zshx2gj-shopping-an-order
- Walmart y NaviLens (códigos en los letreros de pasillo): https://www.navilens.com/en/case-studies/walmart-dallas
- Target, modo tienda con lista sobre el mapa: https://appadvice.com/appnn/2015/08/shop-smarter-and-faster-with-new-target-features
- Target, beacons en la iluminación: https://techcrunch.com/2017/09/20/target-rolls-out-bluetooth-beacon-technology-in-stores-to-power-new-indoor-maps-in-its-app
- Críticas que hay que evitar: un modo tienda poco intuitivo (https://talkbusiness.net/2018/06/user-review-walmart-shopping-assistant-app-isnt-instinctive/) y un mapa no accesible (https://applevis.com/comment/183745)

## Ubicación dentro de la tienda

- La web no puede leer beacons en iPhone: Safari no implementa Web Bluetooth. Por eso la ubicación va en la app Android (Capacitor + `@capacitor-community/bluetooth-le`).
- Orden recomendado: QR en los letreros de pasillo y "Ya lo tengo" como puntos de control (sin hardware); después, beacons BLE (1–5 m de precisión, bajo costo).
- Comparativa de tecnologías (BLE, UWB, luz visible y cálculo por pasos): https://pmc.ncbi.nlm.nih.gov/articles/PMC5336038/table/sensors-17-00341-t001

## Claude Code

- Ajustes y precedencia: https://code.claude.com/docs/en/settings.md
- Permisos y modo bypass (las reglas de bloqueo aplican también en bypass; `defaultMode: bypassPermissions` no funciona desde los ajustes del proyecto, por eso se pasa con `--settings`): https://code.claude.com/docs/en/permission-modes.md
- Hooks: https://code.claude.com/docs/en/hooks.md
- CLAUDE.md y `.claude/rules/` con `paths`: https://code.claude.com/docs/en/memory.md

## Licencias de recursos

- Íconos de producto: Lucide (licencia ISC), copiados en `web/iconos.js` desde lucide-static.
- Fuente Instrument Sans (OFL): `web/fonts/instrument-sans-latin.woff2` con su `OFL.txt`. Va dentro del proyecto para que funcione sin internet.
- three.js 0.187 (MIT): `web/vendor/three-pincart.min.js` con su licencia. Es un paquete recortado (esbuild, IIFE con el global `THREE`) que trae solo las clases de `scripts/three/entrada.mjs`. Para agregar una clase: editar la entrada y correr `pwsh -File scripts/empaquetar-three.ps1` (instala three y esbuild en `D:\dev-cache\tmp\three` y lo borra al terminar). La prueba `sin-internet` falla si la app usa una clase que el paquete no trae.

## 3D y guía

- Lo aprendido de Antesala (`D:\Repositorios\Antesala`, solo lectura): liberar todo al cerrar, ResizeObserver, pérdida de contexto WebGL, resolución hasta 1,5x.
- Lente de 62° durante el recorrido y 40° en vistas desde arriba: con 40° en un celular vertical el recorrido se ve como por un tubo.
- Letreros que guían con tamaño fijo en pantalla (`sizeAttenuation: false`), para que se lean de cerca y de lejos.

## Lector de QR y cuentas
- `@capacitor/barcode-scanner` 2.x (oficial de Capacitor 7): Android e iPhone. En Android usa ML Kit o ZXing; en iPhone, la cámara del sistema. Permiso de cámara en el manifiesto de Android y `NSCameraUsageDescription` en iOS.
- En el navegador: `BarcodeDetector` (Chrome en Android). Safari en iPhone no lo trae: allí la cámara del teléfono abre el enlace del letrero directamente.
- Cuentas: `@capgo/capacitor-social-login` (Google y Apple en Android e iPhone) + Supabase Auth `signInWithIdToken` (ver docs/CUENTAS.md). No instalado todavía: falta elegir el servicio.

## Capacitor

- Capacitor 7 (Node 20+). El 8 pide Node 24. Android necesita JDK 21 y el SDK en `D:\Android\sdk`.
