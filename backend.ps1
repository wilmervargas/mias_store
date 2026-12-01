# Inicia el backend PHP de Mia's Store (http://localhost:8000)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location (Join-Path $root 'backend')
php -S localhost:8000
