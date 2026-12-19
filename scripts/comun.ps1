# Se importa al inicio de cada script con:  . "$PSScriptRoot\comun.ps1"
# Fija TEMP y cachés en D:, prepara logs y aborta si el proyecto no está en D:.
$ErrorActionPreference = 'Stop'
if ($PSVersionTable.PSVersion.Major -lt 7) { Write-Host 'FALLA  Usa PowerShell 7 (pwsh), no Windows PowerShell 5.' -ForegroundColor Red; exit 11 }
# Tildes y eñes bien en la consola y en los logs
try { [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false) } catch {}
$OutputEncoding = [Text.UTF8Encoding]::new($false)
$script:Raiz   = Split-Path -Parent $PSScriptRoot
$script:Fallas = 0
$script:Avisos = 0
$script:Stamp  = Get-Date -Format 'yyyyMMdd-HHmmss'

if ($Raiz -notmatch '^[dD]:\\') {
  Write-Host "FALLA  El proyecto está en $Raiz. Regla del proyecto: solo disco D (D:\repos\pincart)." -ForegroundColor Red
  exit 10
}

$script:Cache = 'D:\dev-cache'
foreach ($d in 'tmp','npm','npm-global','gradle','android-user','playwright') {
  New-Item -ItemType Directory -Force -Path (Join-Path $Cache $d) | Out-Null
}
$env:TEMP = "$Cache\tmp"; $env:TMP = $env:TEMP
$env:npm_config_cache  = "$Cache\npm"
$env:npm_config_prefix = "$Cache\npm-global"
$env:GRADLE_USER_HOME  = "$Cache\gradle"
$env:ANDROID_USER_HOME = "$Cache\android-user"
$env:PLAYWRIGHT_BROWSERS_PATH = "$Cache\playwright"
if (-not $env:ANDROID_HOME) { $env:ANDROID_HOME = 'D:\Android\Sdk' }
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
# Java 21 portable para Capacitor 7 (Temurin, en D:\Herramientas\jdk-21; el 17 y el JBR 25 no sirven con Gradle 8.11)
if (Test-Path 'D:\Herramientas\jdk-21\bin\java.exe') { $env:JAVA_HOME = 'D:\Herramientas\jdk-21'; $env:Path = "$env:JAVA_HOME\bin;$env:Path" }

$script:Logs = Join-Path $Raiz 'logs'
New-Item -ItemType Directory -Force -Path $Logs | Out-Null

function Ok($m)    { Write-Host "OK     $m" -ForegroundColor Green }
function Aviso($m) { Write-Host "AVISO  $m" -ForegroundColor Yellow; $script:Avisos++ }
function Falla($m) { Write-Host "FALLA  $m" -ForegroundColor Red;    $script:Fallas++ }
function Titulo($m){ Write-Host "`n== $m ==" -ForegroundColor Cyan }

# Busca el keystore "mamutherd" en D:\repos y D:\Repositorios (o usa FM_KEYSTORE si está definida).
function Buscar-Keystore {
  if ($env:FM_KEYSTORE -and (Test-Path $env:FM_KEYSTORE)) { return (Get-Item $env:FM_KEYSTORE) }
  $raices = @('D:\repos', 'D:\Repositorios') | Where-Object { Test-Path $_ }
  if (-not $raices) { return $null }
  $todos = Get-ChildItem -Path $raices -Recurse -Depth 6 -File -Include '*.jks','*.keystore' -ErrorAction SilentlyContinue |
           Where-Object { $_.FullName -notmatch '\\(node_modules|build|\.gradle)\\' }
  $mamut = $todos | Where-Object { $_.Name -match 'mamutherd' }
  if ($mamut) { return ($mamut | Sort-Object LastWriteTime -Descending | Select-Object -First 1) }
  # Sin comodín: en D:\Repositorios hay otros proyectos y nunca se firma con la llave de otro por accidente.
  return $null
}

# Herramientas de build-tools del SDK (zipalign, apksigner): la versión más nueva instalada.
function Buscar-BuildTools {
  $bt = Join-Path $env:ANDROID_HOME 'build-tools'
  if (-not (Test-Path $bt)) { return $null }
  return (Get-ChildItem $bt -Directory | Sort-Object { [version]($_.Name -replace '[^0-9.].*$','') } -Descending | Select-Object -First 1).FullName
}
