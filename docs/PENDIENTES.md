# Pendientes

La primera tarea sin marcar de "Próximo" es la siguiente. Al terminar una: `[x]`, muévela a "Hecho" y anótala en la bitácora. Si no se puede terminar sin la persona, va a "Bloqueadas" con el motivo.

Meta: app para **Android y iPhone** (Capacitor, una sola base de código en `web/`) que funciona **sin internet** con lo que trae instalado o lo que guardó en la primera visita a cada tienda.

## Para decidir (Jacobo, en la mañana)
Cada punto trae lo que recomiendo y por qué. Mientras no se decida, sigo con la opción recomendada donde no sea irreversible.
- [ ] **Dónde publicar la web y la landing.** Recomiendo **Cloudflare Pages** (gratis, rápido en Colombia, y la base de datos D1 y las funciones quedan en el mismo lugar). Vercel también sirve: dejo los dos archivos de configuración listos.
- [ ] **Cuentas (login).** La pantalla ya está hecha y no obliga a nadie. Falta elegir el servicio: (a) **Supabase** (correo con código, Google y Apple listos, gratis al inicio), (b) Firebase Auth, (c) propio sobre Cloudflare D1 (más trabajo). Recomiendo Supabase. Ojo: si la app ofrece Google en iPhone, Apple exige también "Continuar con Apple".
- [ ] **Animación de inicio.** Queda en espera hasta que esté el logo (lo dijiste tú). El arranque nativo hoy es blanco y sin espera.
- [ ] **Nombres de las tiendas demo** ("Supermercado La Floresta" y "Hipermercado Gran Plaza"). Son inventados; cámbialos si prefieres otros.
- [ ] **Llave de firma de Android:** la de Mamut Herd o una propia de Pincart. Recomiendo una propia: la llave con la que se publica en Google Play no se cambia fácil y el proyecto es en sociedad.
- [ ] **Acuerdo con el socio** por escrito (propiedad del código, de la marca y de los datos) antes de publicar.
- [ ] **Marca:** revisar "Pincart" en la SIC, Google Play, App Store y el dominio.
- [ ] **Modo nocturno y push:** hoy trabaja en una rama `nocturno/...` sin subir nada. Si quieres que suba a main solo, hay que cambiar el hook.

## Necesita a la persona
- [ ] **JDK 21 para compilar Android.** El SDK está en `D:\Android\sdk` (plataformas 35 y 36), pero el único Java del equipo es el 1.8 y Capacitor 7 pide el 21. Propuesta: Temurin 21 portable (zip oficial de adoptium.net, ~190 MB) en `D:\Herramientas\jdk-21` y `JAVA_HOME` apuntando ahí. No lo descargué sin tu visto bueno.
- [ ] **Node 24** si se quiere Capacitor 8 (hoy se usa Capacitor 7 porque el equipo tiene Node 22).
- [ ] **iPhone.** Compilar para iOS exige un Mac con Xcode y, para publicar, la cuenta de Apple Developer.
- [ ] Definir `CLAUDE_CONFIG_DIR=D:\claude-config` como variable de usuario de Windows, para que Claude Code no guarde su configuración en C:.
- [ ] Antes de firmar un release (solo en la sesión, nunca en archivos): `FM_KEYSTORE_PASS` y, si es distinta, `FM_KEY_PASS`.
- [ ] Revisar cada mañana la rama `nocturno/...` si el modo nocturno corrió, y unirla a main si está bien.

## Próximo
- [ ] Landing con poco texto y la tienda en 3D interactiva (reutiliza `motor-ruta.js` y `tienda-3d.js`): elegir tienda, ver la ruta y los metros que ahorra.
- [ ] Publicación: `scripts/sitio.mjs` arma `dist/sitio` (landing en `/`, app en `/app/`), `_headers` y `wrangler.toml` para Cloudflare, `vercel.json` para Vercel, manifiesto PWA y service worker para que funcione sin internet.
- [ ] Base de datos: esquema SQLite / D1 (tiendas, pasillos, secciones, productos, ubicaciones, listas), semilla generada desde `datos/` y exportación al JSON de cada tienda.
- [ ] `docs/MARKETING.md` para el agente de marketing.
- [ ] Documentación: `docs/DISENO.md` (proceso y catálogo de colores por tipo), `ARCHITECTURE.md`, `docs/METODOS.md` (motor-ruta, tienda-3d, cuenta, nativo) y `docs/REFERENCIAS.md` (three empaquetado, Lucide, fuente local).
- [ ] Capa sin internet `web/datos.js`: copia guardada por tienda en IndexedDB, actualización en segundo plano solo si `version` es mayor y pasa la validación. Pruebas con `fetch` simulado.
- [ ] Indicador discreto: "Sin conexión · usando datos guardados del DD/MM". Nunca bloquea el uso.
- [ ] Primer build Android (cuando esté el JDK 21): `pwsh -File scripts/build.ps1 -Modo debug` y anotar la ruta del APK.
- [ ] Escanear el QR de los letreros de pasillo (evaluar `@capacitor/barcode-scanner`). Al escanear, "Usted está aquí" pasa a ese letrero.
- [ ] Accesibilidad: el recorrido se puede seguir solo con lector de pantalla (cada parada se lee como texto), foco visible, contraste AA.
- [ ] Capa `web/ubicacion.js` con tres fuentes: simulada, QR y beacons (Eddystone, que sirve en Android e iPhone).
- [ ] Prueba de usuario sin red (contexto offline) y en horizontal.
- [ ] `docs/IOS.md`: textos de permisos de `Info.plist` y pasos para el día que haya un Mac.

## Bloqueadas

## Hecho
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
