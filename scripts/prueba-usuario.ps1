# Prueba de usuario automatizada: levanta la web, recorre el flujo completo como una persona en dos celulares
# (Android de gama media 360 px con CPU 4x más lenta y 4G regular; iPhone 390 px) y la apaga.
# Mide: tiempo de carga, peso, toques, errores, recursos de internet, botones < 44 px y letra < 12 px.
# Capturas y reporte en logs/diseno/<Nombre>-*. Compare con una corrida anterior antes de dar un cambio de diseño por bueno.
# Uso: pwsh -File scripts/prueba-usuario.ps1 [-Nombre despues] [-Puerto 5173]
param([string]$Nombre = 'actual', [int]$Puerto = 5173)
. "$PSScriptRoot\comun.ps1"
$runner = 'D:\dev-cache\playwright-runner'
try {
  if (-not (Test-Path "$runner\node_modules\playwright")) {
    Write-Host 'Instalando Playwright en D:\dev-cache\playwright-runner (una sola vez)...'
    New-Item -ItemType Directory -Force $runner | Out-Null
    Push-Location $runner; npm init -y | Out-Null; npm i --no-audit --no-fund playwright | Out-Null; Pop-Location
  }
  & npx --prefix $runner playwright install chromium-headless-shell | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'No se pudo instalar el navegador de Playwright.' }

  $serve = Start-Process -FilePath 'cmd.exe' -ArgumentList "/c npx --yes serve web -l $Puerto" -WorkingDirectory $Raiz -WindowStyle Hidden -PassThru
  $listo = $false
  for ($i = 0; $i -lt 40 -and -not $listo; $i++) {
    Start-Sleep -Milliseconds 500
    try { $null = Invoke-WebRequest "http://localhost:$Puerto/" -UseBasicParsing -TimeoutSec 2; $listo = $true } catch {}
  }
  if (-not $listo) { throw "La web no arrancó en el puerto $Puerto." }

  node (Join-Path $PSScriptRoot 'prueba-usuario.mjs') $Nombre "http://localhost:$Puerto/"
  if ($LASTEXITCODE -ne 0) { throw 'La prueba de usuario falló. Revise la salida de arriba.' }
  Ok "Capturas y reporte en logs\diseno\$Nombre-*"
  exit 0
}
catch { Falla $_.Exception.Message; exit 1 }
finally { if ($serve) { & taskkill.exe /PID $serve.Id /T /F 2>$null | Out-Null } }
