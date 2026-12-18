# Pincart: instrucciones para Claude Code

Guía de compras dentro de un supermercado: lista, mapa del local y la ruta más corta por los pasillos. Hoy es una web (`web/`). La meta es una app para **Android y iPhone** con Capacitor (la misma web dentro de una app nativa) que **funciona sin internet**: usa los datos de la tienda que trae instalados o los que guardó en la primera visita, y si hay red los actualiza en segundo plano. Nunca bloquees una pantalla esperando la red.

Proyecto en sociedad: la idea es del socio y Jacobo programa. Cada quien trabaja en su rama; a `main` solo llega lo revisado.

## Cómo trabajar con Jacobo (indicado por él, 2026-12-16)

- **En el chat, de tú** y en lenguaje normal. (La app sigue tratando de usted a sus usuarios.)
- **Autonomía:** decide y avanza sin pedir permiso para cada cosa. Lo que no puedas elegir tú (gustos, cuentas, dinero, socio) va a "Para decidir" en `docs/PENDIENTES.md`; él lo elige al día siguiente.
- **Anota todo:** cada cosa hecha, cada contratiempo y cada decisión con su motivo, en `docs/BITACORA.md`.
- **Disco D siempre.** La única prohibición extra: **no toques otros proyectos** (puedes leerlos como referencia, sin cambiarlos). Si tocas algo fuera de esta carpeta (programas, PATH, cachés), anótalo en la bitácora con la ruta exacta.
- **Piensa siempre en la prueba de usuario:** celular primero (360 px), rápido, intuitivo, una mano. Antes de dar por bueno un cambio visual corre `pwsh -File scripts/prueba-usuario.ps1 -Nombre <algo>` y mira las capturas en `logs/diseno/`.
- **Diseño profesional, que no parezca hecho por IA:** proceso de diseño antes de construir (ver `docs/DISENO.md`); nada de cuadrículas de cifras, degradados, emojis ni textos de relleno.
- **Optimizado sin perder recursos:** cargar poco y rápido, pero sin quitar lo que la persona necesita.
- **Tokens:** se reinician a las 03:40 (ventanas de 5 h). El modo nocturno revisa a las 03:40, 03:45 y 03:50, y cada 15 min revisa la salud del PC y el avance. Si se acaban, espera y sigue: no se rinde.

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

La identidad está en `docs/MARCA.md` (manda sobre lo demás): logo pin con carrito, albahaca `#0F6B45`, tinta `#15211B`, lima `#B8E34A` (poco), papel `#F6F4EC`, tomate solo para problemas; Bricolage Grotesque en títulos y Figtree en textos, locales en `web/brand/`. Listas con divisores, sin tarjetas de colores. Cada producto lleva una miniatura (foto o ícono sobre el color de su departamento) y una dirección fija, pasillo y tramo (por ejemplo `3|B`), que se ve igual en la búsqueda, la lista, el mapa y el recorrido. El proceso y las pantallas están en `docs/DISENO.md`; la landing sigue `docs/LANDING.md`.
