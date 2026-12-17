---
paths:
  - "android/**"
  - "capacitor.config.*"
---
# Reglas de Android (Capacitor)

- La web es la fuente. `android/app/src/main/assets/public` se genera con `npx cap sync android`; nunca se edita a mano.
- SDK, Gradle y cachés en D: (`GRADLE_USER_HOME=D:\dev-cache\gradle`; el SDK debe estar en `D:\Android\Sdk`). Si `local.properties` apunta a C:, cámbialo a D: y anótalo en la bitácora.
- La firma se configura con `scripts/firmar-apk.ps1` y el keystore `mamutherd` de `D:\repos`. No pongas claves en `build.gradle`, `gradle.properties` ni en el repo.
- Ubicación en la tienda: plugin `@capacitor-community/bluetooth-le` para leer beacons. Pide permisos (BLUETOOTH_SCAN, BLUETOOTH_CONNECT y ubicación en Android 12+) con texto en español que explique para qué.
- Para cerrar una tarea, tiene que pasar `pwsh -File scripts/build.ps1 -Modo debug`.
