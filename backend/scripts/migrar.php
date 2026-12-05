<?php
declare(strict_types=1);

/**
 * Ejecuta el bootstrap/migraciones de la base de datos desde la linea de comandos.
 * Uso: C:\xampp\php\php.exe backend\scripts\migrar.php
 *
 * En produccion el bootstrap ya no corre en cada peticion HTTP: se ejecuta una
 * sola vez y deja el marcador backend/storage/db_bootstrap.lock.
 */
putenv('MIAS_DB_BOOTSTRAP=1');

require_once __DIR__ . '/../config/Database.php';

try {
    $db = Database::conectar();
    $db->query('SELECT 1');
    echo "Migraciones aplicadas correctamente.\n";
    exit(0);
} catch (Throwable $e) {
    fwrite(STDERR, 'Error al migrar: ' . $e->getMessage() . "\n");
    exit(1);
}
