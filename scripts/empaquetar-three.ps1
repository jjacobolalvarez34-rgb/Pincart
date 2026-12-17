# Regenera web/vendor/three-pincart.min.js con solo las clases de scripts/three/entrada.mjs.
# Instala three y esbuild en D:\dev-cache\tmp\three (fuera del repo) y luego lo borra.
. "$PSScriptRoot/comun.ps1"
$Version = '0.187.0'
$tmp = 'D:\dev-cache\tmp\three'
New-Item -ItemType Directory -Force $tmp | Out-Null
Copy-Item "$PSScriptRoot/three/entrada.mjs" "$tmp/entrada.mjs" -Force
Push-Location $tmp
try {
  if (-not (Test-Path 'package.json')) { npm init -y | Out-Null }
  npm i --no-audit --no-fund "three@$Version" esbuild | Out-Null
  if ($LASTEXITCODE) { throw 'npm i falló' }
  npx esbuild entrada.mjs --bundle --minify --format=iife --global-name=THREE --target=es2020 "--outfile=$PSScriptRoot/../web/vendor/three-pincart.min.js"
  if ($LASTEXITCODE) { throw 'esbuild falló' }
  Copy-Item 'node_modules/three/LICENSE' "$PSScriptRoot/../web/vendor/three-LICENSE.txt" -Force
} finally { Pop-Location }
Remove-Item $tmp -Recurse -Force
Write-Host "three $Version empaquetado en web/vendor/three-pincart.min.js"
