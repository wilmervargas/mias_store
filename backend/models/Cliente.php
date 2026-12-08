<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';

class Cliente
{
    private static function asegurarColCredito(PDO $db): void
    {
        $cols = $db->query("SHOW COLUMNS FROM clientes")->fetchAll(PDO::FETCH_COLUMN);
        $tiene = array_fill_keys(array_map('strtolower', $cols), true);
        if (!isset($tiene['credito_aprobado'])) {
            $db->exec("ALTER TABLE clientes ADD COLUMN credito_aprobado TINYINT(1) NOT NULL DEFAULT 0");
        }
        if (!isset($tiene['max_cuotas_credito'])) {
            $db->exec("ALTER TABLE clientes ADD COLUMN max_cuotas_credito INT NOT NULL DEFAULT 1");
        }
    }

    public static function obtenerTodos(array $filtros = []): array
    {
        $db = Database::conectar();
        self::asegurarColCredito($db);
        // Incluye clientes reales y clientes registrados desde la tienda web
        // (CLIENTEWEB) para que el panel pueda aprobarlos para crédito.
        $sql = "SELECT p.*,
                       (SELECT COUNT(*) FROM pedidos pe WHERE pe.cliente_id = p.id) AS total_pedidos
                FROM clientes p
                WHERE 1=1";
        $params = [];

        if (!empty($filtros['q'])) {
            $q = '%' . trim((string) $filtros['q']) . '%';
            $sql .= " AND (p.nombre LIKE :q1 OR p.codigo LIKE :q2 OR p.rif LIKE :q3 OR p.telefono LIKE :q4 OR p.email LIKE :q5)";
            $params[':q1'] = $q;
            $params[':q2'] = $q;
            $params[':q3'] = $q;
            $params[':q4'] = $q;
            $params[':q5'] = $q;
        }
        if (isset($filtros['idestatus']) && $filtros['idestatus'] !== '') {
            $sql .= " AND p.idestatus = :idestatus";
            $params[':idestatus'] = (int) $filtros['idestatus'];
        }

        $sql .= " ORDER BY p.nombre ASC, p.id DESC";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public static function obtenerPorId(int $id): ?array
    {
        $db = Database::conectar();
        self::asegurarColCredito($db);
        $stmt = $db->prepare("SELECT * FROM clientes WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $fila = $stmt->fetch();
        return $fila ?: null;
    }

    public static function crear(array $datos): int
    {
        $db = Database::conectar();
        self::asegurarColCredito($db);
        self::validar($datos);

        $codigo = self::normalizarCodigo($datos['codigo'] ?? null);
        if ($codigo === null) $codigo = self::generarCodigo($db);
        self::asegurarCodigoUnico($db, $codigo);

        $stmt = $db->prepare(
            "INSERT INTO clientes (codigo, nombre, rif, telefono, email, direccion, contacto, observaciones, limite_credito, tiene_giftcard, descuento_giftcard, idestatus, credito_aprobado, max_cuotas_credito)
             VALUES (:codigo, :nombre, :rif, :telefono, :email, :direccion, :contacto, :observaciones, :limite_credito, :tiene_giftcard, :descuento_giftcard, :idestatus, :credito_aprobado, :max_cuotas_credito)"
        );
        $stmt->execute([
            ':codigo' => $codigo,
            ':nombre' => trim((string) $datos['nombre']),
            ':rif' => self::nuloOVacio($datos['rif'] ?? null),
            ':telefono' => self::nuloOVacio($datos['telefono'] ?? null),
            ':email' => self::nuloOVacio($datos['email'] ?? null),
            ':direccion' => self::nuloOVacio($datos['direccion'] ?? null),
            ':contacto' => self::nuloOVacio($datos['contacto'] ?? null),
            ':observaciones' => self::nuloOVacio($datos['observaciones'] ?? null),
            ':limite_credito' => max(0, (float) ($datos['limite_credito'] ?? 0)),
            ':tiene_giftcard' => !empty($datos['tiene_giftcard']) ? 1 : 0,
            ':descuento_giftcard' => max(0, min(100, (float) ($datos['descuento_giftcard'] ?? 0))),
            ':idestatus' => isset($datos['idestatus']) ? (int) $datos['idestatus'] : 1,
            ':credito_aprobado' => !empty($datos['credito_aprobado']) ? 1 : 0,
            ':max_cuotas_credito' => max(1, (int) ($datos['max_cuotas_credito'] ?? 1)),
        ]);
        $id = (int) $db->lastInsertId();
        self::crearUsuarioWebParaCliente($db, $id, $datos, $codigo);
        return $id;
    }

    public static function actualizar(int $id, array $datos): bool
    {
        $db = Database::conectar();
        self::asegurarColCredito($db);
        $actual = self::obtenerPorId($id);
        if (!$actual) throw new RuntimeException("Cliente #{$id} no encontrado");

        self::validar($datos, true);
        $codigo = array_key_exists('codigo', $datos) ? self::normalizarCodigo($datos['codigo']) : $actual['codigo'];
        if ($codigo === null) $codigo = self::generarCodigo($db, $id);
        self::asegurarCodigoUnico($db, $codigo, $id);

        $stmt = $db->prepare(
            "UPDATE clientes SET
                codigo = :codigo, nombre = :nombre, rif = :rif, telefono = :telefono,
                email = :email, direccion = :direccion, contacto = :contacto,
                observaciones = :observaciones, limite_credito = :limite_credito, tiene_giftcard = :tiene_giftcard, descuento_giftcard = :descuento_giftcard, idestatus = :idestatus, credito_aprobado = :credito_aprobado, max_cuotas_credito = :max_cuotas_credito
             WHERE id = :id"
        );
        return $stmt->execute([
            ':id' => $id,
            ':codigo' => $codigo,
            ':nombre' => trim((string) ($datos['nombre'] ?? $actual['nombre'])),
            ':rif' => array_key_exists('rif', $datos) ? self::nuloOVacio($datos['rif']) : $actual['rif'],
            ':telefono' => array_key_exists('telefono', $datos) ? self::nuloOVacio($datos['telefono']) : $actual['telefono'],
            ':email' => array_key_exists('email', $datos) ? self::nuloOVacio($datos['email']) : $actual['email'],
            ':direccion' => array_key_exists('direccion', $datos) ? self::nuloOVacio($datos['direccion']) : $actual['direccion'],
            ':contacto' => array_key_exists('contacto', $datos) ? self::nuloOVacio($datos['contacto']) : $actual['contacto'],
            ':observaciones' => array_key_exists('observaciones', $datos) ? self::nuloOVacio($datos['observaciones']) : $actual['observaciones'],
            ':limite_credito' => array_key_exists('limite_credito', $datos) ? max(0, (float) $datos['limite_credito']) : max(0, (float) ($actual['limite_credito'] ?? 0)),
            ':tiene_giftcard' => array_key_exists('tiene_giftcard', $datos) ? (!empty($datos['tiene_giftcard']) ? 1 : 0) : (int) ($actual['tiene_giftcard'] ?? 0),
            ':descuento_giftcard' => array_key_exists('descuento_giftcard', $datos) ? max(0, min(100, (float) $datos['descuento_giftcard'])) : max(0, (float) ($actual['descuento_giftcard'] ?? 0)),
            ':idestatus' => isset($datos['idestatus']) ? (int) $datos['idestatus'] : (int) $actual['idestatus'],
            ':credito_aprobado' => array_key_exists('credito_aprobado', $datos) ? (!empty($datos['credito_aprobado']) ? 1 : 0) : (int) ($actual['credito_aprobado'] ?? 0),
            ':max_cuotas_credito' => array_key_exists('max_cuotas_credito', $datos) ? max(1, (int) $datos['max_cuotas_credito']) : max(1, (int) ($actual['max_cuotas_credito'] ?? 1)),
        ]);
    }

    public static function eliminar(int $id): bool
    {
        $db = Database::conectar();
        $actual = self::obtenerPorId($id);
        if (!$actual) throw new RuntimeException("Cliente #{$id} no encontrado");

        try {
            $stmt = $db->prepare("SELECT COUNT(*) FROM pedidos WHERE cliente_id = :id");
            $stmt->execute([':id' => $id]);
            $pedidos = (int) $stmt->fetchColumn();
            if ($pedidos > 0) {
                $upd = $db->prepare("UPDATE clientes SET idestatus = 2 WHERE id = :id");
                $upd->execute([':id' => $id]);
                return true;
            }
        } catch (Throwable $e) { /* tabla pedidos puede no existir aún */ }

        $del = $db->prepare("DELETE FROM clientes WHERE id = :id");
        return $del->execute([':id' => $id]);
    }

    private static function validar(array $datos, bool $parcial = false): void
    {
        if (!$parcial || array_key_exists('nombre', $datos)) {
            $nombre = trim((string) ($datos['nombre'] ?? ''));
            if ($nombre === '') throw new InvalidArgumentException('El nombre del cliente es obligatorio');
            if (mb_strlen($nombre) > 150) throw new InvalidArgumentException('El nombre del cliente es demasiado largo');
        }
        if (array_key_exists('email', $datos) && trim((string) $datos['email']) !== '') {
            if (!filter_var(trim((string) $datos['email']), FILTER_VALIDATE_EMAIL)) {
                throw new InvalidArgumentException('El email del cliente no es válido');
            }
        }
        if (array_key_exists('idestatus', $datos) && !in_array((int) $datos['idestatus'], [1, 2], true)) {
            throw new InvalidArgumentException('Estatus inválido');
        }
    }

    private static function asegurarCodigoUnico(PDO $db, string $codigo, ?int $ignorarId = null): void
    {
        $sql = "SELECT id FROM clientes WHERE codigo = :codigo";
        $params = [':codigo' => $codigo];
        if ($ignorarId) { $sql .= " AND id <> :id"; $params[':id'] = $ignorarId; }
        $sql .= " LIMIT 1";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        if ($stmt->fetchColumn()) throw new InvalidArgumentException("El código de cliente '{$codigo}' ya está en uso. Usa uno diferente.");
    }

    private static function generarCodigo(PDO $db, ?int $ignorarId = null): string
    {
        $stmt = $db->query("SELECT codigo FROM clientes WHERE codigo REGEXP '^CLI-[0-9]+$'");
        $max = 0;
        foreach ($stmt->fetchAll(PDO::FETCH_COLUMN) as $codigo) {
            if (preg_match('/^CLI-(\d+)$/', (string) $codigo, $m)) {
                $n = (int) $m[1];
                if ($n > $max) $max = $n;
            }
        }
        $n = $max + 1;
        do {
            $candidato = 'CLI-' . str_pad((string) $n, 3, '0', STR_PAD_LEFT);
            $sql = "SELECT id FROM clientes WHERE codigo = :codigo";
            $params = [':codigo' => $candidato];
            if ($ignorarId) { $sql .= " AND id <> :id"; $params[':id'] = $ignorarId; }
            $sql .= " LIMIT 1";
            $check = $db->prepare($sql);
            $check->execute($params);
            $existe = (bool) $check->fetchColumn();
            if (!$existe) return $candidato;
            $n++;
        } while ($n < $max + 10000);

        throw new RuntimeException('No se pudo generar un código de cliente único');
    }

    private static function normalizarCodigo($valor): ?string
    {
        $codigo = trim((string) ($valor ?? ''));
        return $codigo === '' ? null : mb_strtoupper($codigo);
    }

    private static function nuloOVacio($valor): ?string
    {
        $v = trim((string) ($valor ?? ''));
        return $v === '' ? null : $v;
    }

    /**
     * Crea (o vincula) un usuario con rol CLIENTEWEB para el cliente.
     * Se ejecuta al crear clientes desde dashboard/frontend para que
     * el cliente tenga acceso web.
     */
    private static function crearUsuarioWebParaCliente(PDO $db, int $clienteId, array $datos, string $codigo): void
    {
        try {
            $nombre = trim((string) ($datos['nombre'] ?? 'Cliente'));
            $email = trim((string) ($datos['email'] ?? ''));
            $telefono = self::nuloOVacio($datos['telefono'] ?? null);

            if ($email === '') {
                $base = strtolower(preg_replace('/[^a-z0-9]+/i', '.', $codigo));
                $base = trim($base, '.');
                if ($base === '') $base = 'cliente' . $clienteId;
                $email = $base . '@cliente.mias.local';
            } else {
                $email = strtolower($email);
            }

            // Si ya existe usuario con ese email, vincularlo solo si es cuenta web (no staff/superuser).
            $stmt = $db->prepare('SELECT id, is_staff, is_superuser FROM users WHERE email = :email LIMIT 1');
            $stmt->execute([':email' => $email]);
            $uExist = $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
            $userId = 0;
            if ($uExist) {
                $esStaff = ((int) ($uExist['is_staff'] ?? 0) === 1) || ((int) ($uExist['is_superuser'] ?? 0) === 1);
                if ($esStaff) {
                    // No tocar cuentas administrativas.
                    return;
                }
                $userId = (int) ($uExist['id'] ?? 0);
            }

            if ($userId <= 0) {
                $passBase = preg_replace('/\D+/', '', (string) ($telefono ?? ''));
                if (strlen($passBase) < 4) $passBase = $codigo;
                if (strlen($passBase) < 4) $passBase = 'Mias12345';

                $stmt = $db->prepare(
                    'INSERT INTO users (full_name, email, password_hash, telefono, is_active, is_staff, is_superuser)
                     VALUES (:full_name, :email, :password_hash, :telefono, 1, 0, 0)'
                );
                $stmt->execute([
                    ':full_name' => $nombre !== '' ? $nombre : ('Cliente ' . $codigo),
                    ':email' => $email,
                    ':password_hash' => password_hash($passBase, PASSWORD_DEFAULT),
                    ':telefono' => $telefono,
                ]);
                $userId = (int) $db->lastInsertId();
            }

            // Asegurar rol CLIENTEWEB
            $stmtRol = $db->prepare("SELECT id FROM roles WHERE UPPER(name) = 'CLIENTEWEB' LIMIT 1");
            $stmtRol->execute();
            $rolId = (int) ($stmtRol->fetchColumn() ?: 0);
            if ($rolId > 0 && $userId > 0) {
                $stmtUR = $db->prepare('INSERT IGNORE INTO user_roles (user_id, role_id) SELECT :uid, :rid FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM user_roles WHERE user_id = :uid2 AND role_id = :rid2)');
                $stmtUR->execute([':uid' => $userId, ':rid' => $rolId, ':uid2' => $userId, ':rid2' => $rolId]);
            }

            if ($userId > 0) {
                $upd = $db->prepare('UPDATE clientes SET usuario_id = :uid WHERE id = :id');
                $upd->execute([':uid' => $userId, ':id' => $clienteId]);
            }
        } catch (Throwable $e) {
            error_log('[Cliente::crearUsuarioWebParaCliente] ' . $e->getMessage());
        }
    }
}
