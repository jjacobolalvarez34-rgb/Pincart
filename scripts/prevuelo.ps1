# Revisión antes del modo nocturno: herramientas, disco D, red (curl), git, keystore y pruebas.
# Uso: pwsh -File scripts/prevuelo.ps1      (sale con 1 si algo crítico falla)
. "$PSScriptRoot\comun.ps1"
$log = Join-Path $Logs "prevuelo-$Stamp.log"
Start-Transcript -Path $log -Force | Out-Null

Titulo 'Disco D'
$d = Get-PSDrive D -ErrorAction SilentlyContinue
if (-not $d) { Falla 'No existe el disco D.' }
else {
  $gb = [math]::Round($d.Free / 1GB, 1)
  if ($gb -lt 5) { Falla "Quedan $gb GB libres en D:. Se necesitan al menos 5 GB." } else { Ok "D: con $gb GB libres" }
  try { $p = Join-Path $env:TEMP "prueba-$Stamp.txt"; 'ok' | Set-Content $p; Remove-Item $p; Ok "Se puede escribir en $env:TEMP" }
  catch { Falla "No se puede escribir en $env:TEMP" }
}
if ($env:CLAUDE_CONFIG_DIR -and $env:CLAUDE_CONFIG_DIR -match '^[dD]:') { Ok "Configuración de Claude Code en $env:CLAUDE_CONFIG_DIR" }
else { Aviso 'CLAUDE_CONFIG_DIR no apunta a D:. Claude Code guardará su configuración en C:. Ver docs/PENDIENTES.md, "Necesita a la persona".' }

Titulo 'Herramientas'
$herr = @(
  @{ n='node';     v='--version'; min=18; crit=$true },
  @{ n='npm';      v='--version'; crit=$true },
  @{ n='git';      v='--version'; crit=$true },
  @{ n='claude';   v='--version'; crit=$true },
  @{ n='curl.exe'; v='--version'; crit=$true },
  @{ n='java';     v='-version';  crit=$false }
)
foreach ($h in $herr) {
  $c = Get-Command $h.n -ErrorAction SilentlyContinue
  if (-not $c) { if ($h.crit) { Falla "$($h.n) no está instalado o no está en el PATH." } else { Aviso "$($h.n) no está (hace falta JDK 17+ para compilar Android)." }; continue }
  $ver = (& $h.n $h.v 2>&1 | Select-Object -First 1) -join ''
  if ($h.n -eq 'node' -and $ver -match 'v(\d+)' -and [int]$Matches[1] -lt $h.min) { Falla "node ${ver}: se necesita 18 o superior." ; continue }
  if ($c.Source -match '^[cC]:' -and $c.Source -notmatch '^[cC]:\\Windows\\') { Aviso "$($h.n) está instalado en C: ($($c.Source)). Ejecutarlo está bien, pero lo ideal es instalarlo en D:." }
  else { Ok "$($h.n) $ver" }
}
if (Test-Path $env:ANDROID_HOME) { Ok "Android SDK en $env:ANDROID_HOME" } else { Aviso "No hay Android SDK en $env:ANDROID_HOME. La compilación del APK queda pendiente." }
$bt = Buscar-BuildTools
if ($bt) { Ok "build-tools: $bt" } else { Aviso 'Sin build-tools del SDK (zipalign y apksigner). No se podrá firmar.' }

Titulo 'Red (curl)'
$urls = [ordered]@{
  'npm'            = 'https://registry.npmjs.org/'
  'Google Maven'   = 'https://dl.google.com/dl/android/maven2/index.html'
  'Maven Central'  = 'https://repo.maven.apache.org/maven2/'
  'Gradle'         = 'https://services.gradle.org/distributions/'
  'GitHub'         = 'https://github.com/'
  'API de Claude'  = 'https://api.anthropic.com/'
}
foreach ($k in $urls.Keys) {
  $code = & curl.exe -sS -o NUL -m 15 -w '%{http_code}' $urls[$k] 2>$null
  if ($code -match '^[1-4]\d\d$') { Ok "$k responde ($code)" }
  elseif ($k -eq 'API de Claude') { Falla "$k no responde (código: $code). Sin esto Claude Code no puede trabajar." }
  else { Falla "$k no responde (código: $code). Las instalaciones o el build fallarán." }
}

Titulo 'Git'
Push-Location $Raiz
if (-not (Test-Path '.git')) { Falla 'La carpeta no es un repositorio git. Ejecuta: git init; git add -A; git commit -m "Inicio"' }
else {
  if (-not (git config user.name) -or -not (git config user.email)) { Falla 'git no tiene user.name o user.email: los commits nocturnos fallarían.' } else { Ok "git como $(git config user.name)" }
  $sucios = (git status --porcelain | Measure-Object).Count
  if ($sucios -gt 0) { Aviso "$sucios archivos sin commit. El modo nocturno hará un commit de punto de partida." } else { Ok 'Árbol limpio' }
}
Pop-Location

Titulo 'Firma (keystore mamutherd)'
$ks = Buscar-Keystore
if ($ks) { Ok "Keystore: $($ks.FullName)" } else { Aviso 'No se encontró el keystore mamutherd en D:\repos. El APK de release no se podrá firmar. Define FM_KEYSTORE si está en otra ruta de D:.' }
if ($ks -and -not $env:FM_KEYSTORE_PASS) { Aviso 'FM_KEYSTORE_PASS no está definida: esta noche no se firmará el release.' }

Titulo 'Pruebas'
& pwsh -NoProfile -File (Join-Path $PSScriptRoot 'pruebas.ps1') | Out-Null
if ($LASTEXITCODE -eq 0) { Ok 'Pruebas en verde' } else { Falla "Las pruebas fallan: ejecuta scripts/pruebas.ps1 para ver el detalle." }

Write-Host "`nResultado: $Fallas fallas, $Avisos avisos. Log: $log"
Stop-Transcript | Out-Null
if ($Fallas -gt 0) { exit 1 } else { exit 0 }
