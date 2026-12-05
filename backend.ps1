# Inicia el backend PHP de Mia's Store (API en http://localhost:8000)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location (Join-Path $root 'backend')
php -S 0.0.0.0:8000
