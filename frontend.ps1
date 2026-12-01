# Inicia la Tienda (Frontend) de Mia's Store (Vite en http://localhost:5174)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location (Join-Path $root 'frontend')
if (!(Test-Path 'node_modules')) {
  Write-Host 'Instalando dependencias para frontend (npm install)...'
  npm install
}
# Puerto fijo: el dashboard usa 5173. Con strictPort, Vite falla de forma
# visible si el puerto está ocupado en vez de saltar a otro puerto.
npm run dev -- --port 5174 --strictPort
