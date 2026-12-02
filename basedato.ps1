# ==========================================
# CONFIGURACION - AJUSTA SOLO SI ES NECESARIO
# ==========================================
$DbName   = "mias_store"
$DbUser   = "root"
$DbPass   = ""
$DbHost   = "127.0.0.1"
$DbPort   = "3306"

$DestDir  = "C:\py\websystemdev\mias_store"

# Ruta de mysqldump (XAMPP por defecto; descomenta Laragon si usas Laragon)
$MysqlDump = "C:\xampp\mysql\bin\mysqldump.exe"
# $MysqlDump = "C:\laragon\bin\mysql\current\bin\mysqldump.exe"

# ==========================================
# PREPARACION DE CARPETA Y NOMBRE DE ARCHIVO
# ==========================================
if (-not (Test-Path -Path $DestDir)) {
    New-Item -ItemType Directory -Path $DestDir -Force | Out-Null
}

$Stamp     = Get-Date -Format "yyyyMMdd_HHmmss"
$OutFile   = Join-Path -Path $DestDir -ChildPath "${DbName}_${Stamp}.sql"
$OutLatest = Join-Path -Path $DestDir -ChildPath "${DbName}.sql"

if (-not (Test-Path -Path $MysqlDump)) {
    Write-Host "[ERROR] No se encontro mysqldump en: $MysqlDump" -ForegroundColor Red
    exit 1
}

Write-Host "Exportando base de datos '$DbName'..." -ForegroundColor Cyan

# Construir argumentos para mysqldump
$dumpArgs = @(
    "-h", $DbHost,
    "-P", $DbPort,
    "-u", $DbUser
)

if (-not [string]::IsNullOrEmpty($DbPass)) {
    $dumpArgs += "-p$DbPass"
}

$dumpArgs += @(
    "--default-character-set=utf8mb4",
    "--routines",
    "--triggers",
    "--events",
    "--single-transaction",
    $DbName
)

# Ejecutar mysqldump y guardar salida en UTF-8 sin BOM
& $MysqlDump @dumpArgs | Out-File -FilePath $OutFile -Encoding utf8

if ($LASTEXITCODE -eq 0 -and (Test-Path -Path $OutFile)) {
    Copy-Item -Path $OutFile -Destination $OutLatest -Force
    Write-Host "[OK] Respaldo generado exitosamente:" -ForegroundColor Green
    Write-Host "     - Con fecha: $OutFile"
    Write-Host "     - Fijo:      $OutLatest"
} else {
    Write-Host "[ERROR] Fallo al exportar '$DbName'. Verifica que MySQL este encendido y revisa usuario/clave." -ForegroundColor Red
    if (Test-Path -Path $OutFile) {
        Remove-Item -Path $OutFile -Force
    }
    exit 1
}