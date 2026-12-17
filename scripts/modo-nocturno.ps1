# Modo nocturno: prevuelo, rama propia y Claude Code sin interfaz (claude -p) en ciclo, una tarea por sesión.
# Uso: pwsh -File scripts/modo-nocturno.ps1 [-Horas 8] [-Tarea "texto opcional"] [-Modelo opus]
# Se detiene cuando: no quedan tareas en "Próximo", se cumplen las horas, o hay 3 vueltas seguidas sin commit nuevo.
param(
  [double]$Horas = 8,
  [string]$Tarea = '',
  [string]$Modelo = ''
)
. "$PSScriptRoot\comun.ps1"

Write-Host 'Revisando antes de dejar a Claude solo...' -ForegroundColor Cyan
& pwsh -NoProfile -File (Join-Path $PSScriptRoot 'prevuelo.ps1')
if ($LASTEXITCODE -ne 0) { Write-Host "`nNo arranco el modo nocturno: corrige las FALLAS de arriba." -ForegroundColor Red; exit 1 }

Push-Location $Raiz
$ajustes = Join-Path $Raiz '.claude\nocturno.settings.json'
$logNoche = Join-Path $Logs "nocturno-$Stamp.log"
$env:FM_NOCTURNO = '1'

# Evita que Windows se suspenda mientras este script corre (no cambia la configuración de energía).
Add-Type -Namespace FM -Name Energia -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'
[FM.Energia]::SetThreadExecutionState([uint32]'0x80000001') | Out-Null   # ES_CONTINUOUS | ES_SYSTEM_REQUIRED

function Claude-Corre([string]$prompt, [string]$archivo) {
  $args_ = @('-p', $prompt, '--settings', $ajustes, '--dangerously-skip-permissions', '--output-format', 'text')
  if ($Modelo) { $args_ += @('--model', $Modelo) }
  & claude @args_ 2>&1 | Tee-Object -FilePath $archivo | Tee-Object -FilePath $logNoche -Append | Out-Host
  return $LASTEXITCODE
}
function Tareas-Proximo {
  $txt = Get-Content (Join-Path $Raiz 'docs\PENDIENTES.md') -Raw
  $sec = ($txt -split '(?m)^## ')[1..99] | Where-Object { $_ -match '^Próximo' } | Select-Object -First 1
  if (-not $sec) { return 0 }
  return ([regex]::Matches($sec, '(?m)^- \[ \]')).Count
}

try {
  # Prueba rápida: Claude responde (sesión iniciada, red y API). Si falla aquí, mejor saberlo antes de irse.
  $c = Claude-Corre 'Responde solo: LISTO' (Join-Path $Logs "nocturno-prueba-$Stamp.log")
  if ($c -ne 0) { throw 'Claude Code no respondió a la prueba. Abre "claude" una vez, inicia sesión y vuelve a intentar.' }

  git add -A
  git commit -m "Punto de partida antes del modo nocturno" --allow-empty | Out-Null
  $rama = "nocturno/$(Get-Date -Format 'yyyyMMdd-HHmm')"
  git switch -c $rama | Out-Null
  Ok "Trabajando en la rama $rama (main queda intacta)."

  $fin = (Get-Date).AddHours($Horas)
  $sinAvance = 0; $vuelta = 0
  while ((Get-Date) -lt $fin) {
    $n = Tareas-Proximo
    if ($n -eq 0) { Ok 'No quedan tareas en "Próximo".'; break }
    $vuelta++
    $antes = git rev-parse HEAD
    Titulo "Vuelta $vuelta ($n tareas en Próximo) $(Get-Date -Format 'HH:mm')"

    $prompt = @"
Modo nocturno, vuelta $vuelta. Nadie va a responder preguntas.
Haz UNA sola tarea: la primera sin marcar de la sección "Próximo" de docs/PENDIENTES.md.
- Termínala, corre scripts/pruebas.ps1 (y el build si tocaste Android), anota en docs/BITACORA.md y haz commit.
- Si no la puedes terminar sola (falta algo de la persona, un Mac, una clave, o las pruebas fallan 3 veces), muévela a "Bloqueadas" con el motivo en una línea, haz commit y termina.
- Si descubres tareas nuevas, agrégalas a "Próximo" en el orden que corresponda.
- No hagas push, no cambies de rama y no toques main.
$Tarea
"@
    $codigo = Claude-Corre $prompt (Join-Path $Logs "nocturno-v$vuelta-$Stamp.log")
    $despues = git rev-parse HEAD

    if ($codigo -ne 0) {
      $cola = (Get-Content (Join-Path $Logs "nocturno-v$vuelta-$Stamp.log") -Tail 20) -join ' '
      if ($cola -match 'limit|rate|overloaded|429|529|quota') {
        Aviso 'Límite de uso o servicio ocupado. Espero 30 minutos y sigo.'
        Start-Sleep -Seconds 1800; continue
      }
      Aviso "Claude terminó con código $codigo. Espero 2 minutos y sigo."
      Start-Sleep -Seconds 120
    }

    if ($antes -eq $despues) { $sinAvance++ } else { $sinAvance = 0 }
    if ($sinAvance -ge 3) { Falla 'Tres vueltas seguidas sin ningún commit. Me detengo para no gastar uso de más.'; break }
  }

  Titulo 'Cierre'
  Claude-Corre '/cerrar' (Join-Path $Logs "nocturno-cierre-$Stamp.log") | Out-Null
  Ok "Noche terminada. Rama: $rama. Log completo: $logNoche"
  git log --oneline "main..$rama" 2>$null | Out-Host
}
catch { Falla $_.Exception.Message; exit 1 }
finally {
  [FM.Energia]::SetThreadExecutionState([uint32]'0x80000000') | Out-Null   # vuelve a lo normal
  Pop-Location
}
