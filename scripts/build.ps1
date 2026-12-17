# Build Android con Capacitor: copia la web y compila con Gradle.
# Uso: pwsh -File scripts/build.ps1 [-Modo debug|release]
param([ValidateSet('debug','release')][string]$Modo = 'debug')
. "$PSScriptRoot\comun.ps1"
Push-Location $Raiz
try {
  & pwsh -NoProfile -File (Join-Path $PSScriptRoot 'pruebas.ps1') | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Las pruebas fallan. No se compila.' }

  if (-not (Test-Path 'capacitor.config.json') -or -not (Test-Path 'android\gradlew.bat')) {
    throw 'Capacitor y Android aún no están inicializados. Primera tarea de docs/PENDIENTES.md: npm init -y; npm i @capacitor/core @capacitor/android; npm i -D @capacitor/cli; npx cap init "Pincart" co.pincart.app --web-dir web; npx cap add android'
  }
  $sdk = Get-Content 'android\local.properties' -ErrorAction SilentlyContinue | Select-String 'sdk.dir'
  if ($sdk -and $sdk -match '[cC]\\?:') { throw "android\local.properties apunta el SDK a C:. Cámbialo a sdk.dir=D\:\\Android\\Sdk" }

  npx cap sync android
  if ($LASTEXITCODE -ne 0) { throw 'cap sync falló.' }

  Push-Location android
  $tarea = if ($Modo -eq 'release') { 'assembleRelease' } else { 'assembleDebug' }
  .\gradlew.bat $tarea --no-daemon --console=plain 2>&1 | Tee-Object -FilePath (Join-Path $Logs "build-$Modo-$Stamp.log")
  $codigo = $LASTEXITCODE
  Pop-Location
  if ($codigo -ne 0) { throw "Gradle falló. Log: logs\build-$Modo-$Stamp.log" }

  $apk = Get-ChildItem "android\app\build\outputs\apk\$Modo" -Filter '*.apk' | Sort-Object LastWriteTime -Descending | Select-Object -First 1
  Ok "APK $Modo`: $($apk.FullName) ($([math]::Round($apk.Length/1MB,1)) MB)"
  if ($Modo -eq 'release') { Write-Host 'Siguiente paso: pwsh -File scripts/firmar-apk.ps1' }
  exit 0
}
catch { Falla $_.Exception.Message; exit 1 }
finally { Pop-Location }
