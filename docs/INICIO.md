# Cómo empezar (para la persona)

1. Copia esta carpeta a `D:\repos\pincart` (solo disco D).
2. Una sola vez:
   - Variable de usuario de Windows `CLAUDE_CONFIG_DIR = D:\claude-config` (cierra y vuelve a abrir la terminal).
   - En PowerShell 7 (`pwsh`), dentro de la carpeta: `git init -b main`, `git add -A`, `git commit -m "Inicio"`.
   - Abre `claude` una vez para iniciar sesión. Luego ábrelo una vez con `claude --dangerously-skip-permissions`, acepta el aviso y sal con `/exit`.
   - Para trabajar con el socio: repositorio **privado** en GitHub, y cada uno en su rama.
3. Trabajo normal: `claude` dentro de la carpeta. Usa `/prevuelo`, `/pruebas`, `/build` y `/cerrar`.
4. Antes de dormir:
   ```powershell
   $env:FM_KEYSTORE_PASS = '...'          # solo si quiere que firme el release esta noche
   pwsh -File scripts/modo-nocturno.ps1   # por defecto 8 horas; -Horas 6 para menos
   ```
   Qué hace:
   - Corre el prevuelo (herramientas, disco D, red con curl, git, keystore y pruebas) y una prueba corta de que Claude responde. Si algo falla, no arranca y se lo dice.
   - Crea la rama `nocturno/AAAAMMDD-HHMM` y abre **una sesión de Claude por tarea**, sin pedir permisos. Así no se llena el contexto y, si una tarea se traba, sigue con la siguiente.
   - Si se acaba el límite de uso, espera 30 minutos y sigue. Se detiene cuando no quedan tareas, cuando se cumplen las horas o si pasan 3 vueltas seguidas sin ningún commit.
   - Mantiene el computador despierto mientras corre (sin cambiar la configuración de energía). **Déjelo conectado** y la tapa abierta si es portátil.
5. Al despertar: lea `docs/BITACORA.md`, la sección "Bloqueadas" de `docs/PENDIENTES.md` y `logs/nocturno-*.log`. Si la rama está bien: `git switch main`, `git merge nocturno/...` y `git push`.

Protecciones activas también en bypass: el hook bloquea rutas de C:, carpetas de usuario, leer o copiar el keystore, force-push y `reset --hard`; en modo nocturno además bloquea **cualquier** push, volver a main, merge, rebase, borrar ramas y publicar. Nada sale de su computador hasta que usted lo revise.
