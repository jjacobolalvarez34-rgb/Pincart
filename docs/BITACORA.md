# Bitácora

Lo más reciente arriba. Cada entrada lleva fecha, qué se hizo, decisiones con su motivo y el resultado de las pruebas. Máximo 8 líneas.

## 2026-12-16 (noche): Herramientas, modo nocturno, sin internet y primera pasada de diseño
- **Fuera del proyecto:** PowerShell 7.7.1 portable en `D:\Herramientas\PowerShell-7` (hash verificado contra el oficial) y agregado al PATH del usuario. Playwright en `D:\dev-cache\playwright-runner` y Chromium en `D:\dev-cache\playwright`. Antesala solo se leyó (sin cambios).
- Scripts validados en Windows: prevuelo 0 fallas. `comun.ps1` busca el keystore también en `D:\Repositorios` (el proyecto no está en `D:\repos`) y ya no usa "el único keystore que encuentre" (podría ser de otro proyecto).
- Modo nocturno: alarmas cada 15 min (salud del PC, avance, bitácora), tokens a las 03:40/03:45/03:50 cada 5 h, nunca se rinde, diagnóstico y "Bloqueadas" si una tarea no avanza. **Contratiempo:** las ventanas de 5 h se corrían de día (24 no es múltiplo de 5); se ancla a la hora más cercana al inicio.
- Sin internet: fuente Instrument Sans y three.js 0.187 (recortado a lo que se usa, 563 KB) dentro de `web/`. Prueba nueva `tests/sin-internet.test.mjs`.
- 3D con lo aprendido de Antesala: libera memoria al cerrar, se adapta al girar, aguanta pérdida de WebGL, zoom con dos dedos, se oculta con ahorro de datos.
- Diseño (prueba de usuario en Android 360 y iPhone 390): todo lo táctil a 44 px, casilla de 28 px con área de 44, cantidad en verde claro, letra del tramo legible, logo P (quedaba la F de Free Market), resumen sin cuadrícula de cifras y con el ahorro destacado, mapa que no queda bajo los botones, letreros de pasillo en los dos extremos. Carga en Android lento: ~0,9 s, 9 toques para el flujo completo, 0 errores.
- **Contratiempo:** el hook bloquea C:, así que no se pudo usar la búsqueda de la guía de diseño (vive en C:) ni guardar memoria de Claude; las reglas de Jacobo quedaron en CLAUDE.md.

## 2026-12-16: Nombre
- La app pasa a llamarse **Pincart** (antes Free Market, que es la traducción literal de Mercado Libre). Se descartó "Pincard" porque ya existe Pincard SAS en Colombia. Carpeta `D:\repos\pincart`, identificador `co.pincart.app`, clave de almacenamiento `pincart-list`.

## 2026-12-16: Alcance nuevo y modo nocturno en ciclo
- Alcance: Android y iPhone con Capacitor, y funcionamiento sin internet (datos empaquetados, copia guardada por tienda y actualización en segundo plano). PENDIENTES reordenado: QR de letreros antes que beacons; beacons en formato Eddystone para que sirvan en iPhone.
- Decisión: el modo nocturno usa `claude -p`, una sesión por tarea, en vez de una sola sesión interactiva, porque esa se detenía al terminar su primera respuesta. Espera 30 min si se acaba el límite de uso y se detiene tras 3 vueltas sin commit.
- Hook: en modo nocturno bloquea push, volver a main, merge, rebase, borrar ramas y publicar.
- Para decidir con el socio: keystore de firma y Mac para iOS.

## 2026-12-14: Harness de Claude Code
- Se creó la estructura: CLAUDE.md, ARCHITECTURE.md, reglas por carpeta, hooks (solo disco D y contexto al iniciar), comandos /prevuelo, /pruebas, /build y /cerrar, y los scripts de prevuelo, modo nocturno, pruebas, build y firma.
- Decisión: app Android con **Capacitor**, porque reutiliza la web tal cual y tiene plugin de Bluetooth LE para los beacons. Se puede cambiar antes de inicializar Android.
- Decisión: el modo nocturno corre en una rama `nocturno/AAAAMMDD-HHMM` y nunca hace push, para que `main` quede intacta hasta revisar.
- Pruebas: 13 de 13 en verde (datos, sintaxis y motor de ruta). Los scripts .ps1 todavía no se han ejecutado en Windows: el primer `prevuelo` los valida.

## 2026-12-14: Prototipo web
- Modo tienda al estilo de Target y Walmart: pestañas Buscar, Mi lista y Mapa; dirección pasillo + tramo; miniaturas por producto; recorrido por paradas con "No lo encontré", horizontal, solo mapa y 3D.
- Publicado como artefacto en claude.ai con su QR.
