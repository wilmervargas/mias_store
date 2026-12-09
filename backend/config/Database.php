<?php
declare(strict_types=1);

/**
 * Conexion a MySQL (WAMP) mediante PDO.
 * Base de datos: mias_store
 * Usuario por defecto de WAMP: root  |  Contrasena: (vacia)
 */
class Database
{
    private static string $host    = 'localhost';
    private static string $db      = 'mias_store';
    private static string $user    = 'root';
    private static string $pass    = '';
    private static string $charset = 'utf8mb4';
    private static ?PDO $conexion  = null;
    private static bool $bootstrapped = false;
    private static bool $collationVerificada = false;

    public static function conectar(): PDO
    {
        if (self::$conexion === null) {
            $opciones = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_general_ci",
            ];

            try {
                $dsn = "mysql:host=" . self::$host . ";dbname=" . self::$db . ";charset=" . self::$charset;
                self::$conexion = new PDO($dsn, self::$user, self::$pass, $opciones);
            } catch (PDOException $e) {
                // Si la BD no existe o falla, intentar bootstrap (crear BD/tablas/usuario).
                self::$conexion = self::intentarBootstrap($opciones, $e);
            }
        }

        if (!self::$bootstrapped) {
            self::$bootstrapped = true;
            self::bootstrapUnaVez();
        }

        // Garantiza utf8mb4 / utf8mb4_general_ci en BD, tablas y columnas.
        // Solo ejecuta ALTER TABLE si detecta diferencias (consulta liviana).
        if (!self::$collationVerificada) {
            self::$collationVerificada = true;
            try {
                require_once __DIR__ . '/../core/DbBootstrap.php';
                DbBootstrap::asegurarCollation(self::$conexion, self::$db);
            } catch (Throwable $e) {
                error_log('[Database] asegurarCollation: ' . $e->getMessage());
            }
        }

        return self::$conexion;
    }

    /**
     * Ruta del marcador que indica que el esquema ya fue verificado.
     * Vive fuera de la BD para no gastar consultas en cada peticion.
     */
    private static function marcadorBootstrap(): string
    {
        $dir = __DIR__ . '/../storage';
        if (!is_dir($dir)) {
            @mkdir($dir, 0775, true);
        }
        return $dir . '/db_bootstrap.lock';
    }

    /** True si aun no se ha ejecutado el bootstrap/migraciones en este equipo. */
    public static function bootstrapPendiente(): bool
    {
        if (getenv('MIAS_DB_BOOTSTRAP') === '1') {
            return true;
        }
        return !is_file(self::marcadorBootstrap());
    }

    /**
     * Ejecuta el bootstrap/migraciones una sola vez por instalacion.
     * Para forzarlo: definir MIAS_DB_BOOTSTRAP=1 o borrar backend/storage/db_bootstrap.lock.
     */
    private static function bootstrapUnaVez(): void
    {
        if (!self::bootstrapPendiente()) {
            return;
        }

        try {
            require_once __DIR__ . '/../core/DbBootstrap.php';
            DbBootstrap::verificarTablas(self::$conexion, self::$db);
            @file_put_contents(self::marcadorBootstrap(), date('c'));
        } catch (Throwable $e) {
            error_log('[Database] Bootstrap verificacion: ' . $e->getMessage());
        }
    }

    private static function intentarBootstrap(array $opciones, PDOException $original): PDO
    {
        try {
            require_once __DIR__ . '/../core/DbBootstrap.php';
            $dsnServer = "mysql:host=" . self::$host . ";charset=" . self::$charset;
            $serverPdo = new PDO($dsnServer, self::$user, self::$pass, $opciones);
            return DbBootstrap::asegurar($serverPdo, self::$db);
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'error'   => 'Fallo de conexion a la base de datos Mias_Store: ' . $original->getMessage(),
            ], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
            exit;
        }
    }
}
