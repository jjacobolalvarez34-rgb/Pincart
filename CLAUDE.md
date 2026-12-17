# Pincart: instrucciones para Claude Code

Guía de compras dentro de un supermercado: lista, mapa del local y la ruta más corta por los pasillos. Hoy es una web (`web/`). La meta es una app para **Android y iPhone** con Capacitor (la misma web dentro de una app nativa) que **funciona sin internet**: usa los datos de la tienda que trae instalados o los que guardó en la primera visita, y si hay red los actualiza en segundo plano. Nunca bloquees una pantalla esperando la red.

Proyecto en sociedad: la idea es del socio y Jacobo programa. Cada quien trabaja en su rama; a `main` solo llega lo revisado.

## Reglas que no se rompen

1. **Solo disco D.** Todo se lee, escribe, instala y compila en `D:\`. Nunca en `C:\`, ni en `%USERPROFILE%`, `%APPDATA%`, `%LOCALAPPDATA%`, `~` ni `/c/`. Las cachés ya apuntan a `D:\dev-cache` (ver `.claude/settings.json`). Si una herramienta insiste en usar C:, detente, anótalo en `docs/PENDIENTES.md` y sigue con otra tarea. Un hook bloquea las rutas de C:.
2. **Secretos fuera del repo.** El keystore `mamutherd` vive en `D:\repos` y sus claves solo en variables de entorno (`FM_KEYSTORE_PASS`, `FM_KEY_PASS`). Nunca las imprimas, copies, registres ni subas a git.
3. **Nada irreversible sin dejar rastro.** No hagas `git push --force`, no reescribas el historial y no borres carpetas fuera del proyecto. Antes de borrar algo dentro del proyecto, haz commit.
4. **Textos de la app en español de Colombia, tratando de usted.** Sin emojis.
5. **Datos inventados** (`web/data.json`). No hay backend.

## Cómo trabajar sin gastar tokens

- No explores todo el repo. Abre `ARCHITECTURE.md` solo cuando necesites ubicar algo, y `docs/METODOS.md` para encontrar una función por nombre antes de leer `web/app.js` (más de 500 líneas).
- Usa `grep` o búsqueda por nombre de función en vez de leer archivos completos.
- Las reglas por tema están en `.claude/rules/` y se cargan solas según la carpeta en la que trabajes.
- Al empezar: lee `docs/PENDIENTES.md` (lo primero de la lista es lo siguiente). Al terminar: ejecuta `/cerrar`.

## Comandos

| Para qué | Comando |
| --- | --- |
| Pruebas (datos, sintaxis, motor de ruta) | `pwsh -File scripts/pruebas.ps1` |
| Ver la web en local | `npx --yes serve web -l 5173` |
| Build Android (debug o release) | `pwsh -File scripts/build.ps1 -Modo debug` o `-Modo release` |
| Firmar el APK de release | `pwsh -File scripts/firmar-apk.ps1` |
| Revisión antes del modo nocturno | `pwsh -File scripts/prevuelo.ps1` |

Una tarea está terminada solo cuando `scripts/pruebas.ps1` pasa. Si tocaste Android, además tiene que pasar `scripts/build.ps1 -Modo debug`.

## Modo nocturno

Si existe la variable `FM_NOCTURNO=1`, nadie está mirando. `scripts/modo-nocturno.ps1` te abre una sesión nueva por cada tarea:
- **Haz una sola tarea por sesión** (la primera de "Próximo") y termina. El script abre la siguiente.
- **Lo que no puedas terminar** (falta un Mac, una clave o una decisión de la persona) va a "Bloqueadas" con el motivo; haz commit y termina.
- **No preguntes.** Toma la decisión más razonable, anótala en `docs/BITACORA.md` con el motivo y sigue.
- **Lo que sea irreversible o necesite a la persona** (pagos, cuentas, claves, borrar fuera del proyecto) no se hace: queda en `docs/PENDIENTES.md`, en la sección "Necesita a la persona".
- **Haz commit al cerrar cada tarea**, con un mensaje claro en español.
- **Si una prueba falla tres veces seguidas,** detente en esa tarea, anota el error en la bitácora y pasa a la siguiente.

## Diseño (resumen)

Blanco, verde `#0E6B43`, tinta `#17201B` y tipografía Instrument Sans. Listas con divisores, sin tarjetas de colores. Cada producto lleva una miniatura (foto o ícono sobre el color de su departamento) y una dirección fija, pasillo y tramo (por ejemplo `3|B`), que se ve igual en la búsqueda, la lista, el mapa y el recorrido. El detalle está en `docs/DISENO.md`.
