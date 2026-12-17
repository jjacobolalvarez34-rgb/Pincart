---
description: Compila el APK (debug por defecto) y lo firma si es release
argument-hint: "[debug|release]"
---
Ejecuta `pwsh -File scripts/build.ps1 -Modo $ARGUMENTS` (si no hay argumento, usa debug). Si es release, después ejecuta `pwsh -File scripts/firmar-apk.ps1`. Reporta la ruta del APK y su tamaño.
