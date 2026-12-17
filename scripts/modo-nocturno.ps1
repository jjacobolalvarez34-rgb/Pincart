# Modo nocturno: prevuelo, rama propia y Claude Code sin interfaz (claude -p) en ciclo, una tarea por sesión.
# Uso: pwsh -File scripts/modo-nocturno.ps1 [-Reinicio 02:00] [-Horas 0] [-Tarea "texto"] [-Modelo opus]
#   -Reinicio  Hora (HH:mm) en que se reinician los tokens (por defecto 03:40). Desde la más cercana al inicio, cada 5 horas (03:40, 08:40, 13:40...).
#              Alarmas de tokens: al reinicio y 5 y 10 minutos después (03:40, 03:45, 03:50).
#   -Horas     0 = sin límite: sigue hasta que la persona lo detenga (Ctrl+C) o no quede trabajo.
# Cada 15 minutos (alarma): salud del PC, avance (commits y cambios sin guardar) y si la bitácora está al día.
# Si se acaban los tokens, revisa cada 15 minutos y sigue esperando sin rendirse.
# Si una tarea no avanza: primero una sesión de diagnóstico; si tampoco, el script la pasa a "Bloqueadas" y sigue.
param(
  [double]$Horas = 0,
  [string]$Reinicio = '03:40',   # hora en que Jacobo indicó que se reinician los tokens (2026-12-16)
  [string]$Tarea = '',
  [string]$Modelo = '',
  [int]$MinutosRevision = 15,
  [int]$MaxMinutosSesion = 120
)
. "$PSScriptRoot\comun.ps1"

Write-Host 'Revisando antes de dejar a Claude solo...' -ForegroundColor Cyan
& pwsh -NoProfile -File (Join-Path $PSScriptRoot 'prevuelo.ps1')
if ($LASTEXITCODE -ne 0) { Write-Host "`nNo arranco el modo nocturno: corrige las FALLAS de arriba." -ForegroundColor Red; exit 1 }

Push-Location $Raiz
$ajustes  = Join-Path $Raiz '.claude\nocturno.settings.json'
$logNoche = Join-Path $Logs "nocturno-$Stamp.log"
$logSalud = Join-Path $Logs "salud-$Stamp.log"
$estado   = Join-Path $Logs 'nocturno-estado.txt'   # se sobrescribe en cada alarma: lo primero que se mira en la mañana
$env:FM_NOCTURNO = '1'
$inicio = Get-Date
$fin = if ($Horas -gt 0) { $inicio.AddHours($Horas) } else { [datetime]::MaxValue }
$script:Alarmas = 0
$script:Vuelta  = 0

$claudeExe = (Get-Command claude -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1).Source
if (-not $claudeExe) { Falla 'No encuentro claude en el PATH.'; exit 1 }

# Evita que Windows se suspenda mientras este script corre (no cambia la configuración de energía).
Add-Type -Namespace FM -Name Energia -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'
[FM.Energia]::SetThreadExecutionState([uint32]'0x80000001') | Out-Null   # ES_CONTINUOUS | ES_SYSTEM_REQUIRED

function Anotar([string]$m) { "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  $m" | Add-Content -Path $logNoche -Encoding utf8 }

function Siguiente-Reinicio {
  if (-not $Reinicio) { return $null }
  try { $hm = [datetime]::ParseExact($Reinicio, 'HH:mm', $null) } catch { return $null }
  # Ancla: la vez de esa hora más cercana al inicio de la noche. Desde ahí, cada 5 horas.
  # (24 no es múltiplo de 5: contar desde "las 3:40 de hoy" corría las ventanas al día siguiente.)
  $t = $inicio.Date.Add($hm.TimeOfDay)
  if (($t - $inicio).TotalHours -gt 12) { $t = $t.AddDays(-1) } elseif (($inicio - $t).TotalHours -gt 12) { $t = $t.AddDays(1) }
  $ahora = Get-Date
  while ($t -gt $ahora) { $t = $t.AddHours(-5) }
  while ($t -le $ahora) { $t = $t.AddHours(5) }
  return $t
}

# Alarmas de tokens: justo al reinicio y 5 y 10 minutos después, por si acaso (pedido de Jacobo: 3:40, 3:45 y 3:50).
# Mira el reinicio anterior y el siguiente, para no saltarse las de 3:45 y 3:50 si ya pasaron las 3:40.
function Siguiente-Alarma-Tokens {
  $r = Siguiente-Reinicio; if (-not $r) { return $null }
  $ahora = Get-Date
  $c = foreach ($base in @($r.AddHours(-5), $r)) { foreach ($m in 0, 5, 10) { $base.AddMinutes($m) } }
  return ($c | Where-Object { $_ -gt $ahora } | Sort-Object | Select-Object -First 1)
}

# Alarma: salud del PC, avance y bitácora. Devuelve $false si el disco D está casi lleno (no se abren sesiones nuevas).
function Revisar-Salud([string]$motivo) {
  $script:Alarmas++
  $l = @("Alarma $script:Alarmas ($motivo) $(Get-Date -Format 'yyyy-MM-dd HH:mm')")
  $sano = $true
  try {
    $d = Get-PSDrive D; $gb = [math]::Round($d.Free / 1GB, 1)
    $l += "Disco D: $gb GB libres"
    if ($gb -lt 2) { $l += 'ALERTA: menos de 2 GB en D:. No abro sesiones nuevas hasta que haya espacio.'; $sano = $false }
  } catch { $l += 'Disco D: no se pudo leer' }
  try {
    $os = Get-CimInstance Win32_OperatingSystem
    $libre = [math]::Round(100 * $os.FreePhysicalMemory / $os.TotalVisibleMemorySize)
    $l += "RAM libre: $libre %"
    if ($libre -lt 10) { $l += 'AVISO: poca RAM libre.' }
  } catch {}
  try { $l += "CPU: $([math]::Round((Get-CimInstance Win32_Processor | Measure-Object LoadPercentage -Average).Average)) %" } catch {}
  try {
    $b = Get-CimInstance Win32_Battery -ErrorAction Stop | Select-Object -First 1
    if ($b) {
      $enRed = $b.BatteryStatus -eq 2
      $l += "Batería: $($b.EstimatedChargeRemaining) % ($(if ($enRed) { 'conectado' } else { 'SIN CARGADOR' }))"
      if (-not $enRed -and $b.EstimatedChargeRemaining -lt 25) { $l += 'ALERTA: batería baja y sin cargador.' }
    }
  } catch {}
  try {
    $tz = Get-CimInstance -Namespace root/wmi -ClassName MSAcpi_ThermalZoneTemperature -ErrorAction Stop | Select-Object -First 1
    if ($tz) { $c = [math]::Round($tz.CurrentTemperature / 10 - 273.15); $l += "Temperatura: $c °C"; if ($c -ge 90) { $l += 'ALERTA: temperatura alta.' } }
  } catch { }   # sin permisos de administrador Windows no la deja leer; no es grave
  $ultimo = git log -1 --format='%cr: %s' 2>$null
  $sucios = (git status --porcelain | Measure-Object).Count
  $bit = Get-Item (Join-Path $Raiz 'docs\BITACORA.md') -ErrorAction SilentlyContinue
  $l += "Último commit: $ultimo"
  $l += "Archivos sin commit: $sucios"
  if ($bit) { $l += "Bitácora actualizada: $($bit.LastWriteTime.ToString('HH:mm')) $(if ($bit.LastWriteTime -lt $inicio) { '(todavía nada esta noche)' } else { '' })" }
  $r = Siguiente-Reinicio; if ($r) { $l += "Próximo reinicio de tokens: $($r.ToString('HH:mm'))" }
  $l += "Vuelta: $script:Vuelta · Tareas en Próximo: $(Tareas-Proximo)"
  $l | Add-Content -Path $logSalud -Encoding utf8
  ($l + '') | Set-Content -Path $estado -Encoding utf8
  Write-Host ($l -join "`n") -ForegroundColor DarkGray
  return $sano
}

function Tareas-Proximo {
  $txt = Get-Content (Join-Path $Raiz 'docs\PENDIENTES.md') -Raw -Encoding utf8
  $sec = ($txt -split '(?m)^## ')[1..99] | Where-Object { $_ -match '^Próximo' } | Select-Object -First 1
  if (-not $sec) { return 0 }
  return ([regex]::Matches($sec, '(?m)^- \[ \]')).Count
}

# Corre una sesión de Claude sin bloquear las alarmas. Devuelve @{ codigo; limite }.
function Claude-Sesion([string]$prompt, [string]$nombre, [int]$maxMin = $MaxMinutosSesion) {
  $base = Join-Path $Logs "$nombre-$Stamp"
  $entrada = "$base.prompt.txt"
  $prompt | Set-Content -Path $entrada -Encoding utf8
  $a = "-p --settings `"$ajustes`" --dangerously-skip-permissions --output-format text"
  if ($Modelo) { $a += " --model $Modelo" }
  $p = Start-Process -FilePath $claudeExe -ArgumentList $a -WorkingDirectory $Raiz -NoNewWindow -PassThru `
       -RedirectStandardInput $entrada -RedirectStandardOutput "$base.log" -RedirectStandardError "$base.err.log"
  $null = $p.Handle   # sin esto, ExitCode puede quedar vacío al terminar
  $t0 = Get-Date
  while (-not $p.WaitForExit($MinutosRevision * 60000)) {
    Revisar-Salud "sesión $nombre en curso" | Out-Null
    if (((Get-Date) - $t0).TotalMinutes -ge $maxMin) {
      Aviso "La sesión $nombre lleva más de $maxMin minutos. La detengo."
      Anotar "Sesión $nombre detenida por tiempo ($maxMin min)."
      & taskkill.exe /PID $p.Id /T /F | Out-Null
      break
    }
  }
  $p.WaitForExit()
  $salida = (Get-Content "$base.log", "$base.err.log" -Raw -ErrorAction SilentlyContinue) -join "`n"
  Add-Content -Path $logNoche -Value "`n===== $nombre $(Get-Date -Format 'HH:mm')`n$salida" -Encoding utf8
  Write-Host $salida
  $cola = ($salida -split "`n" | Select-Object -Last 25) -join ' '
  $limite = $p.ExitCode -ne 0 -and $cola -match 'limit|rate|overloaded|429|529|quota|usage'
  return @{ codigo = $p.ExitCode; limite = $limite }
}

# Sin tokens: alarma cada $MinutosRevision min (o justo después del reinicio si llega antes) y prueba si Claude ya responde.
# No se rinde: sigue hasta que vuelvan los tokens o se cumpla -Horas.
function Esperar-Tokens {
  $n = 0
  while ((Get-Date) -lt $fin) {
    $n++
    $espera = $MinutosRevision * 60
    $r = Siguiente-Reinicio
    $a = Siguiente-Alarma-Tokens
    if ($a) { $hasta = [int][math]::Ceiling(($a - (Get-Date)).TotalSeconds); if ($hasta -gt 0 -and $hasta -lt $espera) { $espera = $hasta } }
    Aviso "Sin tokens (espera $n). Reviso de nuevo a las $((Get-Date).AddSeconds($espera).ToString('HH:mm'))$(if ($r) { "; reinicio a las $($r.ToString('HH:mm'))" })."
    if ($n -eq 10) { Anotar '10 alarmas seguidas sin tokens. Sigo esperando hasta que vuelvan.' }
    Start-Sleep -Seconds $espera
    Revisar-Salud 'esperando tokens' | Out-Null
    $prueba = Claude-Sesion 'Responde solo: LISTO' "nocturno-prueba-tokens" 5
    if ($prueba.codigo -eq 0) { Ok 'Los tokens volvieron. Sigo.'; Anotar "Tokens de vuelta tras $n alarmas."; return $true }
  }
  return $false
}

# Último recurso cuando una tarea no avanza: la pasa a "Bloqueadas" para que la noche siga con la siguiente.
function Bloquear-Primera([string]$motivo) {
  $ruta = Join-Path $Raiz 'docs\PENDIENTES.md'
  $lineas = [Collections.Generic.List[string]](Get-Content $ruta -Encoding utf8)
  $enProx = $false; $idx = -1
  for ($i = 0; $i -lt $lineas.Count; $i++) {
    if ($lineas[$i] -match '^## ') { $enProx = $lineas[$i] -match '^## Próximo' }
    elseif ($enProx -and $lineas[$i] -match '^- \[ \]') { $idx = $i; break }
  }
  $bloq = $lineas.FindIndex([Predicate[string]]{ param($x) $x -match '^## Bloqueadas' })
  if ($idx -lt 0 -or $bloq -lt 0) { return $false }
  $tarea = $lineas[$idx]; $lineas.RemoveAt($idx)
  if ($bloq -gt $idx) { $bloq-- }
  $lineas.Insert($bloq + 1, "$tarea (Bloqueada por el script nocturno: $motivo. Ver logs/nocturno-$Stamp.log)")
  $lineas | Set-Content $ruta -Encoding utf8
  git add docs/PENDIENTES.md; git commit -m "Nocturno: tarea bloqueada ($motivo)" | Out-Null
  Anotar "Tarea pasada a Bloqueadas: $tarea"
  return $true
}

try {
  # Prueba rápida: Claude responde (sesión iniciada, red y API). Si falla aquí, mejor saberlo antes de irse.
  $c = Claude-Sesion 'Responde solo: LISTO' 'nocturno-prueba' 5
  if ($c.codigo -ne 0 -and -not $c.limite) { throw 'Claude Code no respondió a la prueba. Abre "claude" una vez, inicia sesión y vuelve a intentar.' }
  if ($c.limite -and -not (Esperar-Tokens)) { throw 'Se cumplieron las horas esperando tokens.' }

  git add -A
  git commit -m "Punto de partida antes del modo nocturno" --allow-empty | Out-Null
  $rama = "nocturno/$(Get-Date -Format 'yyyyMMdd-HHmm')"
  git switch -c $rama | Out-Null
  Ok "Trabajando en la rama $rama (main queda intacta)."
  Anotar "Inicio en $rama. Horas: $(if ($Horas -gt 0) { $Horas } else { 'sin límite' }). Reinicio de tokens: $(if ($Reinicio) { $Reinicio } else { 'no indicado' })."
  Revisar-Salud 'inicio' | Out-Null

  $sinAvance = 0; $revisado = $false
  while ((Get-Date) -lt $fin) {
    if (-not (Revisar-Salud 'antes de la vuelta')) { Start-Sleep -Seconds ($MinutosRevision * 60); continue }
    $n = Tareas-Proximo
    if ($n -eq 0) {
      if ($revisado) { Ok 'No quedan tareas en "Próximo".'; break }
      $revisado = $true
      $revision = @"
Modo nocturno. No quedan tareas en "Próximo" de docs/PENDIENTES.md.
Revisa el proyecto (pruebas, bitácora, pendientes, código) y, si encuentras trabajo que valga la pena y no necesite a la persona, agrégalo a "Próximo" en orden de prioridad y haz commit. Si no hay nada que valga la pena, no cambies nada.
"@
      Claude-Sesion $revision 'nocturno-revision' | Out-Null
      continue
    }
    $revisado = $false
    $script:Vuelta++
    $antes = git rev-parse HEAD
    Titulo "Vuelta $script:Vuelta ($n tareas en Próximo) $(Get-Date -Format 'HH:mm')"

    if ($sinAvance -ge 3) {
      $prompt = @"
Modo nocturno, vuelta $script:Vuelta. Nadie va a responder preguntas.
Las últimas $sinAvance vueltas no dejaron ningún commit. Lee el final de los logs logs/nocturno-v*-$Stamp.log y averigua por qué la primera tarea de "Próximo" no avanza.
Resuélvelo si puedes. Si no se puede sin la persona, muévela a "Bloqueadas" con el motivo en una línea. En los dos casos anota en docs/BITACORA.md y haz commit.
"@
    } else {
      $prompt = @"
Modo nocturno, vuelta $script:Vuelta. Nadie va a responder preguntas.
Haz UNA sola tarea: la primera sin marcar de la sección "Próximo" de docs/PENDIENTES.md.
- Termínala, corre scripts/pruebas.ps1 (y el build si tocaste Android), anota en docs/BITACORA.md y haz commit.
- Si no la puedes terminar sola (falta algo de la persona, un Mac, una clave, o las pruebas fallan 3 veces), muévela a "Bloqueadas" con el motivo en una línea, haz commit y termina.
- Si tocas algo fuera de la carpeta del proyecto, anótalo en la bitácora con la ruta exacta. Nunca toques otros proyectos.
- Si descubres tareas nuevas, agrégalas a "Próximo" en el orden que corresponda.
- No hagas push, no cambies de rama y no toques main.
$Tarea
"@
    }
    $res = Claude-Sesion $prompt "nocturno-v$script:Vuelta"

    if ($res.limite) {
      if (-not (Esperar-Tokens)) { break }
      continue   # la vuelta se repite con tokens nuevos
    }
    if ($res.codigo -ne 0) { Aviso "Claude terminó con código $($res.codigo). Espero 2 minutos y sigo."; Start-Sleep -Seconds 120 }

    # Nada se pierde: si quedaron cambios sin commit, se cierran (primero Claude; si no, el script).
    if ((git status --porcelain | Measure-Object).Count -gt 0) {
      Claude-Sesion 'Modo nocturno. Quedaron cambios sin commit de la tarea anterior. Revísalos, corre scripts/pruebas.ps1, anota en docs/BITACORA.md y haz commit (si las pruebas fallan, igual haz commit y anota que quedó a medias).' "nocturno-v$script:Vuelta-cierre" 30 | Out-Null
      if ((git status --porcelain | Measure-Object).Count -gt 0) { git add -A; git commit -m "Nocturno: cambios a medias de la vuelta $script:Vuelta" | Out-Null; Anotar "Commit de respaldo en la vuelta $script:Vuelta." }
    }

    if ($antes -eq (git rev-parse HEAD)) { $sinAvance++ } else { $sinAvance = 0 }
    if ($sinAvance -ge 5) {
      if (Bloquear-Primera "$sinAvance vueltas sin avance") { $sinAvance = 0 } else { Falla 'No avanzo y no puedo bloquear la tarea. Me detengo.'; break }
    }
  }

  Titulo 'Cierre'
  Claude-Sesion '/cerrar' 'nocturno-cierre' 30 | Out-Null
  Revisar-Salud 'cierre' | Out-Null
  Ok "Noche terminada. Rama: $rama. Log: $logNoche · Salud: $logSalud"
  git log --oneline "main..$rama" 2>$null | Out-Host
}
catch { Falla $_.Exception.Message; Anotar "Error: $($_.Exception.Message)"; exit 1 }
finally {
  [FM.Energia]::SetThreadExecutionState([uint32]'0x80000000') | Out-Null   # vuelve a lo normal
  Pop-Location
}
