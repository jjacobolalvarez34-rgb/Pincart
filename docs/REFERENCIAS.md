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

- Íconos de producto: Lucide (licencia ISC), copiados en `ICONS` de web/app.js.
- Fuente Instrument Sans: Google Fonts (OFL).
- three.js r128 (MIT), cargado desde cdnjs.
