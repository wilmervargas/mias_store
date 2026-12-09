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
    }

    public static function crear(string $tipo, string $titulo, string $mensaje, array $data = []): ?array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->prepare("INSERT INTO notificaciones_panel (tipo, titulo, mensaje, data_json)
                              VALUES (:tipo, :titulo, :mensaje, :data_json)");
        $stmt->execute([
            ':tipo' => $tipo,
            ':titulo' => $titulo,
            ':mensaje' => $mensaje,
            ':data_json' => $data ? json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE) : null,
        ]);
        $id = (int) $db->lastInsertId();
        return self::obtener($id);
    }

    public static function obtener(int $id): ?array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->prepare("SELECT id, tipo, titulo, mensaje, data_json, created_at FROM notificaciones_panel WHERE id = :id LIMIT 1");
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
        unset($row['data_json']);
        return $row;
    }
}
