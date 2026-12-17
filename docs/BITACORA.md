# Bitácora

Lo más reciente arriba. Cada entrada lleva fecha, qué se hizo, decisiones con su motivo y el resultado de las pruebas. Máximo 8 líneas.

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
