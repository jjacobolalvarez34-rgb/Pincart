# Pruebas: integridad de data.json, sintaxis de la web y motor de ruta (node:test, sin dependencias).
# Uso: pwsh -File scripts/pruebas.ps1
. "$PSScriptRoot\comun.ps1"
Push-Location $Raiz
$log = Join-Path $Logs "pruebas-$Stamp.log"
node --test --test-reporter=spec "tests/*.test.mjs" 2>&1 | Tee-Object -FilePath $log
$codigo = $LASTEXITCODE
Pop-Location
if ($codigo -eq 0) { Write-Host "`nOK     Todas las pruebas pasan. Log: $log" -ForegroundColor Green }
else { Write-Host "`nFALLA  Hay pruebas en rojo. Log: $log" -ForegroundColor Red }
exit $codigo
