---
paths:
  - "scripts/**"
  - "tests/**"
---
# Reglas de scripts y pruebas

- Los scripts son PowerShell (`pwsh`) e importan `scripts/comun.ps1`, que fija TEMP y las cachés en D: y aborta si el proyecto no está en D:.
- Usa `curl.exe` (no el alias `curl` de PowerShell 5).
- Las pruebas usan `node:test`, sin dependencias. Las salidas van a `logs/` (fuera de git).
- Un script que falla devuelve un código distinto de 0 y una línea clara de qué falló y cómo seguir.
