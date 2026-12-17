# Pendientes

La primera tarea sin marcar de "Próximo" es la siguiente. Al terminar una: `[x]`, muévela a "Hecho" y anótala en la bitácora. Si no se puede terminar sin la persona, va a "Bloqueadas" con el motivo.

Meta: app para **Android y iPhone** (Capacitor, una sola base de código en `web/`) que funciona **sin internet** con lo que trae instalado o lo que guardó en la primera visita a cada tienda.

## Próximo
- [ ] Validar los scripts en Windows: ejecutar `pwsh -File scripts/prevuelo.ps1` y `scripts/pruebas.ps1`, y corregir cualquier error de sintaxis o de ruta. Anotar en la bitácora.
- [ ] Separar el motor de ruta de `web/app.js` en `web/motor-ruta.js` (mismas funciones y nombres, sin tocar el DOM). Actualizar `tests/_cargar.mjs`, `index.html` y `docs/METODOS.md`.
- [ ] Datos versionados: agregar a `web/data.json` los campos `tienda` (`id`, `nombre`) y `version` (entero). Actualizar `tests/datos.test.mjs`.
- [ ] Capa sin internet `web/datos.js`: 1) usa la copia guardada de la tienda si existe; 2) si no, usa `data.json` empaquetado; 3) si hay red y existe `FM_URL_DATOS` (hoy `null`), descarga la versión nueva en segundo plano y la guarda solo si `version` es mayor y pasa la validación. Guardar en IndexedDB (clave por `tienda.id`). La lista y lo marcado siguen en `localStorage`. Pruebas en `tests/datos-offline.test.mjs` con un `fetch` simulado (sin red, red con versión vieja, red con datos dañados).
- [ ] Indicador discreto de estado: "Sin conexión · usando datos guardados del DD/MM". Nunca bloquea el uso.
- [ ] Preparar en casa: poder armar y guardar la lista sin estar en la tienda (sin QR). El QR del carrito solo activa el modo tienda de ese local.
- [ ] Inicializar Capacitor con todo en D: `npm init -y` · `npm i @capacitor/core @capacitor/android @capacitor/ios` · `npm i -D @capacitor/cli` · `npx cap init "Pincart" co.pincart.app --web-dir web` · `npx cap add android`. Verificar que `android/local.properties` apunte a `D:\Android\Sdk`. No ejecutar `cap add ios` (necesita Mac).
- [ ] Primer build: `pwsh -File scripts/build.ps1 -Modo debug` y anotar la ruta del APK. Comprobar en la bitácora que la web va dentro del APK (funciona sin red desde el primer arranque).
- [ ] Escanear el QR de los letreros de pasillo con la cámara (plugin que sirva en Android e iOS; evaluar `@capacitor/barcode-scanner` y anotar la decisión). Al escanear, el punto "Usted está aquí" pasa a ese letrero.
- [ ] Accesibilidad (la crítica al mapa de Walmart): el recorrido se puede seguir solo con lector de pantalla. Cada parada se lee como texto ("Parada 2 de 5. Pasillo 3, tramo B, a la izquierda: arroz, lentejas"). `aria-label` en la insignia de dirección, foco visible, contraste AA.
- [ ] Capa `web/ubicacion.js` con una sola interfaz y tres fuentes: simulada (última parada confirmada), QR del letrero y beacons. El recorrido solo habla con esa capa.
- [ ] Beacons en Android con `@capacitor-community/bluetooth-le`: pantalla de permisos en español (BLUETOOTH_SCAN, BLUETOOTH_CONNECT y ubicación en Android 12+). Usar el formato **Eddystone**: iPhone no deja ver iBeacon por Bluetooth normal (solo por CoreLocation), y Eddystone sí se ve en los dos. Anotar el motivo en `docs/REFERENCIAS.md`.
- [ ] Prueba visual automatizada (Playwright, navegadores en `D:\dev-cache\playwright`): flujo completo en celular vertical y horizontal, y el mismo flujo **sin red** (contexto offline). Capturas en `logs/`.
- [ ] Preparar iOS sin Mac: documentar en `docs/IOS.md` los textos de permisos de `Info.plist` (cámara, Bluetooth, ubicación en uso) y los pasos exactos para el día que haya un Mac.
- [ ] Release firmado de Android: `pwsh -File scripts/build.ps1 -Modo release` y `scripts/firmar-apk.ps1`, solo si `FM_KEYSTORE_PASS` está definida. Anotar el SHA-256 del certificado.

## Bloqueadas

## Necesita a la persona
- [ ] **Firma.** Decidir con el socio si la app se firma con el keystore de Mamut Herd o con uno propio del proyecto. La llave con la que se publica en Google Play no se puede cambiar fácilmente después.
- [ ] **iPhone.** Compilar para iOS exige un Mac con Xcode (prestado, en la nube o del socio) y, para publicar, la cuenta de Apple Developer.
- [ ] Definir `CLAUDE_CONFIG_DIR=D:\claude-config` como variable de usuario de Windows, para que Claude Code no guarde su configuración en C:.
- [ ] Definir antes del modo nocturno (solo en la sesión, nunca en archivos): `FM_KEYSTORE_PASS` y, si es distinta, `FM_KEY_PASS`. Si el alias no es `mamutherd`, definir `FM_KEY_ALIAS`.
- [ ] Instalar el JDK 17+ y el Android SDK en D: (`D:\Android\Sdk`) si `prevuelo` los marca como faltantes.
- [ ] Revisar cada mañana la rama `nocturno/...` y, si está bien, unirla a main y subirla.

## Hecho
- [x] Prototipo web publicado con modo tienda, recorrido por paradas y miniaturas.
- [x] Estructura del harness de Claude Code.
- [x] Nombre definido: **Pincart** (pin + carrito). Antes de publicar, confirmar en la SIC, Google Play, App Store y el dominio.
