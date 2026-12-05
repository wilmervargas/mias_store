# Inicia el dashboard administrativo (Vite en http://localhost:5173)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location (Join-Path $root 'dashboard')
if (!(Test-Path 'node_modules')) {
  Write-Host 'Instalando dependencias para dashboard (npm install)...'
  npm install
}
npm run dev
