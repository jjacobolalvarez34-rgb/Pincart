# Pendientes

La primera tarea sin marcar de "Próximo" es la siguiente. Al terminar una: `[x]`, muévela a "Hecho" y anótala en la bitácora. Si no se puede terminar sin la persona, va a "Bloqueadas" con el motivo.

Meta: app para **Android y iPhone** (Capacitor, una sola base de código en `web/`) que funciona **sin internet** con lo que trae instalado o lo que guardó en la primera visita a cada tienda.

## Para decidir (Jacobo, en la mañana)
Cada punto trae lo que recomiendo y por qué. Mientras no se decida, sigo con la opción recomendada donde no sea irreversible.
- [ ] **Precios en la app.** Por el artículo 26 de la Ley 1480, si la app muestra un precio más bajo que el de la caja, el cliente puede exigirlo. Recomiendo no mostrar precios (o solo un total aproximado con aviso) hasta tener la actualización diaria desde el sistema de la tienda. Detalle en docs/COSTOS.md.
- [ ] **Cómo se cargan los productos en el piloto.** Recomiendo plantilla de Excel en el panel + tabla categoría a pasillo + modo levantamiento con el lector de códigos de barras (docs/COSTOS.md, sección 3). Son unas 2 a 4 semanas de desarrollo.
- [ ] **Dónde publicar la web y la landing.** Recomiendo **Cloudflare Pages** (gratis, rápido en Colombia, y la base de datos D1 y las funciones quedan en el mismo lugar). Vercel también sirve: dejo los dos archivos de configuración listos.
- [ ] **Servicio de cuentas.** Ya está decidido: solo Google y Apple (2026-12-17), y la pantalla está lista. Falta elegir el servicio: recomiendo **Supabase** (gratis al inicio, verifica los tokens de Google y Apple, y guarda las listas). Pasos y cuentas necesarias en `docs/CUENTAS.md`.
- [ ] **Compartir datos: preguntar o activado de entrada.** Hoy se pregunta una vez al final del recorrido y nada sale sin un sí (opt-in). Recomiendo dejarlo así: es lo más limpio con la Ley 1581 y con las tiendas de apps. Si prefieres activado de entrada con opción de apagarlo, se cambia en una línea (`web/medicion.js`).
- [ ] **Modelo de negocio** (gratis para quien compra y cobro a supermercados, suscripción, publicidad...). Hace falta para el marketing; hoy el documento dice "aún no está definido".
- [ ] **Unir la rama `marca/identidad` a main.** Tiene la marca, la búsqueda con sinónimos, el marco de celular y la portada nueva. Cloudflare publica desde main, así que al unirla se publica sola. Recomiendo revisarla en local (`node scripts/sitio.mjs` y `npx --yes serve dist/sitio -l 5174`) y unirla.
- [ ] **Datos que faltan en la portada** (se ven en tomate para que no se olviden): [DATO CON FUENTE] (cuántos clientes se van sin un producto, con estudio citado), [TIEMPO] (cuánto tarda mapear un local), [PRECIO] (mensual por local), [CONFIRMAR] (qué hace el supermercado, conexión al inventario, de quién son los datos) y [NÚMERO] (WhatsApp). Los botones "Escribir por WhatsApp" y "Agendar una visita" no llevan a ningún lado hasta tener el número.
- [ ] **Texto "Le avisamos a la tienda que lo busca".** Solo aparece si la persona aceptó compartir datos, porque sin eso no se envía nada. Si prefieres otro texto, se cambia en `renderSearch` (web/app.js).
- [ ] **Nombres de las tiendas demo** ("Supermercado La Floresta" y "Hipermercado Gran Plaza"). Son inventados; cámbialos si prefieres otros.
- [ ] **Llave de firma de Android:** la de Mamut Herd o una propia de Pincart. Recomiendo una propia: la llave con la que se publica en Google Play no se cambia fácil y el proyecto es en sociedad.
- [ ] **Acuerdo con el socio** por escrito (propiedad del código, de la marca y de los datos) antes de publicar.
- [ ] **Marca:** revisar "Pincart" en la SIC, Google Play, App Store y el dominio.
- [ ] **Modo nocturno y push:** hoy trabaja en una rama `nocturno/...` sin subir nada. Si quieres que suba a main solo, hay que cambiar el hook.

## Necesita a la persona
- [ ] **Compilar Android: permiso para descargar.** Revisé los Java del equipo:
  - **Temurin 17** (`D:\jdks\temurin-17`): no sirve, porque Capacitor 7 compila con Java 21.
  - **JBR 25** de Android Studio (`D:\androidstudio\jbr`): tiene el Java que hace falta, pero Gradle 8.11.1, el que trae Capacitor 7, no corre sobre Java 25. Velora compila en este PC con Gradle 9.7.1, lo que confirma que el JBR 25 sirve con Gradle 9, pero subir Pincart a Gradle 9 obliga a cambiar el plugin de Android de Capacitor, y eso es riesgoso.
  - **Lo que propongo:** descargar Temurin 21 portable (zip oficial de adoptium.net, unos 190 MB) en `D:\Herramientas\jdk-21`. El primer build descarga además Gradle 8.11.1 (unos 140 MB) y las librerías de Android (unos 500 MB) a `D:\dev-cache\gradle`. Necesito tu sí para las descargas.
- [ ] **Política de tratamiento de datos** revisada por un abogado (Ley 1581 de 2012) y un canal de contacto para los derechos de las personas. El borrador está en `/datos/` (`sitio/datos/index.html`) y en `docs/DATOS.md`. Google y Apple la piden para aprobar el inicio de sesión.
- [ ] **Node 24** si se quiere Capacitor 8 (hoy se usa Capacitor 7 porque el equipo tiene Node 22).
- [ ] **iPhone.** Compilar para iOS exige un Mac con Xcode y, para publicar, la cuenta de Apple Developer.
- [ ] Definir `CLAUDE_CONFIG_DIR=D:\claude-config` como variable de usuario de Windows, para que Claude Code no guarde su configuración en C:.
- [ ] Antes de firmar un release (solo en la sesión, nunca en archivos): `FM_KEYSTORE_PASS` y, si es distinta, `FM_KEY_PASS`.
- [ ] Revisar cada mañana la rama `nocturno/...` si el modo nocturno corrió, y unirla a main si está bien.

## Próximo
- [ ] Primer build Android (cuando esté el JDK 21): `pwsh -File scripts/build.ps1 -Modo debug` y anotar la ruta del APK.
- [ ] Servicio de eventos: un Worker de Cloudflare con D1 que recibe `POST { eventos }` (`ENVIAR_A` en `web/medicion.js`), aplica `0002_eventos.sql` y sirve el panel con las mismas vistas. Borra los eventos de más de 13 meses.
- [ ] Resumen semanal por correo al supermercado (las frases del panel; `PincartPanel.resumen`).
- [ ] Probar el lector de QR nativo en un teléfono cuando exista el build (Android primero).
- [ ] Hoja imprimible de letreros con su QR por tienda (`UB.letreros()`), para la prueba en un local.
- [ ] Accesibilidad, segunda vuelta: recorrer todo el flujo con TalkBack y VoiceOver reales cuando haya build nativo.
- [ ] Beacons Eddystone en `web/ubicacion.js` (plugin `@capacitor-community/bluetooth-le`, Android e iPhone): necesita el build nativo y beacons de prueba.

## Bloqueadas

## Hecho
- [x] Landing rediseñada como un recorrido por la tienda: portada 3D a sangre con la tarjeta de parada real, plano interactivo con las dos rutas, letrero con QR, banda para supermercados con el panel real y sección de privacidad (2026-12-17).
- [x] Panel de tienda de demostración (`/panel/`): resumen escrito, plano de calor de "No lo encontré", búsquedas sin resultado, horas, duración, exportar a PDF, CSV y JSON. Datos simulados con el esquema real (`db/migraciones/0002_eventos.sql`, `scripts/generar-panel.mjs`).
- [x] Medición anónima en la app (`web/medicion.js`): pregunta única al final del recorrido; "no" borra. Pantalla "Datos y privacidad" con interruptor. Página pública `/datos/` y `docs/DATOS.md`.
- [x] Lector de QR de letreros (`web/lector.js`): `@capacitor/barcode-scanner` en Android e iPhone, cámara en el navegador si trae `BarcodeDetector`, y explicación si no. Permiso de cámara en Android.
- [x] Cuentas solo con Google y Apple, con cerrar sesión y borrar la cuenta en dos pasos (`docs/CUENTAS.md`).
- [x] Ubicación por letreros QR (`web/ubicacion.js`, `?aqui=P3A`) y recálculo a mitad del recorrido.
- [x] Accesibilidad, primera vuelta: contraste AA, mapa y 3D leídos como el paso actual, barra de avance como `progressbar`.
- [x] `docs/IOS.md`: pasos en el Mac, permisos de `Info.plist` en español y reglas de la App Store que nos tocan (Apple obligatorio si hay Google; borrar la cuenta desde la app).
- [x] Prueba de usuario en horizontal (`HORIZONTAL=1`) y sin red (`prueba-sitio.mjs` exige el aviso).
- [x] Datos sin internet (`web/datos.js`, IndexedDB) con aviso discreto "Sin conexión · usando datos guardados del DD/MM".
- [x] Respuesta animada de cada botón: agregar, cantidad, contador, casillas, filas escalonadas, pines que caen y tarjeta de parada que entra del lado al que avanza.
- [x] Documentación al día: ARCHITECTURE, METODOS, REFERENCIAS y DISENO (proceso, movimiento y colores por tipo).
- [x] Base de datos SQLite / D1 con semilla y exportación verificada (`scripts/base-datos.mjs`).
- [x] `docs/MARKETING.md` para el agente de marketing.
- [x] Landing con la tienda en 3D, sitio listo para Cloudflare Pages o Vercel (`node scripts/sitio.mjs`), PWA que abre sin internet.
- [x] Guía en 3D "Usted está aquí -> Vaya aquí" con recorrido de cámara por el pasillo (2026-12-17).
- [x] Plano 2D con globos de "Usted está aquí" y "Vaya aquí", y góndolas del color de su pasillo.
- [x] Animaciones siempre activas, sin depender de "reducir movimiento" ni del ahorro de batería.
- [x] Pantalla de cuenta (opcional) lista para conectar a un servicio: `web/cuenta.js`.
- [x] Capacitor 7 inicializado y plataforma Android agregada (`android/`), botón Atrás del celular manejado (`web/nativo.js`).
- [x] Dos tiendas demo de estructura distinta, catálogo único y generador de planos.
- [x] Motor de ruta separado en `web/motor-ruta.js`.
- [x] Scripts validados en Windows (prevuelo, pruebas, prueba de usuario, renders).
- [x] Fuente y three.js dentro del proyecto (funciona sin internet).
- [x] Prototipo web publicado con modo tienda, recorrido por paradas y miniaturas.
- [x] Estructura del harness de Claude Code.
- [x] Nombre definido: **Pincart** (pin + carrito).
