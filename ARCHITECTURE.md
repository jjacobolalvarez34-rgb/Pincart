# Arquitectura y orden de carpetas

Ruta del proyecto: `D:\repos\pincart`. Abre solo la carpeta que necesites.

```
pincart/
├─ CLAUDE.md              Reglas y comandos. Se carga en cada sesión: mantenerlo corto.
├─ ARCHITECTURE.md        Este archivo. Se consulta, no se importa.
├─ .claude/
│  ├─ settings.json       Hooks, reglas de bloqueo y variables (cachés en D:)
│  ├─ nocturno.settings.json   Solo para el modo nocturno (bypass + bloqueos extra)
│  ├─ rules/              Reglas por carpeta (se cargan solas según el archivo)
│  │  ├─ web.md           web/**
│  │  ├─ datos.md         web/data.json
│  │  ├─ android.md       android/**
│  │  ├─ ios.md           ios/**, ubicación y datos sin internet
│  │  └─ scripts.md       scripts/**, tests/**
│  ├─ hooks/
│  │  ├─ solo-disco-d.mjs Bloquea rutas de C:, force-push y lectura de secretos
│  │  └─ inicio.mjs       Al abrir la sesión: rama, cambios y las 5 primeras tareas pendientes
│  └─ commands/           /prevuelo, /pruebas, /build, /cerrar
├─ web/                   LA APP (hoy). HTML + JS sin framework, sin build.
│  ├─ index.html          Pantallas y estilos (los tokens están al inicio del <style>)
│  ├─ app.js              Toda la lógica (ver docs/METODOS.md)
│  └─ data.json           Plano del local, 65 productos y 2 listas guardadas
├─ ios/                   Lo genera Capacitor en un Mac (`npx cap add ios`). No existe en Windows.
├─ android/               Lo genera Capacitor (`npx cap add android`). No se edita a mano, salvo la configuración de firma y los permisos.
├─ scripts/               PowerShell. Todos fuerzan cachés y temporales en D:
│  ├─ comun.ps1           Variables compartidas y protección del disco D (se importa)
│  ├─ prevuelo.ps1        Revisa herramientas, red (curl) y keystore
│  ├─ modo-nocturno.ps1   Prevuelo y Claude en ciclo: una sesión por tarea
│  ├─ pruebas.ps1         Pruebas de JSON, sintaxis y motor de ruta (node --test)
│  ├─ build.ps1           cap sync y Gradle (debug o release)
│  └─ firmar-apk.ps1      zipalign, apksigner y verificación con mamutherd
├─ tests/                 node:test, sin dependencias
│  ├─ datos.test.mjs      Integridad de data.json
│  ├─ sintaxis.test.mjs   app.js e index.html se pueden leer
│  └─ ruta.test.mjs       Dijkstra, vecino más cercano y 2-opt sobre el plano real
├─ docs/
│  ├─ METODOS.md          Diccionario de funciones de app.js
│  ├─ DISENO.md           Tokens, componentes y pantallas
│  ├─ REFERENCIAS.md      Target, Walmart, ubicación en interiores, licencias
│  ├─ BITACORA.md         Qué se hizo, cuándo y por qué (lo más reciente arriba)
│  └─ PENDIENTES.md       Lista priorizada. La primera tarea es la siguiente.
└─ logs/                  Salidas de prevuelo, pruebas y build (fuera de git)
```

## Flujo de la app

```
Entrada (QR) ─► App con 3 pestañas: Buscar · Mi lista · Mapa ─► Armar mi ruta ─► Recorrido por paradas ─► Cajas
```

- **Estado:** `list` (ids), `qty` (id → cantidad) y `done` (marcados). Se guarda en `localStorage` con la clave `pincart-list`.
- **Ruta:** `plan()` arma un grafo de corredores, proyecta cada producto sobre su corredor, calcula Dijkstra entre todas las paradas, ordena con vecino más cercano y mejora con 2-opt. `toSteps()` agrupa en paradas los productos consecutivos del mismo pasillo o sección.
- **Mapa:** un solo SVG con unidades del local (100 × 140; 1 unidad = 0,5 m). `MapView` mueve el `viewBox` con un resorte. Los marcadores mantienen su tamaño en pantalla con `--k`.
- **Ubicación:** hoy se simula. El punto azul queda en la última parada confirmada. En Android vendrá de los beacons Bluetooth (ver PENDIENTES).

## Dónde va cada cosa nueva

- **Pantalla o componente de la web:** `web/index.html` (estilos en el bloque de su sección) y `web/app.js` (en la sección comentada que corresponda).
- **Datos:** solo `web/data.json`. Si cambia la estructura, actualiza `tests/datos.test.mjs`.
- **Código nativo:** `android/`, mediante plugins de Capacitor, nunca editando la web dentro de `android/app/src/main/assets`.
- **Documentación:** `docs/`. No se crean archivos .md sueltos en la raíz.
