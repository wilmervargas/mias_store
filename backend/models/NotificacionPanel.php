<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/Empresa.php';

/**
 * Notificaciones internas para el panel (admin/vendedores).
 * Se usan para avisar eventos como el registro de un nuevo cliente web.
 */
class NotificacionPanel
{
    private static bool $tablaVerificada = false;

    public static function asegurarTabla(PDO $db): void
    {
        if (self::$tablaVerificada) return;
        self::$tablaVerificada = true;

        $db->exec("CREATE TABLE IF NOT EXISTS notificaciones_panel (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT,
            tipo VARCHAR(40) NOT NULL DEFAULT 'info',
            titulo VARCHAR(160) NOT NULL DEFAULT '',
            mensaje TEXT NOT NULL,
            data_json TEXT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            KEY idx_np_tipo (tipo),
            KEY idx_np_created (created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");

        $db->exec("CREATE TABLE IF NOT EXISTS notificaciones_panel_lecturas (
            notificacion_id INT UNSIGNED NOT NULL,
            usuario_id INT UNSIGNED NOT NULL,
            leida_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (notificacion_id, usuario_id),
            KEY idx_npl_usuario (usuario_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");

        // Columna para asociar cada notificacion con un pedido/cobranza.
        // Se crea en instalaciones existentes que aun no la tienen.
        try {
            $col = $db->query("SHOW COLUMNS FROM notificaciones_panel LIKE 'pedido_id'")->fetch();
            if (!$col) {
                $db->exec("ALTER TABLE notificaciones_panel ADD COLUMN pedido_id INT UNSIGNED NULL AFTER data_json");
                $db->exec("ALTER TABLE notificaciones_panel ADD KEY idx_np_pedido (pedido_id)");

                // Rellenar la columna en avisos viejos que ya guardaban pedido_id en data_json.
                $viejas = $db->query("SELECT id, data_json FROM notificaciones_panel
                                      WHERE pedido_id IS NULL AND data_json LIKE '%pedido_id%'")->fetchAll() ?: [];
                $upd = $db->prepare("UPDATE notificaciones_panel SET pedido_id = :pid WHERE id = :id");
                foreach ($viejas as $fila) {
                    $datos = json_decode((string) ($fila['data_json'] ?? ''), true);
                    $pid = is_array($datos) ? (int) ($datos['pedido_id'] ?? 0) : 0;
                    if ($pid > 0) $upd->execute([':pid' => $pid, ':id' => (int) $fila['id']]);
                }
            }
        } catch (Throwable $e) {
            error_log('[NotificacionPanel][migracion_pedido_id] ' . $e->getMessage());
        }
    }

    public static function crear(string $tipo, string $titulo, string $mensaje, array $data = []): ?array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $pedidoId = (int) ($data['pedido_id'] ?? 0);
        $stmt = $db->prepare("INSERT INTO notificaciones_panel (tipo, titulo, mensaje, data_json, pedido_id)
                              VALUES (:tipo, :titulo, :mensaje, :data_json, :pedido_id)");
        $stmt->execute([
            ':tipo' => $tipo,
            ':titulo' => $titulo,
            ':mensaje' => $mensaje,
            ':data_json' => $data ? json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE) : null,
            ':pedido_id' => $pedidoId > 0 ? $pedidoId : null,
        ]);
        $id = (int) $db->lastInsertId();
        return self::obtener($id);
    }

    public static function obtener(int $id): ?array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->prepare("SELECT id, tipo, titulo, mensaje, data_json, pedido_id, created_at FROM notificaciones_panel WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        if (!$row) return null;
        return self::normalizar($row);
    }

    public static function listarNoLeidas(int $usuarioId, int $limite = 10): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        if ($usuarioId <= 0) return ['items' => [], 'total' => 0];
        $limite = max(1, min(30, $limite));

        $stmt = $db->prepare("SELECT n.id, n.tipo, n.titulo, n.mensaje, n.data_json, n.created_at
                              FROM notificaciones_panel n
                              LEFT JOIN notificaciones_panel_lecturas l
                                ON l.notificacion_id = n.id AND l.usuario_id = :uid
                              WHERE l.notificacion_id IS NULL
                              ORDER BY n.id DESC
                              LIMIT {$limite}");
        $stmt->execute([':uid' => $usuarioId]);
        $items = array_map([self::class, 'normalizar'], $stmt->fetchAll() ?: []);

        $totalStmt = $db->prepare("SELECT COUNT(*)
                                   FROM notificaciones_panel n
                                   LEFT JOIN notificaciones_panel_lecturas l
                                     ON l.notificacion_id = n.id AND l.usuario_id = :uid
                                   WHERE l.notificacion_id IS NULL");
        $totalStmt->execute([':uid' => $usuarioId]);

        return ['items' => $items, 'total' => (int) $totalStmt->fetchColumn()];
    }

    public static function listarHistorial(int $usuarioId, int $limite = 30): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        if ($usuarioId <= 0) return ['items' => [], 'total' => 0];
        $limite = max(1, min(100, $limite));

        $stmt = $db->prepare("SELECT n.id, n.tipo, n.titulo, n.mensaje, n.data_json, n.created_at,
                                     CASE WHEN l.notificacion_id IS NULL THEN 0 ELSE 1 END AS leida
                              FROM notificaciones_panel n
                              LEFT JOIN notificaciones_panel_lecturas l
                                ON l.notificacion_id = n.id AND l.usuario_id = :uid
                              ORDER BY n.id DESC
                              LIMIT {$limite}");
        $stmt->execute([':uid' => $usuarioId]);
        $items = array_map([self::class, 'normalizar'], $stmt->fetchAll() ?: []);

        $total = (int) $db->query("SELECT COUNT(*) FROM notificaciones_panel")->fetchColumn();
        return ['items' => $items, 'total' => $total];
    }

    public static function marcarLeida(int $id, int $usuarioId): bool
    {
        if ($id <= 0 || $usuarioId <= 0) return false;
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->prepare("INSERT IGNORE INTO notificaciones_panel_lecturas (notificacion_id, usuario_id, leida_at)
                              VALUES (:id, :uid, NOW())");
        $stmt->execute([':id' => $id, ':uid' => $usuarioId]);
        return true;
    }

    public static function marcarTodas(int $usuarioId): int
    {
        if ($usuarioId <= 0) return 0;
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->prepare("INSERT IGNORE INTO notificaciones_panel_lecturas (notificacion_id, usuario_id, leida_at)
                              SELECT n.id, :uid, NOW()
                              FROM notificaciones_panel n
                              LEFT JOIN notificaciones_panel_lecturas l
                                ON l.notificacion_id = n.id AND l.usuario_id = :uid2
                              WHERE l.notificacion_id IS NULL");
        $stmt->execute([':uid' => $usuarioId, ':uid2' => $usuarioId]);
        return $stmt->rowCount();
    }

    /** Historial de notificaciones de un pedido/cobranza, con estado leida por usuario. */
    public static function listarPorPedido(int $usuarioId, int $pedidoId, int $limite = 100): array
    {
        if ($pedidoId <= 0) return ['items' => [], 'total' => 0, 'pendientes' => 0];
        $db = Database::conectar();
        self::asegurarTabla($db);
        $limite = max(1, min(200, $limite));

        $stmt = $db->prepare("SELECT n.id, n.tipo, n.titulo, n.mensaje, n.data_json, n.pedido_id, n.created_at,
                                     CASE WHEN l.notificacion_id IS NULL THEN 0 ELSE 1 END AS leida
                              FROM notificaciones_panel n
                              LEFT JOIN notificaciones_panel_lecturas l
                                ON l.notificacion_id = n.id AND l.usuario_id = :uid
                              WHERE n.pedido_id = :pid
                              ORDER BY n.id DESC
                              LIMIT {$limite}");
        $stmt->execute([':uid' => $usuarioId, ':pid' => $pedidoId]);
        $items = array_map([self::class, 'normalizar'], $stmt->fetchAll() ?: []);

        $totalStmt = $db->prepare("SELECT COUNT(*) FROM notificaciones_panel WHERE pedido_id = :pid");
        $totalStmt->execute([':pid' => $pedidoId]);

        $pendStmt = $db->prepare("SELECT COUNT(*)
                                  FROM notificaciones_panel n
                                  LEFT JOIN notificaciones_panel_lecturas l
                                    ON l.notificacion_id = n.id AND l.usuario_id = :uid
                                  WHERE n.pedido_id = :pid AND l.notificacion_id IS NULL");
        $pendStmt->execute([':uid' => $usuarioId, ':pid' => $pedidoId]);

        return [
            'items' => $items,
            'total' => (int) $totalStmt->fetchColumn(),
            'pendientes' => (int) $pendStmt->fetchColumn(),
        ];
    }

    /**
     * Cantidad de notificaciones sin leer por pedido.
     * Devuelve un mapa { pedido_id: cantidad }.
     */
    public static function pendientesPorPedido(int $usuarioId, array $pedidoIds = []): array
    {
        if ($usuarioId <= 0) return [];
        $db = Database::conectar();
        self::asegurarTabla($db);

        $ids = array_values(array_unique(array_filter(
            array_map('intval', $pedidoIds),
            static fn($v) => $v > 0
        )));

        $params = [':uid' => $usuarioId];
        $where = 'n.pedido_id IS NOT NULL';
        if ($ids) {
            $marcas = [];
            foreach ($ids as $i => $id) {
                $marca = ':p' . $i;
                $marcas[] = $marca;
                $params[$marca] = $id;
            }
            $where .= ' AND n.pedido_id IN (' . implode(', ', $marcas) . ')';
        }

        $stmt = $db->prepare("SELECT n.pedido_id, COUNT(*) AS total
                              FROM notificaciones_panel n
                              LEFT JOIN notificaciones_panel_lecturas l
                                ON l.notificacion_id = n.id AND l.usuario_id = :uid
                              WHERE {$where} AND l.notificacion_id IS NULL
                              GROUP BY n.pedido_id");
        $stmt->execute($params);

        $out = [];
        foreach ($stmt->fetchAll() ?: [] as $row) {
            $pid = (int) ($row['pedido_id'] ?? 0);
            if ($pid > 0) $out[(string) $pid] = (int) ($row['total'] ?? 0);
        }
        return $out;
    }

    /** Marca como leidas todas las notificaciones de un pedido para un usuario. */
    public static function marcarLeidasPorPedido(int $usuarioId, int $pedidoId): int
    {
        if ($usuarioId <= 0 || $pedidoId <= 0) return 0;
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->prepare("INSERT IGNORE INTO notificaciones_panel_lecturas (notificacion_id, usuario_id, leida_at)
                              SELECT n.id, :uid, NOW()
                              FROM notificaciones_panel n
                              LEFT JOIN notificaciones_panel_lecturas l
                                ON l.notificacion_id = n.id AND l.usuario_id = :uid2
                              WHERE n.pedido_id = :pid AND l.notificacion_id IS NULL");
        $stmt->execute([':uid' => $usuarioId, ':uid2' => $usuarioId, ':pid' => $pedidoId]);
        return $stmt->rowCount();
    }

    /** Teléfonos destino para alertas operativas: staff/admin activos + empresa. */
    public static function telefonosDestinatariosStaff(): array
    {
        $db = Database::conectar();
        $telefonos = [];

        try {
            $stmt = $db->query("SELECT u.id, u.telefono, u.is_superuser, u.is_staff, u.is_active
                                FROM users u
                                WHERE u.is_active = 1 AND (u.is_staff = 1 OR u.is_superuser = 1)");
            $rows = $stmt->fetchAll() ?: [];
            foreach ($rows as $u) {
                $uid = (int) ($u['id'] ?? 0);
                if ($uid <= 0) continue;
                $rolStmt = $db->prepare("SELECT r.name FROM user_roles ur INNER JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = :id");
                $rolStmt->execute([':id' => $uid]);
                $roles = array_map('strtoupper', array_map('strval', $rolStmt->fetchAll(PDO::FETCH_COLUMN) ?: []));
                if ($roles && count($roles) === 1 && $roles[0] === 'CLIENTEWEB') continue;
                $tel = trim((string) ($u['telefono'] ?? ''));
                if ($tel !== '') $telefonos[] = $tel;
            }
        } catch (Throwable $e) {
            // best-effort
        }

        try {
            $emp = Empresa::obtener();
            foreach (($emp['telefonos'] ?? []) as $t) {
                $t = trim((string) $t);
                if ($t !== '') $telefonos[] = $t;
            }
            $wa = trim((string) ($emp['whatsapp'] ?? ''));
            if ($wa !== '') $telefonos[] = $wa;
        } catch (Throwable $e) {
            // best-effort
        }

        $out = [];
        $seen = [];
        foreach ($telefonos as $tel) {
            $norm = preg_replace('/\D+/', '', $tel) ?? '';
            if ($norm === '') continue;
            if (strlen($norm) === 11 && str_starts_with($norm, '0')) {
                $norm = '58' . substr($norm, 1);
            } elseif (strlen($norm) === 10 && preg_match('/^4\d{9}$/', $norm)) {
                $norm = '58' . $norm;
            }
            if (isset($seen[$norm])) continue;
            $seen[$norm] = true;
            $out[] = $norm;
        }
        return $out;
    }

    private static function normalizar(array $row): array
    {
        $row['id'] = (int) ($row['id'] ?? 0);
        $data = [];
        if (!empty($row['data_json'])) {
            $decoded = json_decode((string) $row['data_json'], true);
            if (is_array($decoded)) $data = $decoded;
        }
        $row['data'] = $data;
        $row['pedido_id'] = (int) ($row['pedido_id'] ?? ($data['pedido_id'] ?? 0));
        unset($row['data_json']);
        return $row;
    }
}
