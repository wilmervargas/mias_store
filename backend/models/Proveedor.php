<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';

class Proveedor
{
    public static function obtenerTodos(array $filtros = []): array
    {
        $db = Database::conectar();
        $sql = "SELECT p.*,
                       (SELECT COUNT(*) FROM compras c WHERE c.proveedor_id = p.id) AS total_compras
                FROM proveedores p
                WHERE 1 = 1";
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
        $stmt = $db->prepare("SELECT * FROM proveedores WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $fila = $stmt->fetch();
        return $fila ?: null;
    }

    public static function crear(array $datos): int
    {
        $db = Database::conectar();
        self::validar($datos);

        $codigo = self::normalizarCodigo($datos['codigo'] ?? null);
        if ($codigo === null) $codigo = self::generarCodigo($db);
        self::asegurarCodigoUnico($db, $codigo);

        $stmt = $db->prepare(
            "INSERT INTO proveedores (codigo, nombre, rif, telefono, email, direccion, contacto, observaciones, idestatus)
             VALUES (:codigo, :nombre, :rif, :telefono, :email, :direccion, :contacto, :observaciones, :idestatus)"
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
            ':idestatus' => isset($datos['idestatus']) ? (int) $datos['idestatus'] : 1,
        ]);
        return (int) $db->lastInsertId();
    }

    public static function actualizar(int $id, array $datos): bool
    {
        $db = Database::conectar();
        $actual = self::obtenerPorId($id);
        if (!$actual) throw new RuntimeException("Proveedor #{$id} no encontrado");

        self::validar($datos, true);
        $codigo = array_key_exists('codigo', $datos) ? self::normalizarCodigo($datos['codigo']) : $actual['codigo'];
        if ($codigo === null) $codigo = self::generarCodigo($db, $id);
        self::asegurarCodigoUnico($db, $codigo, $id);

        $stmt = $db->prepare(
            "UPDATE proveedores SET
                codigo = :codigo, nombre = :nombre, rif = :rif, telefono = :telefono,
                email = :email, direccion = :direccion, contacto = :contacto,
                observaciones = :observaciones, idestatus = :idestatus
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
            ':idestatus' => isset($datos['idestatus']) ? (int) $datos['idestatus'] : (int) $actual['idestatus'],
        ]);
    }

    public static function eliminar(int $id): bool
    {
        $db = Database::conectar();
        $actual = self::obtenerPorId($id);
        if (!$actual) throw new RuntimeException("Proveedor #{$id} no encontrado");

        $stmt = $db->prepare("SELECT COUNT(*) FROM compras WHERE proveedor_id = :id");
        $stmt->execute([':id' => $id]);
        $compras = (int) $stmt->fetchColumn();
        if ($compras > 0) {
            $upd = $db->prepare("UPDATE proveedores SET idestatus = 2 WHERE id = :id");
            $upd->execute([':id' => $id]);
            return true;
        }

        $del = $db->prepare("DELETE FROM proveedores WHERE id = :id");
        return $del->execute([':id' => $id]);
    }

    private static function validar(array $datos, bool $parcial = false): void
    {
        if (!$parcial || array_key_exists('nombre', $datos)) {
            $nombre = trim((string) ($datos['nombre'] ?? ''));
            if ($nombre === '') throw new InvalidArgumentException('El nombre del proveedor es obligatorio');
            if (mb_strlen($nombre) > 150) throw new InvalidArgumentException('El nombre del proveedor es demasiado largo');
        }
        if (array_key_exists('email', $datos) && trim((string) $datos['email']) !== '') {
            if (!filter_var(trim((string) $datos['email']), FILTER_VALIDATE_EMAIL)) {
                throw new InvalidArgumentException('El email del proveedor no es válido');
            }
        }
        if (array_key_exists('idestatus', $datos) && !in_array((int) $datos['idestatus'], [1, 2], true)) {
            throw new InvalidArgumentException('Estatus inválido');
        }
    }

    private static function asegurarCodigoUnico(PDO $db, string $codigo, ?int $ignorarId = null): void
    {
        $sql = "SELECT id FROM proveedores WHERE codigo = :codigo";
        $params = [':codigo' => $codigo];
        if ($ignorarId) { $sql .= " AND id <> :id"; $params[':id'] = $ignorarId; }
        $sql .= " LIMIT 1";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        if ($stmt->fetchColumn()) throw new InvalidArgumentException("El código de proveedor '{$codigo}' ya está en uso. Usa uno diferente.");
    }

    private static function generarCodigo(PDO $db, ?int $ignorarId = null): string
    {
        $stmt = $db->query("SELECT codigo FROM proveedores WHERE codigo REGEXP '^PROV-[0-9]+$'");
        $max = 0;
        foreach ($stmt->fetchAll(PDO::FETCH_COLUMN) as $codigo) {
            if (preg_match('/^PROV-(\d+)$/', (string) $codigo, $m)) {
                $n = (int) $m[1];
                if ($n > $max) $max = $n;
            }
        }
        $n = $max + 1;
        do {
            $candidato = 'PROV-' . str_pad((string) $n, 3, '0', STR_PAD_LEFT);
            $sql = "SELECT id FROM proveedores WHERE codigo = :codigo";
            $params = [':codigo' => $candidato];
            if ($ignorarId) { $sql .= " AND id <> :id"; $params[':id'] = $ignorarId; }
            $sql .= " LIMIT 1";
            $check = $db->prepare($sql);
            $check->execute($params);
            $existe = (bool) $check->fetchColumn();
            if (!$existe) return $candidato;
            $n++;
        } while ($n < $max + 10000);

        throw new RuntimeException('No se pudo generar un código de proveedor único');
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
}
