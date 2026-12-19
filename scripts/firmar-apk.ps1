# Firma el APK de release con el keystore "mamutherd" (buscado en D:\repos).
# Claves SOLO por variables de entorno: FM_KEYSTORE_PASS (obligatoria), FM_KEY_PASS (si es distinta), FM_KEY_ALIAS (por defecto: mamutherd).
# Uso: pwsh -File scripts/firmar-apk.ps1 [-Apk ruta.apk]
param([string]$Apk = '')
. "$PSScriptRoot\comun.ps1"
try {
  $ks = Buscar-Keystore
  if (-not $ks) { throw 'No se encontró el keystore mamutherd en D:\repos. Define FM_KEYSTORE con su ruta en D:.' }
  # Sin variable y con alguien en la terminal: se pide oculta. Vive solo en este proceso; no se escribe en ningún lado.
  if (-not $env:FM_KEYSTORE_PASS -and [Environment]::UserInteractive -and -not $env:FM_NOCTURNO) {
    $env:FM_KEYSTORE_PASS = (Read-Host 'Clave del keystore (no se muestra)' -AsSecureString | ConvertFrom-SecureString -AsPlainText)
  }
  if (-not $env:FM_KEYSTORE_PASS) { throw 'Falta la variable FM_KEYSTORE_PASS. Defínela en la sesión (no en el repo) y vuelve a ejecutar.' }
  if (-not $env:FM_KEY_PASS) { $env:FM_KEY_PASS = $env:FM_KEYSTORE_PASS }
  $alias = if ($env:FM_KEY_ALIAS) { $env:FM_KEY_ALIAS } else { 'mamutherd' }

  $bt = Buscar-BuildTools
  if (-not $bt) { throw "No hay build-tools en $env:ANDROID_HOME. Instala build-tools con sdkmanager (en D:)." }
  $zipalign  = Join-Path $bt 'zipalign.exe'
  $apksigner = Join-Path $bt 'apksigner.bat'

  if (-not $Apk) {
    $Apk = (Get-ChildItem (Join-Path $Raiz 'android\app\build\outputs\apk\release') -Filter '*.apk' -ErrorAction SilentlyContinue |
            Sort-Object LastWriteTime -Descending | Select-Object -First 1).FullName
  }
  if (-not $Apk -or -not (Test-Path $Apk)) { throw 'No hay APK de release. Ejecuta primero: pwsh -File scripts/build.ps1 -Modo release' }

  $dist = Join-Path $Raiz 'dist'; New-Item -ItemType Directory -Force $dist | Out-Null
  $alineado = Join-Path $env:TEMP "alineado-$Stamp.apk"
  $salida   = Join-Path $dist "pincart-$Stamp.apk"

  & $zipalign -p -f 4 $Apk $alineado
  if ($LASTEXITCODE -ne 0) { throw 'zipalign falló.' }
  & $apksigner sign --ks $ks.FullName --ks-key-alias $alias --ks-pass env:FM_KEYSTORE_PASS --key-pass env:FM_KEY_PASS --out $salida $alineado
  if ($LASTEXITCODE -ne 0) { throw "apksigner falló. Revisa el alias ($alias) y las claves; puedes listar los alias con: keytool -list -keystore `"$($ks.FullName)`"" }
  Remove-Item $alineado -ErrorAction SilentlyContinue

  $ver = & $apksigner verify --print-certs $salida 2>&1
  if ($LASTEXITCODE -ne 0) { throw 'La verificación de la firma falló.' }
  $sha = ($ver | Select-String 'SHA-256 digest' | Select-Object -First 1).ToString().Split(':')[-1].Trim()
  Ok "APK firmado: $salida"
  Ok "Certificado SHA-256: $sha"
  exit 0
}
catch { Falla $_.Exception.Message; exit 1 }
