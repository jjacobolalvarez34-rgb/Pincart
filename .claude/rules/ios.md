---
paths:
  - "ios/**"
  - "docs/IOS.md"
  - "web/ubicacion.js"
  - "web/datos.js"
---
# Reglas de iPhone y sin internet

- iOS solo se compila en un Mac con Xcode. En Windows no ejecutes `npx cap add ios` ni `cap sync ios`: prepara el código y documenta en `docs/IOS.md`.
- Todo plugin nuevo debe servir en Android **y** en iOS. Si solo sirve en uno, anótalo en `docs/REFERENCIAS.md` con la alternativa para el otro.
- Beacons: formato Eddystone (iOS no muestra iBeacon por CoreBluetooth). Permisos de iOS en `Info.plist` con texto en español que diga para qué: cámara (QR de letreros), Bluetooth (ubicarlo en la tienda) y ubicación en uso.
- Sin internet: la app arranca y funciona con datos guardados. La red solo actualiza en segundo plano, con un tiempo máximo de espera, y una descarga dañada nunca reemplaza datos buenos.
