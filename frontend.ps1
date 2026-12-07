# Inicia la tienda publica (Vite en http://localhost:5174)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location (Join-Path $root 'frontend')
if (!(Test-Path 'node_modules')) {
  Write-Host 'Instalando dependencias para frontend (npm install)...'
  npm install
}
npm run dev
