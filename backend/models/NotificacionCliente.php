<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/Empresa.php';

/**
 * Notificaciones internas para clientes de la tienda web (rol CLIENTEWEB).
 *
 * Se crean cuando el dashboard confirma un pago. La nota conserva el mismo
 * contenido que el mensaje de WhatsApp de confirmacion, para que la tienda
 * pueda mostrarlo con estilos propios en el frontend.
 */
class NotificacionCliente
{
    private static bool $tablaVerificada = false;

    public static function asegurarTabla(PDO $db): void
    {
        if (self::$tablaVerificada) return;
        self::$tablaVerificada = true;

        $db->exec("CREATE TABLE IF NOT EXISTS notificaciones_cliente (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT,
            usuario_id INT UNSIGNED DEFAULT NULL,
            cliente_id INT UNSIGNED NOT NULL,
            pedido_id INT UNSIGNED DEFAULT NULL,
            tipo VARCHAR(40) NOT NULL DEFAULT 'pago',
            titulo VARCHAR(160) NOT NULL DEFAULT '',
            mensaje TEXT NOT NULL,
            leida TINYINT(1) NOT NULL DEFAULT 0,
            leida_at DATETIME NULL DEFAULT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            KEY idx_notif_usuario (usuario_id, leida),
            KEY idx_notif_pedido (pedido_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");
    }

    /**
     * Crea (o actualiza) la notificacion de pago para el cliente web dueno
     * del pedido. No hace nada si el cliente no tiene cuenta de tienda.
     */
    public static function crearPorPago(array $deuda): ?array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);

        $pedidoId = (int) ($deuda['pedido_id'] ?? 0);
        if ($pedidoId <= 0) return null;

        $stmt = $db->prepare("SELECT p.*, c.nombre AS cliente_nombre,
                                     c.usuario_id AS cliente_usuario_id,
                                     c.email AS cliente_email
                              FROM pedidos p
                              JOIN clientes c ON c.id = p.cliente_id
                              WHERE p.id = :id LIMIT 1");
        $stmt->execute([':id' => $pedidoId]);
        $pedido = $stmt->fetch();
        if (!$pedido) return null;

        $usuarioId = (int) ($pedido['cliente_usuario_id'] ?? 0);
        if ($usuarioId <= 0) return null; // Cliente sin cuenta de tienda: no aplica.
        $clienteId = (int) ($pedido['cliente_id'] ?? 0);

        $estado = strtolower((string) ($deuda['estado'] ?? ''));
        if (!in_array($estado, ['pagado', 'parcial'], true)) return null;
        $titulo = $estado === 'parcial' ? 'Pago parcial registrado' : 'Pago confirmado';
        $mensaje = self::mensajePago($pedido, $deuda);

        // Reutiliza una notificacion no leida del mismo pedido para no duplicar.
        $buscar = $db->prepare("SELECT id FROM notificaciones_cliente
                                WHERE usuario_id = :uid AND pedido_id = :pid AND tipo = 'pago' AND leida = 0
                                ORDER BY id DESC LIMIT 1");
        $buscar->execute([':uid' => $usuarioId, ':pid' => $pedidoId]);
        $existente = (int) ($buscar->fetchColumn() ?: 0);

        if ($existente > 0) {
            $db->prepare("UPDATE notificaciones_cliente
                          SET titulo = :titulo, mensaje = :mensaje, created_at = CURRENT_TIMESTAMP
                          WHERE id = :id")
                ->execute([':titulo' => $titulo, ':mensaje' => $mensaje, ':id' => $existente]);
            return self::obtener($existente);
        }

        $db->prepare("INSERT INTO notificaciones_cliente
                        (usuario_id, cliente_id, pedido_id, tipo, titulo, mensaje, leida)
                      VALUES (:uid, :cid, :pid, 'pago', :titulo, :mensaje, 0)")
            ->execute([
                ':uid' => $usuarioId,
                ':cid' => $clienteId,
                ':pid' => $pedidoId,
                ':titulo' => $titulo,
                ':mensaje' => $mensaje,
            ]);

        return self::obtener((int) $db->lastInsertId());
    }

    public static function listarNoLeidas(int $usuarioId, int $limite = 8): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        if ($usuarioId <= 0) return ['items' => [], 'total' => 0];

        $limite = max(1, min(30, $limite));
        $stmt = $db->prepare("SELECT id, pedido_id, tipo, titulo, mensaje, created_at
                              FROM notificaciones_cliente
                              WHERE usuario_id = :uid AND leida = 0
                              ORDER BY id DESC LIMIT {$limite}");
        $stmt->execute([':uid' => $usuarioId]);
        $items = $stmt->fetchAll() ?: [];
        foreach ($items as &$item) {
            $item['id'] = (int) $item['id'];
            $item['pedido_id'] = $item['pedido_id'] !== null ? (int) $item['pedido_id'] : null;
        }
        unset($item);

        $totalStmt = $db->prepare("SELECT COUNT(*) FROM notificaciones_cliente WHERE usuario_id = :uid AND leida = 0");
        $totalStmt->execute([':uid' => $usuarioId]);

        return ['items' => $items, 'total' => (int) $totalStmt->fetchColumn()];
    }

    public static function marcarLeida(int $id, int $usuarioId): bool
    {
        if ($id <= 0 || $usuarioId <= 0) return false;
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->prepare("UPDATE notificaciones_cliente
                              SET leida = 1, leida_at = NOW()
                              WHERE id = :id AND usuario_id = :uid");
        $stmt->execute([':id' => $id, ':uid' => $usuarioId]);
        return $stmt->rowCount() > 0;
    }

    public static function marcarTodas(int $usuarioId): int
    {
        if ($usuarioId <= 0) return 0;
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->prepare("UPDATE notificaciones_cliente
                              SET leida = 1, leida_at = NOW()
                              WHERE usuario_id = :uid AND leida = 0");
        $stmt->execute([':uid' => $usuarioId]);
        return $stmt->rowCount();
    }

    /** Historial completo de mensajes/notificaciones de un pedido del cliente. */
    public static function listarPorPedido(int $usuarioId, int $pedidoId, int $limite = 30): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        if ($usuarioId <= 0 || $pedidoId <= 0) return [];

        $limite = max(1, min(100, $limite));
        $stmt = $db->prepare("SELECT id, pedido_id, tipo, titulo, mensaje, leida, created_at, leida_at
                              FROM notificaciones_cliente
                              WHERE usuario_id = :uid AND pedido_id = :pid
                              ORDER BY id DESC LIMIT {$limite}");
        $stmt->execute([':uid' => $usuarioId, ':pid' => $pedidoId]);
        $items = $stmt->fetchAll() ?: [];
        foreach ($items as &$item) {
            $item['id'] = (int) $item['id'];
            $item['pedido_id'] = $item['pedido_id'] !== null ? (int) $item['pedido_id'] : null;
            $item['leida'] = (int) ($item['leida'] ?? 0);
        }
        unset($item);
        return $items;
    }

    /** Historial de mensajes de un pedido (vista staff/dashboard). */
    public static function listarPorPedidoId(int $pedidoId, int $limite = 30): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        if ($pedidoId <= 0) return [];

        $limite = max(1, min(100, $limite));
        $stmt = $db->prepare("SELECT id, pedido_id, tipo, titulo, mensaje, leida, created_at, leida_at
                              FROM notificaciones_cliente
                              WHERE pedido_id = :pid
                              ORDER BY id DESC LIMIT {$limite}");
        $stmt->execute([':pid' => $pedidoId]);
        $items = $stmt->fetchAll() ?: [];
        foreach ($items as &$item) {
            $item['id'] = (int) $item['id'];
            $item['pedido_id'] = $item['pedido_id'] !== null ? (int) $item['pedido_id'] : null;
            $item['leida'] = (int) ($item['leida'] ?? 0);
        }
        unset($item);
        return $items;
    }

    private static function obtener(int $id): ?array
    {
        $db = Database::conectar();
        $stmt = $db->prepare("SELECT id, pedido_id, tipo, titulo, mensaje, created_at
                              FROM notificaciones_cliente WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        if (!$row) return null;
        $row['id'] = (int) $row['id'];
        $row['pedido_id'] = $row['pedido_id'] !== null ? (int) $row['pedido_id'] : null;
        return $row;
    }

    /** Construye la misma nota que se envia por WhatsApp al confirmar el pago. */
    private static function mensajePago(array $pedido, array $deuda): string
    {
        $empresa = Empresa::obtener();
        $nombreEmpresa = trim((string) ($empresa['nombre_comercial'] ?? ''));
        if ($nombreEmpresa === '') $nombreEmpresa = trim((string) ($empresa['razon_social'] ?? ''));
        if ($nombreEmpresa === '') $nombreEmpresa = 'Nuestra empresa';

        $cliente = trim((string) ($pedido['cliente_nombre'] ?? ''));
        if ($cliente === '') $cliente = 'cliente';

        $numero = trim((string) ($pedido['numero_pedido'] ?? ''));
        if ($numero === '') $numero = (string) ($pedido['id'] ?? '-');
        $factura = trim((string) ($pedido['factura_numero'] ?? ''));
        if ($factura === '') $factura = '-';

        $tipoPago = strtolower((string) ($pedido['tipo_pago'] ?? 'contado')) === 'credito' ? 'Credito' : 'Contado';
        $tipoEntrega = trim((string) ($pedido['tipo_entrega'] ?? ''));
        if ($tipoEntrega === '') $tipoEntrega = !empty($pedido['es_delivery']) ? 'Delivery Pago' : 'Local';

        $totalUsd = (float) ($pedido['total'] ?? 0);
        $tasa = self::resolverTasa($deuda, $pedido);

        $lineas = [
            "*{$nombreEmpresa}*",
            '',
            "Hola *{$cliente}*,",
            'Le confirmamos que ya registramos su pago. Gracias por su pago!',
            '',
            '*Datos del pedido:*',
            "- *Cliente:* {$cliente}",
            "- *Pedido:* {$numero}",
            "- *Factura:* {$factura}",
            '- *Fecha:* ' . self::fmtFecha((string) ($pedido['fecha_pedido'] ?? '')),
            "- *Tipo de pago:* {$tipoPago}",
            "- *Tipo de entrega:* {$tipoEntrega}",
            '- *Monto pagado:* ' . self::fmtUsd($totalUsd),
        ];

        if ($tasa > 0) {
            $lineas[] = '- *Monto en Bs:* ' . self::fmtBs($totalUsd * $tasa);
        }

        $lineas[] = '';
        $lineas[] = '*Detalle del pago:*';
        if (!empty($deuda['fecha_pago'])) {
            $lineas[] = '- *Fecha de pago:* ' . self::fmtFecha((string) $deuda['fecha_pago']);
        }
        foreach ([
            'forma_pago' => 'Forma de pago',
            'banco' => 'Banco',
            'referencia' => 'Referencia',
            'cedula' => 'CI/RIF',
            'titular' => 'Titular',
            'correo' => 'Correo',
            'notas' => 'Notas',
        ] as $campo => $etiqueta) {
            $valor = trim((string) ($deuda[$campo] ?? ''));
            if ($valor !== '') $lineas[] = "- *{$etiqueta}:* {$valor}";
        }

        $lineas[] = '';
        $lineas[] = 'Quedamos atentos para cualquier consulta.';

        return implode("\n", $lineas);
    }

    private static function resolverTasa(array $deuda, array $pedido): float
    {
        $nota = (string) ($deuda['notas'] ?? '');
        if (preg_match('/Monto Bs:.*\((.+):\s*([0-9][0-9.\,]*)\)\s*(?:\|.*)?$/i', $nota, $m)) {
            $tasa = (float) str_replace(',', '.', str_replace('.', '', (string) $m[2]));
            if ($tasa > 0) return $tasa;
        }

        $tasa = (float) ($deuda['tasa_cambio'] ?? 0);
        if ($tasa <= 0) $tasa = (float) ($pedido['tasa_cambio'] ?? 0);
        return $tasa > 0 ? $tasa : 0.0;
    }

    private static function fmtUsd(float $valor): string
    {
        return 'USD ' . number_format($valor, 2, ',', '.');
    }

    private static function fmtBs(float $valor): string
    {
        return 'Bs ' . number_format($valor, 2, ',', '.');
    }

    private static function fmtFecha(string $valor): string
    {
        $s = substr(trim($valor), 0, 10);
        if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $s, $m)) {
            return "{$m[3]}/{$m[2]}/{$m[1]}";
        }
        return trim($valor) !== '' ? trim($valor) : '-';
    }
}
