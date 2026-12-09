<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/MigracionDeudasCobros.php';

/**
 * Verifica y repara la base de datos/tablas al entrar al sistema.
 * - Crea la BD si no existe.
 * - Crea tablas faltantes usando database/schema_completo.sql.
 * - Garantiza un superusuario por defecto.
 */
class DbBootstrap
{
    private const DEFAULT_EMAIL = 'wilmere.vargas@gmail.com';
    private const DEFAULT_PASSWORD = 'Kg*19022021*';
    private const DEFAULT_NAME = 'Wilmere Vargas';

    /** Campo plano de ubicaciones => prefijo del tipo de ubicacion. */
    private const NIVELES_UBICACION = [
        'general'  => 'GEN',
        'area'     => 'ARE',
        'zona'     => 'ZON',
        'sector'   => 'SEC',
        'pasillo'  => 'PAS',
        'estante'  => 'EST',
        'nivel'    => 'NIV',
        'posicion' => 'POS',
        'caja'     => 'CAJ',
        'vitrina'  => 'VIT',
    ];

    /** Ejecuta bootstrap completo (BD + tablas + usuario). */
    public static function asegurar(PDO $serverPdo, string $dbName): PDO
    {
        $serverPdo->exec(
            "CREATE DATABASE IF NOT EXISTS `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci"
        );
        $serverPdo->exec("USE `{$dbName}`");

        self::aplicarSchema($serverPdo);
        self::asegurarUbicaciones($serverPdo);
        MigracionDeudasCobros::ejecutar($serverPdo);
        self::asegurarUsuarioDefault($serverPdo);
        self::asegurarPermisosEmpresa($serverPdo);
        self::asegurarPermisosCombos($serverPdo);
        self::asegurarComprasProveedores($serverPdo);
        self::asegurarProductoDetalles($serverPdo);
        self::marcarListo($dbName);

        return $serverPdo;
    }

    /** Verifica tablas faltantes en una BD ya conectada; repara si hace falta. */
    public static function verificarTablas(PDO $db, string $dbName): void
    {
        // Migraciones ligeras e idempotentes que deben correr aunque el flag esté vigente.
        self::asegurarUbicaciones($db);
        self::asegurarComprasProveedores($db);
        self::asegurarProductoDetalles($db);
        MigracionDeudasCobros::ejecutar($db);

        if (self::estaListo($dbName)) return;

        $schemaPath = self::schemaPath();
        if (!is_file($schemaPath)) {
            self::marcarListo($dbName);
            return;
        }

        $tablasRequeridas = self::tablasDelSchema($schemaPath);
        if (!$tablasRequeridas) {
            self::marcarListo($dbName);
            return;
        }

        $existentes = $db->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
        $existentes = array_fill_keys(array_map('strtolower', $existentes), true);
        $faltan = [];
        foreach ($tablasRequeridas as $t) {
            if (!isset($existentes[strtolower($t)])) $faltan[] = $t;
        }

        if ($faltan) {
            self::aplicarSchema($db);
        }
        self::asegurarUsuarioDefault($db);
        self::asegurarPermisosEmpresa($db);
        self::asegurarPermisosCombos($db);
        self::asegurarComprasProveedores($db);
        self::asegurarProductoDetalles($db);
        self::marcarListo($dbName);
    }

    private static bool $ubicacionesVerificadas = false;

    /**
     * Normaliza la BD y sus columnas a utf8mb4 / utf8mb4_general_ci.
     * - Evita tablas con utf8 (3 bytes) que no admiten emojis.
     * - Corrige bases creadas con utf8mb4_unicode_ci u otros cotejamientos.
     * La comprobacion es una consulta ligera; solo altera si hay diferencias.
     */
    public static function asegurarCollation(PDO $db, string $dbName): void
    {
        try {
            $db->exec("ALTER DATABASE `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci");

            $stmt = $db->prepare(
                "SELECT COUNT(*) FROM information_schema.COLUMNS
                 WHERE TABLE_SCHEMA = ? AND COLLATION_NAME IS NOT NULL
                   AND COLLATION_NAME <> 'utf8mb4_general_ci'"
            );
            $stmt->execute([$dbName]);
            $columnasMal = (int) $stmt->fetchColumn();

            $stmt = $db->prepare(
                "SELECT COUNT(*) FROM information_schema.TABLES
                 WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'
                   AND TABLE_COLLATION <> 'utf8mb4_general_ci'"
            );
            $stmt->execute([$dbName]);
            $tablasMal = (int) $stmt->fetchColumn();

            if ($columnasMal === 0 && $tablasMal === 0) {
                return;
            }

            $tablas = $db->query(
                "SELECT TABLE_NAME FROM information_schema.TABLES
                 WHERE TABLE_SCHEMA = " . $db->quote($dbName) . " AND TABLE_TYPE = 'BASE TABLE'"
            )->fetchAll(PDO::FETCH_COLUMN);

            $db->exec('SET FOREIGN_KEY_CHECKS = 0');
            try {
                foreach ($tablas as $tabla) {
                    $stmt = $db->prepare(
                        "SELECT TABLE_COLLATION FROM information_schema.TABLES
                         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?"
                    );
                    $stmt->execute([$dbName, $tabla]);
                    $collationTabla = (string) $stmt->fetchColumn();

                    $stmt = $db->prepare(
                        "SELECT COUNT(*) FROM information_schema.COLUMNS
                         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLLATION_NAME IS NOT NULL
                           AND COLLATION_NAME <> 'utf8mb4_general_ci'"
                    );
                    $stmt->execute([$dbName, $tabla]);
                    $columnasMal = (int) $stmt->fetchColumn();

                    if ($collationTabla === 'utf8mb4_general_ci' && $columnasMal === 0) {
                        continue;
                    }
                    $seguro = str_replace('`', '``', (string) $tabla);
                    $db->exec("ALTER TABLE `{$seguro}` CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci");
                }
            } finally {
                $db->exec('SET FOREIGN_KEY_CHECKS = 1');
            }
        } catch (Throwable $e) {
            try {
                $db->exec('SET FOREIGN_KEY_CHECKS = 1');
            } catch (Throwable $ignorado) {
                // sin accion
            }
            error_log('[DbBootstrap] asegurarCollation: ' . $e->getMessage());
        }
    }

    /**
     * Migracion ligera e idempotente del modulo de ubicaciones.
     * Convierte el antiguo arbol (padre_id) en campos planos por nivel. La
     * ubicacion General de cada almacen se normaliza si existe, pero no se
     * crea automaticamente: eso lo decide el usuario.
     */
    private static function asegurarUbicaciones(PDO $db): void
    {
        if (self::$ubicacionesVerificadas) return;
        self::$ubicacionesVerificadas = true;

        try {
            if (!$db->query("SHOW TABLES LIKE 'ubicaciones'")->fetchColumn()) return;
            if (!$db->query("SHOW TABLES LIKE 'tipos_ubicacion'")->fetchColumn()) return;

            $cambio = self::asegurarColumnasUbicacion($db);
            $cambio = self::asegurarTiposUbicacion($db) || $cambio;

            if (self::existeColumna($db, 'ubicaciones', 'padre_id')) {
                self::migrarArbolAFlat($db);
                $cambio = true;
            }

            if ($cambio) {
                self::recalcularDerivados($db);
            }

            self::asegurarGenerales($db);
            self::asegurarIndiceRuta($db);
            self::quitarPadreId($db);
        } catch (Throwable $e) {
            error_log('[DbBootstrap] asegurarUbicaciones: ' . $e->getMessage());
        }
    }

    /** Agrega las columnas planas y las de apoyo si faltan. */
    private static function asegurarColumnasUbicacion(PDO $db): bool
    {
        $definicion = [];
        foreach ($db->query("SHOW COLUMNS FROM `ubicaciones`") as $col) {
            $definicion[strtolower((string) $col['Field'])] = (string) $col['Type'];
        }

        $cambio = false;

        if (!isset($definicion['ruta_nombre'])) {
            $db->exec("ALTER TABLE `ubicaciones` ADD COLUMN `ruta_nombre` varchar(600) DEFAULT NULL AFTER `ruta`");
            $cambio = true;
        }
        if (!isset($definicion['es_default'])) {
            $db->exec("ALTER TABLE `ubicaciones` ADD COLUMN `es_default` tinyint(1) NOT NULL DEFAULT 0 AFTER `profundidad`");
            $cambio = true;
        }

        foreach (array_keys(self::NIVELES_UBICACION) as $campo) {
            if (!isset($definicion[$campo])) {
                $db->exec(
                    "ALTER TABLE `ubicaciones` ADD COLUMN `{$campo}` varchar(60) NOT NULL DEFAULT '' AFTER `almacen_id`"
                );
                $cambio = true;
            }
        }

        // La ruta puede combinar hasta 9 niveles de 60 caracteres.
        foreach (['ruta', 'ruta_nombre'] as $columna) {
            $tipo = $definicion[$columna] ?? '';
            if (preg_match('/^varchar\((\d+)\)/i', $tipo, $m) && (int) $m[1] < 600) {
                $nulo = $columna === 'ruta_nombre' ? 'DEFAULT NULL' : 'NOT NULL';
                $db->exec("ALTER TABLE `ubicaciones` MODIFY COLUMN `{$columna}` varchar(600) {$nulo}");
                $cambio = true;
            }
        }

        return $cambio;
    }

    /** Asegura la tabla de tipos y la semilla de los 10 niveles. */
    private static function asegurarTiposUbicacion(PDO $db): bool
    {
        $colsTipo = $db->query("SHOW COLUMNS FROM `tipos_ubicacion`")->fetchAll(PDO::FETCH_COLUMN);
        $colsTipo = array_fill_keys(array_map('strtolower', $colsTipo), true);
        $cambio = false;

        if (!isset($colsTipo['orden'])) {
            $db->exec("ALTER TABLE `tipos_ubicacion` ADD COLUMN `orden` int(11) NOT NULL DEFAULT 0 AFTER `idestatus`");
            $cambio = true;
        }
        if (!isset($colsTipo['prefijo'])) {
            $db->exec("ALTER TABLE `tipos_ubicacion` ADD COLUMN `prefijo` varchar(5) DEFAULT NULL AFTER `orden`");
            $cambio = true;
        }
        if (!isset($colsTipo['descripcion'])) {
            $db->exec("ALTER TABLE `tipos_ubicacion` ADD COLUMN `descripcion` varchar(120) DEFAULT NULL AFTER `prefijo`");
            $cambio = true;
        }

        $prefijosRequeridos = ['GEN', 'ARE', 'ZON', 'SEC', 'PAS', 'EST', 'NIV', 'POS', 'CAJ', 'VIT'];
        $marcas = implode(',', array_fill(0, count($prefijosRequeridos), '?'));
        $stmtTipos = $db->prepare("SELECT COUNT(DISTINCT prefijo) FROM `tipos_ubicacion` WHERE prefijo IN ({$marcas})");
        $stmtTipos->execute($prefijosRequeridos);
        $tiposCompletos = (int) $stmtTipos->fetchColumn() >= count($prefijosRequeridos);

        if (!$tiposCompletos) {
            $db->exec(
                "INSERT INTO `tipos_ubicacion` (`nombre`, `idestatus`, `orden`, `prefijo`, `descripcion`) VALUES
                    ('General', 1, 0, 'GEN', 'Cajon por defecto del almacen'),
                    ('Area', 1, 1, 'ARE', 'Area o departamento'),
                    ('Zona', 1, 2, 'ZON', 'Zona dentro del area'),
                    ('Sector', 1, 3, 'SEC', 'Subdivision de la zona'),
                    ('Pasillo', 1, 4, 'PAS', 'Pasillo de circulacion'),
                    ('Estante', 1, 5, 'EST', 'Estanteria o mueble'),
                    ('Nivel', 1, 6, 'NIV', 'Nivel o repisa'),
                    ('Posicion', 1, 7, 'POS', 'Posicion exacta'),
                    ('Caja', 1, 8, 'CAJ', 'Caja o contenedor'),
                    ('Vitrina', 1, 9, 'VIT', 'Vitrina o exhibicion')
                 ON DUPLICATE KEY UPDATE
                    `idestatus` = VALUES(`idestatus`),
                    `orden` = VALUES(`orden`),
                    `prefijo` = VALUES(`prefijo`),
                    `descripcion` = VALUES(`descripcion`)"
            );
            $cambio = true;
        }

        return $cambio;
    }

    /** Convierte cada fila del antiguo arbol en una fila plana completa. */
    private static function migrarArbolAFlat(PDO $db): void
    {
        $filas = $db->query("SELECT id, padre_id, idtipo_ubicacion, codigo, nombre FROM `ubicaciones`")->fetchAll();
        if (!$filas) return;

        // id de tipo => prefijo
        $tipos = self::mapaTipos($db);

        $porId = [];
        foreach ($filas as $f) $porId[(int) $f['id']] = $f;

        $campos = array_keys(self::NIVELES_UBICACION);
        $orden  = array_values(array_diff($campos, ['general']));
        $sets   = implode(', ', array_map(static fn (string $c): string => "`{$c}` = :{$c}", $campos));
        $upd    = $db->prepare("UPDATE `ubicaciones` SET {$sets} WHERE id = :id");

        foreach ($filas as $fila) {
            $prefijoNodo = $tipos[(int) $fila['idtipo_ubicacion']] ?? '';
            $valores     = array_fill_keys($campos, '');

            $valorNodo = trim((string) ($fila['nombre'] ?? ''));
            if ($valorNodo === '') $valorNodo = trim((string) ($fila['codigo'] ?? ''));

            if ($prefijoNodo === 'GEN') {
                // La fila es General: nivel terminal y exclusivo.
                $valores['general'] = $valorNodo;
            } else {
                // Cadena de ancestros no generales, de la raiz hacia el nodo.
                $cadena = [];
                $nodo   = $fila;
                $guard  = 0;

                while ($nodo && $guard < 100) {
                    $prefijo = $tipos[(int) $nodo['idtipo_ubicacion']] ?? '';
                    if ($prefijo !== '' && $prefijo !== 'GEN') {
                        $valor = trim((string) ($nodo['nombre'] ?? ''));
                        if ($valor === '') $valor = trim((string) ($nodo['codigo'] ?? ''));
                        $cadena[] = $valor;
                    }
                    $nodo = $nodo['padre_id'] !== null ? ($porId[(int) $nodo['padre_id']] ?? null) : null;
                    $guard++;
                }

                // Los niveles se llenan en orden desde Area, sin huecos.
                $cadena = array_reverse($cadena);
                foreach ($cadena as $i => $valor) {
                    if (isset($orden[$i])) $valores[$orden[$i]] = $valor;
                }
            }

            $params = [':id' => (int) $fila['id']];
            foreach ($valores as $campo => $valor) {
                $params[':' . $campo] = $valor;
            }
            $upd->execute($params);
        }
    }

    /** Recalcula nombre, ruta, ruta legible, tipo y profundidad desde los campos planos. */
    private static function recalcularDerivados(PDO $db): void
    {
        $campos = array_keys(self::NIVELES_UBICACION);
        $filas = $db->query("SELECT * FROM `ubicaciones`")->fetchAll();
        if (!$filas) return;

        $tipos = array_flip(self::mapaTipos($db)); // prefijo => id

        $sets = [];
        foreach ($campos as $campo) $sets[] = "`{$campo}` = :{$campo}";
        $sets[] = "`idtipo_ubicacion` = :tipo";
        $sets[] = "`nombre` = :nombre";
        $sets[] = "`ruta` = :ruta";
        $sets[] = "`ruta_nombre` = :ruta_nombre";
        $sets[] = "`profundidad` = :prof";
        $sets[] = "`es_default` = :es_default";
        $upd = $db->prepare("UPDATE `ubicaciones` SET " . implode(', ', $sets) . " WHERE id = :id");

        $orden = array_values(array_diff($campos, ['general']));

        foreach ($filas as $fila) {
            $valores = [];
            foreach ($campos as $campo) {
                $valores[$campo] = trim((string) ($fila[$campo] ?? ''));
            }

            if ($valores['general'] !== '') {
                foreach ($campos as $campo) {
                    if ($campo !== 'general') $valores[$campo] = '';
                }
                $campoFinal = 'general';
                $profundidad = 0;
            } else {
                $indice = -1;
                foreach ($orden as $i => $campo) {
                    if ($valores[$campo] !== '') $indice = $i;
                }

                if ($indice < 0) {
                    // Rescata filas antiguas que quedaron sin datos planos.
                    $nombre = trim((string) ($fila['nombre'] ?? ''));
                    if ($nombre === '') $nombre = trim((string) ($fila['codigo'] ?? ''));
                    $valores['area'] = $nombre;
                    $indice = 0;
                }

                $campoFinal = $orden[$indice];
                $profundidad = $indice + 1;
            }

            $rellenos = [];
            foreach ($campos as $campo) {
                if ($valores[$campo] !== '') $rellenos[] = $valores[$campo];
            }

            $ruta = implode('/', $rellenos);
            $rutaNombre = implode(' › ', $rellenos);
            $nombre = $valores[$campoFinal];
            $prefijo = self::NIVELES_UBICACION[$campoFinal];
            $tipoId = $tipos[$prefijo] ?? (int) $fila['idtipo_ubicacion'];

            $params = [
                ':id'          => (int) $fila['id'],
                ':tipo'        => $tipoId,
                ':nombre'      => $nombre,
                ':ruta'        => $ruta,
                ':ruta_nombre' => $rutaNombre,
                ':prof'        => $profundidad,
                ':es_default'  => $campoFinal === 'general' ? 1 : 0,
            ];
            foreach ($valores as $campo => $valor) {
                $params[':' . $campo] = $valor;
            }
            $upd->execute($params);
        }
    }

    /** Normaliza la ubicacion General existente de cada almacen (no la crea). */
    private static function asegurarGenerales(PDO $db): void
    {
        $tipoGen = $db->query(
            "SELECT id FROM `tipos_ubicacion`
             WHERE UPPER(TRIM(prefijo)) = 'GEN' OR LOWER(TRIM(nombre)) = 'general'
             ORDER BY (UPPER(TRIM(prefijo)) = 'GEN') DESC, id ASC
             LIMIT 1"
        )->fetchColumn();
        if ($tipoGen === false) return;
        $tipoGenId = (int) $tipoGen;

        $almacenes = $db->query("SELECT id FROM `almacenes`")->fetchAll(PDO::FETCH_COLUMN);

        foreach ($almacenes as $almacen) {
            $almacen = (int) $almacen;

            $stmt = $db->prepare(
                "SELECT id FROM `ubicaciones`
                 WHERE almacen_id = :a AND general <> ''
                 ORDER BY id ASC LIMIT 1"
            );
            $stmt->execute([':a' => $almacen]);
            $genId = $stmt->fetchColumn();

            if (!$genId) {
                $stmt = $db->prepare(
                    "SELECT id FROM `ubicaciones`
                     WHERE almacen_id = :a AND idtipo_ubicacion = :t
                     ORDER BY id ASC LIMIT 1"
                );
                $stmt->execute([':a' => $almacen, ':t' => $tipoGenId]);
                $genId = $stmt->fetchColumn();
            }

            if ($genId) {
                $genId = (int) $genId;
                $stmt = $db->prepare("SELECT general, nombre FROM `ubicaciones` WHERE id = :id LIMIT 1");
                $stmt->execute([':id' => $genId]);
                $actual = $stmt->fetch() ?: [];

                $valor = trim((string) ($actual['general'] ?? ''));
                if ($valor === '') $valor = trim((string) ($actual['nombre'] ?? ''));
                if ($valor === '') $valor = 'General';

                $db->prepare(
                    "UPDATE `ubicaciones`
                        SET general = :g, area = '', zona = '', sector = '', pasillo = '',
                            estante = '', nivel = '', posicion = '', caja = '', vitrina = '',
                            idtipo_ubicacion = :t, nombre = :n, ruta = :r, ruta_nombre = :rn,
                            profundidad = 0, es_default = 1
                      WHERE id = :id"
                )->execute([
                    ':g'  => $valor,
                    ':t'  => $tipoGenId,
                    ':n'  => $valor,
                    ':r'  => $valor,
                    ':rn' => $valor,
                    ':id' => $genId,
                ]);
                continue;
            }

            // Si el almacen no tiene ubicacion General se deja asi: crearla
            // (o borrarla) es una decision manual del usuario.
        }

        // Solo la General es predeterminada.
        $db->exec("UPDATE `ubicaciones` SET es_default = 0 WHERE general = ''");
    }

    /** Agrega el indice unico de ruta si no existe. */
    private static function asegurarIndiceRuta(PDO $db): void
    {
        $existe = $db->query("SHOW INDEX FROM `ubicaciones` WHERE Key_name = 'uq_ubicacion_ruta'")->fetch();
        if ($existe) return;

        $columnas = array_merge(['almacen_id'], array_keys(self::NIVELES_UBICACION));
        $lista = implode(', ', array_map(static fn (string $c): string => "`{$c}`", $columnas));

        try {
            $db->exec("ALTER TABLE `ubicaciones` ADD UNIQUE KEY `uq_ubicacion_ruta` ({$lista})");
        } catch (Throwable $e) {
            error_log('[DbBootstrap] indice unico de ruta no creado: ' . $e->getMessage());
        }
    }

    /** Elimina la columna padre_id una vez migrada la estructura. */
    private static function quitarPadreId(PDO $db): void
    {
        if (!self::existeColumna($db, 'ubicaciones', 'padre_id')) return;

        try {
            $fk = $db->prepare(
                "SELECT CONSTRAINT_NAME
                   FROM information_schema.KEY_COLUMN_USAGE
                  WHERE TABLE_SCHEMA = DATABASE()
                    AND TABLE_NAME = 'ubicaciones'
                    AND COLUMN_NAME = 'padre_id'
                    AND REFERENCED_TABLE_NAME IS NOT NULL
                  LIMIT 1"
            );
            $fk->execute();
            $nombreFk = $fk->fetchColumn();
            if ($nombreFk) {
                $db->exec("ALTER TABLE `ubicaciones` DROP FOREIGN KEY `{$nombreFk}`");
            }
            $db->exec("ALTER TABLE `ubicaciones` DROP COLUMN `padre_id`");
        } catch (Throwable $e) {
            error_log('[DbBootstrap] no se pudo quitar padre_id: ' . $e->getMessage());
        }
    }

    /** Mapa id de tipo => prefijo. */
    private static function mapaTipos(PDO $db): array
    {
        $mapa = [];
        foreach ($db->query("SELECT id, prefijo, nombre FROM `tipos_ubicacion`") as $t) {
            $prefijo = strtoupper(trim((string) ($t['prefijo'] ?? '')));
            if ($prefijo === '') $prefijo = self::prefijoPorNombre((string) ($t['nombre'] ?? ''));
            if ($prefijo !== '') $mapa[(int) $t['id']] = $prefijo;
        }
        return $mapa;
    }

    private static function prefijoPorNombre(string $nombre): string
    {
        $mapa = [
            'general'  => 'GEN',
            'area'     => 'ARE',
            'zona'     => 'ZON',
            'sector'   => 'SEC',
            'pasillo'  => 'PAS',
            'estante'  => 'EST',
            'nivel'    => 'NIV',
            'posicion' => 'POS',
            'caja'     => 'CAJ',
            'vitrina'  => 'VIT',
        ];
        return $mapa[strtolower(trim($nombre))] ?? '';
    }

    private static function existeColumna(PDO $db, string $tabla, string $columna): bool
    {
        $stmt = $db->prepare(
            "SELECT COUNT(*)
               FROM information_schema.COLUMNS
              WHERE TABLE_SCHEMA = DATABASE()
                AND TABLE_NAME = :t
                AND COLUMN_NAME = :c"
        );
        $stmt->execute([':t' => $tabla, ':c' => $columna]);
        return (int) $stmt->fetchColumn() > 0;
    }

    private static function codigoExiste(PDO $db, int $almacenId, string $codigo): bool
    {
        $stmt = $db->prepare("SELECT 1 FROM `ubicaciones` WHERE almacen_id = :a AND codigo = :c LIMIT 1");
        $stmt->execute([':a' => $almacenId, ':c' => $codigo]);
        return (bool) $stmt->fetchColumn();
    }

    private static function aplicarSchema(PDO $db): void
    {
        $schemaPath = self::schemaPath();
        if (!is_file($schemaPath)) return;

        $sql = file_get_contents($schemaPath);
        if ($sql === false || trim($sql) === '') return;

        // Quitar comentarios de línea y bloques simples
        $sql = preg_replace('/^\s*--.*$/m', '', $sql);
        $sql = preg_replace('/\/\*.*?\*\//s', '', $sql);

        // Separar por ; al final de línea/instrucción
        $stmts = preg_split('/;\s*(?:\r?\n|$)/', $sql);
        $db->exec('SET FOREIGN_KEY_CHECKS = 0');
        foreach ($stmts as $stmt) {
            $stmt = trim($stmt);
            if ($stmt === '') continue;
            // Evitar CREATE DATABASE/USE duplicados agresivos en conexión ya seleccionada
            if (preg_match('/^CREATE\s+DATABASE/i', $stmt)) continue;
            if (preg_match('/^USE\s+/i', $stmt)) continue;
            try {
                $db->exec($stmt);
            } catch (Throwable $e) {
                // Idempotente: ignorar errores de objetos ya existentes; registrar otros en log.
                $msg = $e->getMessage();
                if (stripos($msg, 'already exists') !== false) continue;
                if (stripos($msg, 'Duplicate') !== false) continue;
                error_log('[DbBootstrap] ' . $msg . ' :: ' . substr($stmt, 0, 120));
            }
        }
        $db->exec('SET FOREIGN_KEY_CHECKS = 1');
    }

    private static function asegurarUsuarioDefault(PDO $db): void
    {
        // Verificar que exista la tabla users
        try {
            $existeTabla = $db->query("SHOW TABLES LIKE 'users'")->fetchColumn();
        } catch (Throwable $e) {
            return;
        }
        if (!$existeTabla) return;

        $email = self::DEFAULT_EMAIL;
        $stmt = $db->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
        $stmt->execute([':email' => $email]);
        if ($stmt->fetchColumn()) return;

        $hash = password_hash(self::DEFAULT_PASSWORD, defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_BCRYPT);
        $stmt = $db->prepare(
            'INSERT INTO users (full_name, email, password_hash, is_active, is_staff, is_superuser)
             VALUES (:name, :email, :hash, 1, 1, 1)'
        );
        $stmt->execute([
            ':name' => self::DEFAULT_NAME,
            ':email' => $email,
            ':hash' => $hash,
        ]);
    }

    /** Asegura permisos del módulo empresa y los asigna al rol ADMIN. */
    private static function asegurarPermisosEmpresa(PDO $db): void
    {
        try {
            $existe = $db->query("SHOW TABLES LIKE 'permissions'")->fetchColumn();
            if (!$existe) return;
        } catch (Throwable $e) {
            return;
        }

        $permisos = [
            ['empresa.ver', 'empresa', 'Ver la configuracion de la empresa'],
            ['empresa.editar', 'empresa', 'Editar la configuracion de la empresa'],
        ];

        $stmtPerm = $db->prepare(
            'INSERT IGNORE INTO permissions (code, module, description) VALUES (:code, :module, :description)'
        );
        foreach ($permisos as [$code, $module, $desc]) {
            try {
                $stmtPerm->execute([':code' => $code, ':module' => $module, ':description' => $desc]);
            } catch (Throwable $e) {
                // ignorar
            }
        }

        // Asignar al rol ADMIN si existe
        try {
            $db->exec(
                "INSERT IGNORE INTO role_permissions (role_id, permission_id)
                 SELECT r.id, p.id
                 FROM roles r
                 JOIN permissions p ON p.code IN ('empresa.ver', 'empresa.editar')
                 WHERE r.name = 'ADMIN'"
            );
        } catch (Throwable $e) {
            // ignorar
        }
    }

    /** Asegura permisos del módulo combos y los asigna al rol ADMIN. */
    private static function asegurarPermisosCombos(PDO $db): void
    {
        try {
            $existe = $db->query("SHOW TABLES LIKE 'permissions'")->fetchColumn();
            if (!$existe) return;
        } catch (Throwable $e) {
            return;
        }

        $permisos = [
            ['combos.ver', 'combos', 'Ver combos y su disponibilidad'],
            ['combos.crear', 'combos', 'Crear combos'],
            ['combos.editar', 'combos', 'Editar combos y sus componentes'],
            ['combos.eliminar', 'combos', 'Eliminar o desactivar combos'],
        ];

        $stmtPerm = $db->prepare(
            'INSERT IGNORE INTO permissions (code, module, description) VALUES (:code, :module, :description)'
        );
        foreach ($permisos as [$code, $module, $desc]) {
            try {
                $stmtPerm->execute([':code' => $code, ':module' => $module, ':description' => $desc]);
            } catch (Throwable $e) {
                // ignorar
            }
        }

        try {
            $db->exec(
                "INSERT IGNORE INTO role_permissions (role_id, permission_id)
                 SELECT r.id, p.id
                 FROM roles r
                 JOIN permissions p ON p.code IN ('combos.ver', 'combos.crear', 'combos.editar', 'combos.eliminar')
                 WHERE r.name = 'ADMIN'"
            );
        } catch (Throwable $e) {
            // ignorar
        }
    }

    /** Asegura tablas y permisos para compras y proveedores. */
    private static function asegurarProductoDetalles(PDO $db): void
    {
        try {
            $db->exec("CREATE TABLE IF NOT EXISTS `producto_detalles` (
              `id` int(11) NOT NULL AUTO_INCREMENT,
              `producto_id` int(11) NOT NULL,
              `sku` varchar(64) DEFAULT NULL,
              `codigo_detalle` varchar(64) DEFAULT NULL,
              `codigo_barras` varchar(64) DEFAULT NULL,
              `idcolor` int(11) DEFAULT 1,
              `idtalla` int(11) DEFAULT 1,
              `costo` decimal(12,2) NOT NULL DEFAULT 0.00,
              `precio` decimal(12,2) NOT NULL DEFAULT 0.00,
              `preciofull` decimal(12,2) NOT NULL DEFAULT 0.00,
              `stock` int(11) NOT NULL DEFAULT 0,
              `stock_inicial` int(11) NOT NULL DEFAULT 0,
              `stock_minimo` int(11) NOT NULL DEFAULT 0,
              `stock_maximo` int(11) DEFAULT NULL,
              `idestatus` int(11) NOT NULL DEFAULT 1,
              `legacy_producto_id` int(11) DEFAULT NULL,
              `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
              `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
              PRIMARY KEY (`id`),
              KEY `idx_pd_producto` (`producto_id`),
              KEY `idx_pd_sku` (`sku`),
              KEY `idx_pd_estatus` (`idestatus`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");
        } catch (Throwable $e) {
            error_log('[DbBootstrap] asegurarProductoDetalles: ' . $e->getMessage());
        }
    }

    private static function asegurarComprasProveedores(PDO $db): void
    {
        try {
            $db->query("SHOW TABLES LIKE 'permissions'")->fetchColumn();
        } catch (Throwable $e) {
            return;
        }

        try {
            $tieneProveedores = (bool) $db->query("SHOW TABLES LIKE 'proveedores'")->fetchColumn();
            if (!$tieneProveedores) {
                $db->exec("CREATE TABLE IF NOT EXISTS `proveedores` (
                  `id` int(11) NOT NULL AUTO_INCREMENT,
                  `codigo` varchar(30) DEFAULT NULL,
                  `nombre` varchar(150) NOT NULL,
                  `rif` varchar(30) DEFAULT NULL,
                  `telefono` varchar(30) DEFAULT NULL,
                  `email` varchar(120) DEFAULT NULL,
                  `direccion` text DEFAULT NULL,
                  `contacto` varchar(120) DEFAULT NULL,
                  `observaciones` text DEFAULT NULL,
                  `idestatus` tinyint(1) NOT NULL DEFAULT 1,
                  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
                  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
                  PRIMARY KEY (`id`),
                  UNIQUE KEY `uq_proveedor_codigo` (`codigo`),
                  KEY `idx_proveedor_nombre` (`nombre`),
                  KEY `idx_proveedor_rif` (`rif`),
                  KEY `idx_proveedor_estatus` (`idestatus`)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");
            }

            $tieneCompras = (bool) $db->query("SHOW TABLES LIKE 'compras'")->fetchColumn();
            if (!$tieneCompras) {
                $db->exec("CREATE TABLE IF NOT EXISTS `compras` (
                  `id` int(11) NOT NULL AUTO_INCREMENT,
                  `numero_compra` varchar(30) NOT NULL,
                  `proveedor_id` int(11) NOT NULL,
                  `factura_numero` varchar(60) DEFAULT NULL,
                  `fecha_compra` date NOT NULL,
                  `fecha_recepcion` datetime DEFAULT NULL,
                  `almacen_id` int(11) NOT NULL,
                  `ubicacion_id` int(11) DEFAULT NULL,
                  `subtotal` decimal(18,2) NOT NULL DEFAULT 0.00,
                  `descuento` decimal(18,2) NOT NULL DEFAULT 0.00,
                  `iva_tasa` decimal(5,2) NOT NULL DEFAULT 0.00,
                  `iva_monto` decimal(18,2) NOT NULL DEFAULT 0.00,
                  `igtf_tasa` decimal(5,2) NOT NULL DEFAULT 0.00,
                  `igtf_monto` decimal(18,2) NOT NULL DEFAULT 0.00,
                  `total` decimal(18,2) NOT NULL DEFAULT 0.00,
                  `estado` enum('borrador','procesada','anulada') NOT NULL DEFAULT 'borrador',
                  `observaciones` text DEFAULT NULL,
                  `motivo_anulacion` text DEFAULT NULL,
                  `usuario_id` int(10) unsigned DEFAULT NULL,
                  `procesado_por` int(10) unsigned DEFAULT NULL,
                  `procesado_at` datetime DEFAULT NULL,
                  `anulado_por` int(10) unsigned DEFAULT NULL,
                  `anulado_at` datetime DEFAULT NULL,
                  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
                  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
                  PRIMARY KEY (`id`),
                  UNIQUE KEY `uq_compra_numero` (`numero_compra`),
                  KEY `idx_compra_proveedor` (`proveedor_id`),
                  KEY `idx_compra_almacen` (`almacen_id`),
                  KEY `idx_compra_ubicacion` (`ubicacion_id`),
                  KEY `idx_compra_estado` (`estado`),
                  KEY `idx_compra_fecha` (`fecha_compra`),
                  KEY `idx_compra_usuario` (`usuario_id`),
                  CONSTRAINT `fk_compra_proveedor` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
                  CONSTRAINT `fk_compra_almacen` FOREIGN KEY (`almacen_id`) REFERENCES `almacenes` (`id`),
                  CONSTRAINT `fk_compra_ubicacion` FOREIGN KEY (`ubicacion_id`) REFERENCES `ubicaciones` (`id`) ON DELETE SET NULL,
                  CONSTRAINT `fk_compra_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
                  CONSTRAINT `fk_compra_procesado_por` FOREIGN KEY (`procesado_por`) REFERENCES `users` (`id`) ON DELETE SET NULL,
                  CONSTRAINT `fk_compra_anulado_por` FOREIGN KEY (`anulado_por`) REFERENCES `users` (`id`) ON DELETE SET NULL
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");
            }

            $tieneDetalle = (bool) $db->query("SHOW TABLES LIKE 'compra_detalle'")->fetchColumn();
            if (!$tieneDetalle) {
                $db->exec("CREATE TABLE IF NOT EXISTS `compra_detalle` (
                  `id` int(11) NOT NULL AUTO_INCREMENT,
                  `compra_id` int(11) NOT NULL,
                  `producto_id` int(11) NOT NULL,
                  `cantidad` int(11) NOT NULL,
                  `costo_unitario` decimal(18,2) NOT NULL DEFAULT 0.00,
                  `descuento` decimal(18,2) NOT NULL DEFAULT 0.00,
                  `importe` decimal(18,2) NOT NULL DEFAULT 0.00,
                  `lote` varchar(60) DEFAULT NULL,
                  `fecha_vencimiento` date DEFAULT NULL,
                  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
                  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
                  PRIMARY KEY (`id`),
                  KEY `idx_compra_detalle_compra` (`compra_id`),
                  KEY `idx_compra_detalle_producto` (`producto_id`),
                  CONSTRAINT `fk_compra_detalle_compra` FOREIGN KEY (`compra_id`) REFERENCES `compras` (`id`) ON DELETE CASCADE,
                  CONSTRAINT `fk_compra_detalle_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");
            }
        } catch (Throwable $e) {
            error_log('[DbBootstrap] asegurarComprasProveedores tablas: ' . $e->getMessage());
        }

        try {
            if (self::existeColumna($db, 'compras', 'id') && !self::existeColumna($db, 'compras', 'iva_tasa')) {
                $db->exec("ALTER TABLE `compras`
                    ADD COLUMN `iva_tasa` decimal(5,2) NOT NULL DEFAULT 0.00 AFTER `descuento`,
                    ADD COLUMN `iva_monto` decimal(18,2) NOT NULL DEFAULT 0.00 AFTER `iva_tasa`,
                    ADD COLUMN `igtf_tasa` decimal(5,2) NOT NULL DEFAULT 0.00 AFTER `iva_monto`,
                    ADD COLUMN `igtf_monto` decimal(18,2) NOT NULL DEFAULT 0.00 AFTER `igtf_tasa`");
            }
        } catch (Throwable $e) {
            error_log('[DbBootstrap] asegurarComprasProveedores iva: ' . $e->getMessage());
        }

        // Reparar FKs de usuario en compras para apuntar a users (mismo tipo int unsigned)
        try {
            if ($db->query("SHOW TABLES LIKE 'compras'")->fetchColumn()) {
                $fkStmt = $db->prepare("SELECT CONSTRAINT_NAME, REFERENCED_TABLE_NAME FROM information_schema.KEY_COLUMN_USAGE
                    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'compras' AND COLUMN_NAME = :col AND REFERENCED_TABLE_NAME IS NOT NULL");
                foreach (['usuario_id' => 'fk_compra_usuario', 'procesado_por' => 'fk_compra_procesado_por', 'anulado_por' => 'fk_compra_anulado_por'] as $col => $fk) {
                    $fkStmt->execute([':col' => $col]);
                    $row = $fkStmt->fetch(PDO::FETCH_ASSOC);
                    if ($row && strtolower((string)$row['REFERENCED_TABLE_NAME']) !== 'users') {
                        $db->exec("ALTER TABLE compras DROP FOREIGN KEY `{$row['CONSTRAINT_NAME']}`");
                        $db->exec("ALTER TABLE compras MODIFY `$col` int(10) unsigned NULL");
                        $db->exec("ALTER TABLE compras ADD CONSTRAINT `$fk` FOREIGN KEY (`$col`) REFERENCES `users`(`id`) ON DELETE SET NULL");
                    }
                }
            }
        } catch (Throwable $e) {
            error_log('[DbBootstrap] asegurarComprasProveedores fk users: ' . $e->getMessage());
        }

        try {
            if (!self::existeColumna($db, 'movimientos_inventario', 'origen_tipo')) {
                $db->exec("ALTER TABLE `movimientos_inventario` ADD COLUMN `origen_tipo` varchar(30) DEFAULT NULL");
            }
            if (!self::existeColumna($db, 'movimientos_inventario', 'origen_id')) {
                $db->exec("ALTER TABLE `movimientos_inventario` ADD COLUMN `origen_id` int(11) DEFAULT NULL");
            }
            $idx = $db->query("SHOW INDEX FROM `movimientos_inventario` WHERE Key_name = 'idx_mov_origen'")->fetch();
            if (!$idx) {
                $db->exec("ALTER TABLE `movimientos_inventario` ADD KEY `idx_mov_origen` (`origen_tipo`, `origen_id`)");
            }
        } catch (Throwable $e) {
            error_log('[DbBootstrap] asegurarComprasProveedores origen: ' . $e->getMessage());
        }

        $permisos = [
            ['proveedores.ver', 'proveedores', 'Ver proveedores'],
            ['proveedores.crear', 'proveedores', 'Crear proveedores'],
            ['proveedores.editar', 'proveedores', 'Editar proveedores'],
            ['proveedores.eliminar', 'proveedores', 'Eliminar o desactivar proveedores'],
            ['compras.ver', 'compras', 'Ver compras'],
            ['compras.crear', 'compras', 'Crear compras en borrador'],
            ['compras.editar', 'compras', 'Editar compras en borrador'],
            ['compras.eliminar', 'compras', 'Eliminar compras en borrador'],
            ['compras.procesar', 'compras', 'Procesar compras y afectar inventario'],
            ['compras.revertir', 'compras', 'Revertir compras en borrador o procesadas'],
        ];
        $stmtPerm = $db->prepare('INSERT IGNORE INTO permissions (code, module, description) VALUES (:code, :module, :description)');
        foreach ($permisos as [$code, $module, $desc]) {
            try { $stmtPerm->execute([':code' => $code, ':module' => $module, ':description' => $desc]); } catch (Throwable $e) {}
        }
        try {
            $db->exec("INSERT IGNORE INTO role_permissions (role_id, permission_id)
                SELECT r.id, p.id FROM roles r JOIN permissions p ON p.code IN (
                    'proveedores.ver','proveedores.crear','proveedores.editar','proveedores.eliminar',
                    'compras.ver','compras.crear','compras.editar','compras.eliminar','compras.procesar','compras.revertir'
                ) WHERE r.name = 'ADMIN'");
            $db->exec("INSERT IGNORE INTO role_permissions (role_id, permission_id)
                SELECT r.id, p.id FROM roles r JOIN permissions p ON p.code IN (
                    'proveedores.ver','proveedores.crear','proveedores.editar',
                    'compras.ver','compras.crear','compras.editar','compras.procesar','compras.revertir'
                ) WHERE r.name = 'OPERADOR'");
            $db->exec("INSERT IGNORE INTO role_permissions (role_id, permission_id)
                SELECT r.id, p.id FROM roles r JOIN permissions p ON p.code IN ('proveedores.ver','compras.ver')
                WHERE r.name IN ('VENTAS','LECTOR')");
        } catch (Throwable $e) {}
    }

    private static function tablasDelSchema(string $schemaPath): array
    {
        $sql = file_get_contents($schemaPath) ?: '';
        preg_match_all('/CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+`?([a-zA-Z0-9_]+)`?/i', $sql, $m);
        return array_values(array_unique($m[1] ?? []));
    }

    private static function schemaPath(): string
    {
        return dirname(__DIR__, 2) . '/database/schema_completo.sql';
    }

    private static function flagPath(string $dbName): string
    {
        $dir = sys_get_temp_dir();
        return $dir . '/mias_store_bootstrap_' . preg_replace('/[^a-zA-Z0-9_]/', '_', $dbName) . '.flag';
    }

    private static function estaListo(string $dbName): bool
    {
        $flag = self::flagPath($dbName);
        if (!is_file($flag)) return false;
        // Revalidar cada 6 horas por si se agregaron tablas
        return (time() - filemtime($flag)) < 21600;
    }

    private static function marcarListo(string $dbName): void
    {
        @file_put_contents(self::flagPath($dbName), (string) time());
    }

    public static function invalidarCache(string $dbName): void
    {
        $flag = self::flagPath($dbName);
        if (is_file($flag)) @unlink($flag);
    }
}
