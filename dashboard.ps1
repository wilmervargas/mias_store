# Inicia el Dashboard administrativo de Mia's Store (Vite en http://localhost:5173)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location (Join-Path $root 'dashboard')
if (!(Test-Path 'node_modules')) {
  Write-Host 'Instalando dependencias para dashboard (npm install)...'
  npm install
}
# Puerto fijo: la tienda (frontend) usa 5174 para que el panel de servicios
# pueda distinguir ambos servicios.
npm run dev -- --port 5173 --strictPort
