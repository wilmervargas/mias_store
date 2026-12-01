<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';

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
        self::asegurarUsuarioDefault($serverPdo);
        self::asegurarPermisosEmpresa($serverPdo);
        self::asegurarPermisosCombos($serverPdo);
        self::marcarListo($dbName);

        return $serverPdo;
    }

    /** Verifica tablas faltantes en una BD ya conectada; repara si hace falta. */
    public static function verificarTablas(PDO $db, string $dbName): void
    {
        // Migraciones ligeras e idempotentes que deben correr aunque el flag esté vigente.
        self::asegurarUbicaciones($db);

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
        self::marcarListo($dbName);
    }

    private static bool $ubicacionesVerificadas = false;

    /**
     * Migracion ligera e idempotente del modulo de ubicaciones.
     * Convierte el antiguo arbol (padre_id) en campos planos por nivel y deja
     * una ubicacion General por almacen.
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

    /** Garantiza una ubicacion General por almacen y normaliza es_default. */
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

            $codigo = 'GEN';
            $n = 2;
            while (self::codigoExiste($db, $almacen, $codigo)) {
                $codigo = 'GEN-' . str_pad((string) $n, 2, '0', STR_PAD_LEFT);
                $n++;
            }

            $db->prepare(
                "INSERT INTO `ubicaciones`
                    (almacen_id, general, area, zona, sector, pasillo, estante, nivel,
                     posicion, caja, vitrina, idtipo_ubicacion, codigo, nombre, ruta,
                     ruta_nombre, profundidad, es_default, idestatus)
                 VALUES
                    (:a, 'General', '', '', '', '', '', '', '', '', '', :t, :c, 'General',
                     'General', 'General', 0, 1, 1)"
            )->execute([':a' => $almacen, ':t' => $tipoGenId, ':c' => $codigo]);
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
