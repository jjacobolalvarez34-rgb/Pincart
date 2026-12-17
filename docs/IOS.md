# iPhone (iOS)

La app de iPhone es la misma web de `web/` dentro de Capacitor 7, igual que Android. **Solo se compila en un Mac con Xcode.** En Windows no se ejecuta `npx cap add ios` ni `cap sync ios`: aquí se deja todo listo y estos son los pasos para el día que haya un Mac.

## Lo que ya está listo

- `capacitor.config.json`: `appId` `co.pincart.app`, fondo blanco, sin espera en el arranque, barra de estado clara y `contentInset: never` (la web ya respeta las zonas seguras con `env(safe-area-inset-*)`).
- `package.json` ya trae `@capacitor/ios` 7, `app`, `status-bar` y `splash-screen` (todos sirven en Android y en iPhone).
- `web/nativo.js` maneja la barra de estado. El botón Atrás es solo de Android; en iPhone se vuelve con los botones de la app, que ya existen en cada pantalla.
- Sin internet: las tiendas van dentro de la app (`web/tiendas/*.json`) y `web/datos.js` guarda las actualizaciones en IndexedDB. Si iOS borra ese almacenamiento por falta de espacio, la app sigue abriendo con los datos que trae instalados.

## Pasos en el Mac (una sola vez)

1. Instalar Xcode (desde la App Store), abrirlo una vez para aceptar la licencia, y Node 22.
2. Clonar el repositorio y, dentro de la carpeta, `npm ci`.
3. `npx cap add ios` (crea la carpeta `ios/`, que sí se sube a git).
4. `npx cap sync ios` (copia `web/` y los plugins).
5. `npx cap open ios`, elegir el equipo de firma en *Signing & Capabilities* y probar en un iPhone conectado.
6. Versión mínima: iOS 14 (la que pide Capacitor 7).

Después de cada cambio en la web: `npx cap sync ios` y volver a compilar en Xcode.

## Permisos de `Info.plist`

Solo se agregan cuando la función exista en la app (Apple pregunta por permisos que no se usan). Textos en español, que dicen para qué:

| Clave | Para qué | Texto |
| --- | --- | --- |
| `NSCameraUsageDescription` | Leer el QR de los letreros de pasillo | Pincart usa la cámara para leer el código QR de los letreros de pasillo y mostrarle dónde está dentro de la tienda. |
| `NSBluetoothAlwaysUsageDescription` | Beacons Eddystone de la tienda | Pincart usa Bluetooth para reconocer las señales de la tienda y saber en qué pasillo está, sin usar internet. |
| `NSLocationWhenInUseUsageDescription` | Reconocer en qué tienda está | Pincart usa su ubicación solo mientras la app está abierta, para reconocer en qué tienda está. |

Beacons: formato **Eddystone**. iOS no deja leer iBeacon por CoreBluetooth, y Eddystone sirve igual en Android.

## Lector de QR en iPhone
- `@capacitor/barcode-scanner` ya está instalado; en el Mac, `npx cap sync ios` lo agrega. Usa `NSCameraUsageDescription` (texto de arriba).
- Si la persona niega la cámara, la app lo explica y el letrero sigue sirviendo con la cámara normal del teléfono (el QR es un enlace).

## Reglas de la App Store que nos tocan

- **Iniciar sesión con Apple** es obligatorio si la app ofrece Google u otra cuenta de terceros. La pantalla `#cuenta` ya tiene el botón de Apple.
- **Borrar la cuenta desde la app**: si se crean cuentas, tiene que haber una opción para eliminarla dentro de la app. Queda para cuando se active el servicio de cuentas.
- **Manifiesto de privacidad** (`PrivacyInfo.xcprivacy`): Capacitor 7 trae el suyo. Si se agregan analíticas o SDK de terceros, hay que declararlas.
- La app no puede ser "solo una web": la ruta en 3D, el uso sin internet y luego el QR y los beacons la justifican como app.

## Lo que necesita a la persona

- Un Mac (propio, prestado o alquilado en la nube).
- Cuenta de Apple Developer (99 USD al año) a nombre de quien vaya a publicar. Es una decisión de los socios.
