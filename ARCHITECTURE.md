# Arquitectura y orden de carpetas

Ruta del proyecto: `D:\Repositorios\Pincart`. Abre solo la carpeta que necesites.

```
pincart/
├─ CLAUDE.md              Reglas y comandos. Se carga en cada sesión: mantenerlo corto.
├─ ARCHITECTURE.md        Este archivo. Se consulta, no se importa.
├─ .claude/
│  ├─ settings.json       Hooks, reglas de bloqueo y variables (cachés en D:)
│  ├─ nocturno.settings.json   Solo para el modo nocturno (bypass + bloqueos extra)
│  ├─ rules/              Reglas por carpeta (se cargan solas según el archivo)
│  │  ├─ web.md           web/**
│  │  ├─ datos.md         datos/**, web/tiendas/**
│  │  ├─ android.md       android/**
│  │  ├─ ios.md           ios/**, ubicación y datos sin internet
│  │  └─ scripts.md       scripts/**, tests/**
│  ├─ hooks/
│  │  ├─ solo-disco-d.mjs Bloquea rutas de C:, force-push y lectura de secretos
│  │  └─ inicio.mjs       Al abrir la sesión: rama, cambios y las 5 primeras tareas pendientes
│  └─ commands/           /prevuelo, /pruebas, /build, /cerrar
├─ web/                   LA APP. HTML + JS sin framework, sin build. Se publica en /app/ y va dentro del APK.
│  ├─ index.html          Pantallas y estilos (los tokens están al inicio del <style>)
│  ├─ app.js              Lógica de pantallas (ver docs/METODOS.md)
│  ├─ motor-ruta.js       Grafo, Dijkstra, vecino más cercano, 2-opt y paradas (sin DOM; lo usan app, landing y pruebas)
│  ├─ tienda-3d.js        Tienda en 3D y guía "Usted está aquí -> Vaya aquí" (three.js)
│  ├─ colores.js, iconos.js  Colores por tipo de producto e íconos Lucide (compartidos con la landing)
│  ├─ cuenta.js           Cuentas con Google o Apple: entrar, salir y borrar la cuenta (sin servidor todavía; docs/CUENTAS.md)
│  ├─ medicion.js         Eventos anónimos de uso para el panel de la tienda; solo salen si la persona acepta (docs/DATOS.md)
│  ├─ lector.js           Lector del QR de los letreros: plugin nativo, cámara del navegador o explicación
│  ├─ datos.js            Datos sin internet: copia en IndexedDB y red en segundo plano
│  ├─ ubicacion.js        Dónde está la persona: letreros QR (?aqui=P3A), entrada; beacons después
│  ├─ nativo.js           Puente con Capacitor: barra de estado y botón Atrás
│  ├─ sw.js, manifest.webmanifest, icono*  PWA: abre sin internet
│  ├─ tiendas/            GENERADO por scripts/generar-tiendas.mjs: index.json y una tienda por archivo
│  ├─ vendor/             three.js recortado (scripts/empaquetar-three.ps1)
│  └─ fonts/              Instrument Sans local
├─ datos/                 FUENTE de los datos: catalogo.json y tiendas/<id>.json (plano compacto)
├─ db/                    Base SQLite / D1: migraciones/ (0001 tiendas y catálogo, 0002 eventos y vistas de resumen) y semilla.sql (generada); *.sqlite locales fuera de git
├─ web/brand/            Marca: svg/, png/, fonts/ (Bricolage Grotesque y Figtree, OFL) y marca.css (tokens --pc-*)
├─ sitio/                 Landing (index.html), panel/ (panel de tienda demo: panel.js, panel.css, datos/ GENERADO por
│                         scripts/generar-panel.mjs) y datos/ (página pública de datos y privacidad). scripts/sitio.mjs lo junta con web/ en dist/sitio
├─ ios/                   Lo genera Capacitor en un Mac (`npx cap add ios`). No existe en Windows.
├─ android/               Generado por Capacitor 7 (`npx cap add android`). No se edita la web aquí; solo firma y permisos.
├─ capacitor.config.json  co.pincart.app, webDir = web
├─ wrangler.toml, vercel.json  Publicación del sitio (Cloudflare Pages o Vercel)
├─ scripts/               PowerShell. Todos fuerzan cachés y temporales en D:
│  ├─ comun.ps1           Variables compartidas y protección del disco D (se importa)
│  ├─ prevuelo.ps1        Revisa herramientas, red (curl) y keystore
│  ├─ modo-nocturno.ps1   Prevuelo y Claude en ciclo: una sesión por tarea
│  ├─ pruebas.ps1         Pruebas de JSON, sintaxis y motor de ruta (node --test)
│  ├─ build.ps1           cap sync y Gradle (debug o release)
│  ├─ firmar-apk.ps1      zipalign, apksigner y verificación
│  ├─ prueba-usuario.ps1/.mjs  Flujo completo en Android 360 y iPhone 390 (capturas en logs/diseno)
│  ├─ generar-tiendas.mjs datos/ -> web/tiendas/*.json y db/semilla.sql
│  ├─ base-datos.mjs      Semilla, base local y exportación al JSON de la app
│  ├─ sitio.mjs, prueba-sitio.mjs  Arma dist/sitio y prueba landing y modo sin internet
│  ├─ renders.mjs         Imágenes del 3D (logs/renders)
│  └─ empaquetar-three.ps1, three/entrada.mjs  Regenera el three.js recortado
├─ tests/                 node:test, sin dependencias
│  ├─ datos.test.mjs      Integridad de cada tienda y que web/tiendas esté al día
│  ├─ sintaxis.test.mjs   app.js e index.html se pueden leer; cada #id existe
│  ├─ ruta.test.mjs       Dijkstra, vecino más cercano y 2-opt sobre cada tienda
│  ├─ sin-internet.test.mjs  Nada se carga de internet; three trae las clases que se usan
│  └─ base-datos.test.mjs JSON -> base -> JSON idéntico
├─ docs/
│  ├─ METODOS.md          Diccionario de funciones de app.js
│  ├─ MARCA.md            Identidad de marca: logo, color, tipografía, componentes y voz (manda sobre DISENO.md)
│  ├─ LANDING.md, esqueleto.html  Guion y referencia visual de la landing para supermercados
│  ├─ DISENO.md           Proceso de diseño, pantallas y decisiones
│  ├─ REFERENCIAS.md      Target, Walmart, ubicación en interiores, licencias
│  ├─ MARKETING.md        Guía para el agente de marketing
│  ├─ BITACORA.md         Qué se hizo, cuándo y por qué (lo más reciente arriba)
│  └─ PENDIENTES.md       Lista priorizada. La primera tarea es la siguiente.
└─ logs/                  Salidas de prevuelo, pruebas y build (fuera de git)
```

## Flujo de la app

```
Bienvenida (tienda; QR del carrito a futuro) ─► [Cuenta opcional] ─► Buscar · Mi lista · Mapa ─► Armar mi ruta ─► Recorrido en 3D (o plano) ─► Cajas
```

- **Estado:** `list` (ids), `qty` (id → cantidad) y `done` (marcados). Se guarda en `localStorage` con la clave `pincart-list:<tienda>`; la tienda elegida en `pincart-tienda` y la vista (3D o plano) en `pincart-vista`.
- **Ruta:** `plan()` arma un grafo de corredores, proyecta cada producto sobre su corredor, calcula Dijkstra entre todas las paradas, ordena con vecino más cercano y mejora con 2-opt. `toSteps()` agrupa en paradas los productos consecutivos del mismo pasillo o sección.
- **Tiendas:** `tiendas/index.json` lista las tiendas; se elige con `?tienda=`, la última usada o la primera.
- **Guía 3D:** `PincartTienda3D` dibuja la tienda una vez y `G.ruta(R, s)` actualiza ruta, persona y destino; la cámara recorre el camino al cambiar de parada.
- **Mapa 2D:** un solo SVG con unidades del local (1 unidad = 0,5 m; el tamaño depende de la tienda). `MapView` mueve el `viewBox` con un resorte. Los marcadores mantienen su tamaño en pantalla con `--k`.
- **Ubicación:** hoy se simula. El punto azul queda en la última parada confirmada. En Android vendrá de los beacons Bluetooth (ver PENDIENTES).

## Dónde va cada cosa nueva

- **Pantalla o componente de la web:** `web/index.html` (estilos en el bloque de su sección) y `web/app.js` (en la sección comentada que corresponda).
- **Datos:** en `datos/` y luego `node scripts/generar-tiendas.mjs`. Si cambia la estructura, actualiza el generador, `scripts/base-datos.mjs`, el esquema y las pruebas.
- **Código nativo:** `android/`, mediante plugins de Capacitor, nunca editando la web dentro de `android/app/src/main/assets`.
- **Documentación:** `docs/`. No se crean archivos .md sueltos en la raíz.
