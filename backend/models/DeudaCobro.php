<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../core/MigracionDeudasCobros.php';
require_once __DIR__ . '/NotificacionCliente.php';

/**
 * Fuente unica de verdad para deudas y cobros de los pedidos.
 *
 * Cada fila representa una obligacion de pago (una cuota de credito o el pago
 * de contado) y guarda tanto la programacion como los datos del cobro:
 * forma de pago, banco, cedula, titular, referencia, fecha de pago y notas.
 */
class DeudaCobro
{
    private static bool $tablaVerificada = false;

    /** Columnas requeridas por el modulo. */
    private const COLUMNAS = [
        'monto_pagado' => "DECIMAL(18,2) NOT NULL DEFAULT 0.00 AFTER `monto`",
        'banco' => "VARCHAR(100) NULL DEFAULT NULL AFTER `forma_pago`",
        'cedula' => "VARCHAR(30) NULL DEFAULT NULL AFTER `banco`",
        'titular' => "VARCHAR(150) NULL DEFAULT NULL AFTER `cedula`",
        'correo' => "VARCHAR(150) NULL DEFAULT NULL AFTER `titular`",
        'moneda' => "VARCHAR(10) NOT NULL DEFAULT 'USD' AFTER `notas`",
        'tasa_cambio' => "DECIMAL(18,6) NOT NULL DEFAULT 1.000000 AFTER `moneda`",
        'registrado_por' => "INT(11) NULL DEFAULT NULL AFTER `tasa_cambio`",
        'comprobante' => "VARCHAR(255) NULL DEFAULT NULL AFTER `notas`",
    ];

    public static function asegurarTabla(PDO $db): void
    {
        // El esquema ya fue verificado por el bootstrap (una sola vez).
        if (!Database::bootstrapPendiente()) return;
        if (self::$tablaVerificada) return;
        self::$tablaVerificada = true;

        $stmt = $db->prepare("SELECT COUNT(*) FROM information_schema.TABLES
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'deudas_cobros'");
        $stmt->execute();
        $existe = (int) $stmt->fetchColumn() > 0;

        if (!$existe) {
            if (class_exists('MigracionDeudasCobros')) {
                MigracionDeudasCobros::asegurarTabla($db);
                return;
            }
            self::crearTabla($db);
            return;
        }

        // La tabla existe: solo agrega columnas faltantes (sin DDL innecesario).
        foreach (self::COLUMNAS as $columna => $definicion) {
            $stmt = $db->prepare("SELECT COUNT(*) FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'deudas_cobros' AND COLUMN_NAME = :c");
            $stmt->execute([':c' => $columna]);
            if ((int) $stmt->fetchColumn() === 0) {
                try { $db->exec("ALTER TABLE `deudas_cobros` ADD COLUMN `{$columna}` {$definicion}"); }
                catch (Throwable $e) { error_log('[DeudaCobro] ' . $e->getMessage()); }
            }
        }
    }

    private static function crearTabla(PDO $db): void
    {
        $db->exec("CREATE TABLE IF NOT EXISTS deudas_cobros (
            id INT AUTO_INCREMENT PRIMARY KEY,
            pedido_id INT NOT NULL,
            cliente_id INT NOT NULL,
            tipo_pago VARCHAR(20) NOT NULL DEFAULT 'credito',
            cuota_id INT NULL,
            numero_cuota INT NULL,
            monto DECIMAL(18,2) NOT NULL DEFAULT 0,
            monto_pagado DECIMAL(18,2) NOT NULL DEFAULT 0,
            fecha_vencimiento DATE NULL,
            fecha_pago DATE NULL,
            estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
            forma_pago VARCHAR(50) NULL,
            banco VARCHAR(100) NULL,
            cedula VARCHAR(30) NULL,
            titular VARCHAR(150) NULL,
            correo VARCHAR(150) NULL,
            referencia VARCHAR(100) NULL,
            notas TEXT NULL,
            comprobante VARCHAR(255) NULL,
            moneda VARCHAR(10) NOT NULL DEFAULT 'USD',
            tasa_cambio DECIMAL(18,6) NOT NULL DEFAULT 1,
            registrado_por INT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_dc_pedido (pedido_id),
            INDEX idx_dc_cliente (cliente_id),
            INDEX idx_dc_estado (estado),
            INDEX idx_dc_tipo (tipo_pago),
            INDEX idx_dc_vencimiento (fecha_vencimiento)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");
    }

    /**
     * Garantiza que un pedido procesado tenga sus obligaciones en deudas_cobros.
     * No sobrescribe cobros ya registrados.
     */
    public static function sincronizarPedido(int $pedidoId): void
    {
        $db = Database::conectar();
        self::asegurarTabla($db);

        $stmt = $db->prepare("SELECT id, cliente_id, tipo_pago, total, estado, fecha_pedido,
                                     moneda, tasa_cambio, num_cuotas, periodo_dias
                              FROM pedidos WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $pedidoId]);
        $pedido = $stmt->fetch();
        if (!$pedido) return;

        $estado = strtolower((string) ($pedido['estado'] ?? ''));
        if ($estado === 'anulada') {
            $db->prepare("DELETE FROM deudas_cobros
                          WHERE pedido_id = :id AND estado <> 'pagado' AND monto_pagado <= 0")
                ->execute([':id' => $pedidoId]);
            return;
        }

        // Un borrador todavia no genera deuda. Las cuotas de credito se
        // programan en deudas_cobros al guardar el pedido y se conservan.
        // Excepción: conservar registros con datos reportados (ej. pago web pendiente de validación).
        if ($estado !== 'procesada') {
            $db->prepare("DELETE FROM deudas_cobros
                          WHERE pedido_id = :id AND tipo_pago = 'contado' AND estado <> 'pagado' AND monto_pagado <= 0
                            AND (comprobante IS NULL OR comprobante = '')
                            AND (referencia IS NULL OR referencia = '')
                            AND (banco IS NULL OR banco = '')
                            AND (titular IS NULL OR titular = '')
                            AND (cedula IS NULL OR cedula = '')
                            AND (forma_pago IS NULL OR forma_pago = '')
                            AND (notas IS NULL OR notas = '')")
                ->execute([':id' => $pedidoId]);
            return;
        }

        $tipo = ($pedido['tipo_pago'] ?? 'contado') === 'credito' ? 'credito' : 'contado';
        $clienteId = (int) $pedido['cliente_id'];
        $total = (float) $pedido['total'];
        $moneda = (string) ($pedido['moneda'] ?: 'USD');
        $tasa = (float) ($pedido['tasa_cambio'] ?: 1);

        if ($tipo === 'credito') {
            $count = $db->prepare("SELECT COUNT(*) FROM deudas_cobros WHERE pedido_id = :id AND tipo_pago = 'credito'");
            $count->execute([':id' => $pedidoId]);

            if ((int) $count->fetchColumn() === 0) {
                $numCuotas = max(1, (int) ($pedido['num_cuotas'] ?? 1));
                $periodo = max(1, (int) ($pedido['periodo_dias'] ?? 15));
                $fechas = self::calcularFechasCuotas((string) $pedido['fecha_pedido'], $numCuotas, $periodo);
                $montoBase = round($total / $numCuotas, 2);
                $acum = 0.0;
                $ins = $db->prepare("INSERT INTO deudas_cobros
                        (pedido_id, cliente_id, tipo_pago, numero_cuota, monto, monto_pagado,
                         fecha_vencimiento, estado, moneda, tasa_cambio)
                    VALUES
                        (:pid, :cli, 'credito', :n, :monto, 0, :fecha, 'pendiente', :moneda, :tasa)");

                for ($i = 0; $i < $numCuotas; $i++) {
                    $monto = ($i === $numCuotas - 1) ? round(max(0, $total - $acum), 2) : $montoBase;
                    $acum += $monto;
                    $ins->execute([
                        ':pid' => $pedidoId,
                        ':cli' => $clienteId,
                        ':n' => $i + 1,
                        ':monto' => $monto,
                        ':fecha' => $fechas[$i],
                        ':moneda' => $moneda,
                        ':tasa' => $tasa,
                    ]);
                }
            }

            $db->prepare("DELETE FROM deudas_cobros
                          WHERE pedido_id = :id AND tipo_pago = 'contado' AND estado <> 'pagado' AND monto_pagado <= 0")
                ->execute([':id' => $pedidoId]);
            return;
        }

        // Contado: una sola obligacion por el total del pedido.
        $existe = $db->prepare("SELECT id FROM deudas_cobros WHERE pedido_id = :id AND tipo_pago = 'contado' LIMIT 1");
        $existe->execute([':id' => $pedidoId]);
        if (!$existe->fetchColumn()) {
            $db->prepare("INSERT INTO deudas_cobros
                    (pedido_id, cliente_id, tipo_pago, numero_cuota, monto, monto_pagado,
                     fecha_vencimiento, estado, moneda, tasa_cambio)
                VALUES
                    (:pid, :cli, 'contado', 1, :monto, 0, :fecha, 'pendiente', :moneda, :tasa)")
                ->execute([
                    ':pid' => $pedidoId,
                    ':cli' => $clienteId,
                    ':monto' => $total,
                    ':fecha' => substr((string) $pedido['fecha_pedido'], 0, 10) ?: date('Y-m-d'),
                    ':moneda' => $moneda,
                    ':tasa' => $tasa,
                ]);
        }

        $db->prepare("DELETE FROM deudas_cobros
                      WHERE pedido_id = :id AND tipo_pago = 'credito' AND estado <> 'pagado' AND monto_pagado <= 0")
            ->execute([':id' => $pedidoId]);
    }

    public static function listar(array $filtros = []): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);

        $sql = "SELECT dc.*, c.nombre AS cliente_nombre, c.codigo AS cliente_codigo, c.telefono AS cliente_telefono,
                       p.numero_pedido, p.estado AS pedido_estado, p.fecha_pedido, p.moneda,
                       p.modo_tasa AS modo_tasa, p.modo_tasa AS pedido_modo_tasa, p.tasa_cambio AS pedido_tasa_cambio
                FROM deudas_cobros dc
                JOIN clientes c ON c.id = dc.cliente_id
                JOIN pedidos p ON p.id = dc.pedido_id
                WHERE p.estado = 'procesada'";
        $params = [];

        if (!empty($filtros['q'])) {
            $q = '%' . trim((string) $filtros['q']) . '%';
            $sql .= " AND (p.numero_pedido LIKE :q1 OR c.nombre LIKE :q2 OR c.codigo LIKE :q3)";
            $params[':q1'] = $q;
            $params[':q2'] = $q;
            $params[':q3'] = $q;
        }
        if (!empty($filtros['tipo_pago'])) {
            $sql .= " AND dc.tipo_pago = :tipo";
            $params[':tipo'] = $filtros['tipo_pago'];
        }
        if (!empty($filtros['estado'])) {
            if ($filtros['estado'] === 'vencido') {
                $sql .= " AND dc.estado <> 'pagado' AND dc.fecha_vencimiento < CURDATE()";
            } else {
                $sql .= " AND dc.estado = :estado";
                $params[':estado'] = $filtros['estado'];
            }
        }
        if (!empty($filtros['cliente_id'])) {
            $sql .= " AND dc.cliente_id = :cliente_id";
            $params[':cliente_id'] = (int) $filtros['cliente_id'];
        }
        if (!empty($filtros['desde'])) {
            $sql .= " AND dc.fecha_vencimiento >= :desde";
            $params[':desde'] = $filtros['desde'];
        }
        if (!empty($filtros['hasta'])) {
            $sql .= " AND dc.fecha_vencimiento <= :hasta";
            $params[':hasta'] = $filtros['hasta'];
        }

        $sql .= " ORDER BY (dc.estado = 'pendiente') DESC, dc.fecha_vencimiento ASC, dc.id DESC LIMIT 1000";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public static function resumen(array $filtros = []): array
    {
        $rows = self::listar($filtros);
        $hoy = date('Y-m-d');
        $r = [
            'total' => 0,
            'pendiente' => 0,
            'pagado' => 0,
            'vencido' => 0,
            'cantidad_pendiente' => 0,
            'cantidad_pagado' => 0,
            'cantidad_vencido' => 0,
        ];

        foreach ($rows as $x) {
            $monto = (float) $x['monto'];
            $montoPagado = (float) ($x['monto_pagado'] ?? 0);
            $saldo = max(0, $monto - $montoPagado);
            $r['total'] += $monto;
            $r['pagado'] += min($monto, $montoPagado);

            if ($x['estado'] === 'pagado') {
                $r['cantidad_pagado']++;
                continue;
            }

            $r['pendiente'] += $saldo;
            $r['cantidad_pendiente']++;
            if (!empty($x['fecha_vencimiento']) && $x['fecha_vencimiento'] < $hoy) {
                $r['vencido'] += $saldo;
                $r['cantidad_vencido']++;
            }
        }

        foreach (['total', 'pendiente', 'pagado', 'vencido'] as $k) $r[$k] = round($r[$k], 2);
        return $r;
    }

    public static function registrarPago(int $id, array $datos): ?array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);

        $stmt = $db->prepare("SELECT * FROM deudas_cobros WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $dc = $stmt->fetch();
        if (!$dc) return null;

        $estado = strtolower((string) ($datos['estado'] ?? 'pagado'));
        if (!in_array($estado, ['pendiente', 'pagado', 'parcial', 'anulado'], true)) $estado = 'pagado';

        $monto = (float) $dc['monto'];
        $montoPagado = $estado === 'pagado' ? $monto : 0.0;
        if ($estado === 'parcial') {
            $montoPagado = max(0, min($monto, (float) ($datos['monto_pagado'] ?? $dc['monto_pagado'] ?? 0)));
            if ($montoPagado <= 0) $estado = 'pendiente';
            elseif ($montoPagado >= $monto) $estado = 'pagado';
        }
        if ($estado === 'anulado') $montoPagado = 0.0;

        $fechaPago = trim((string) ($datos['fecha_pago'] ?? ''));
        if ($fechaPago === '' && in_array($estado, ['pagado', 'parcial'], true)) $fechaPago = date('Y-m-d');
        if ($fechaPago !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $fechaPago)) $fechaPago = date('Y-m-d');

        $conservarDetalle = !empty($datos['conservar_detalle']);
        $esPendiente = $estado === 'pendiente';
        $limpiarDetalle = $esPendiente && !$conservarDetalle;
        if ($limpiarDetalle) $fechaPago = '';

        // Comprobante (captura): null = conservar existente, '' = quitar, valor = nuevo nombre.
        $comprobanteActual = self::textoOVacio($dc['comprobante'] ?? null);
        $comprobante = $comprobanteActual;
        if (array_key_exists('comprobante', $datos)) {
            $nuevoComp = self::textoOVacio($datos['comprobante'] ?? null);
            $comprobante = $limpiarDetalle ? null : $nuevoComp;
        } elseif ($limpiarDetalle) {
            $comprobante = null;
        }

        $tasaCambio = isset($datos['tasa_cambio']) && is_numeric($datos['tasa_cambio']) ? (float) $datos['tasa_cambio'] : null;
        if ($tasaCambio !== null && $tasaCambio <= 0) $tasaCambio = null;

        $params = [
            ':estado' => $estado,
            ':monto_pagado' => $montoPagado,
            ':forma_pago' => $limpiarDetalle ? null : (self::textoOVacio($datos['forma_pago'] ?? null) ?? self::textoOVacio($dc['forma_pago'] ?? null)),
            ':banco' => $limpiarDetalle ? null : (self::textoOVacio($datos['banco'] ?? null) ?? self::textoOVacio($dc['banco'] ?? null)),
            ':cedula' => $limpiarDetalle ? null : (self::textoOVacio($datos['cedula'] ?? null) ?? self::textoOVacio($dc['cedula'] ?? null)),
            ':titular' => $limpiarDetalle ? null : (self::textoOVacio($datos['titular'] ?? null) ?? self::textoOVacio($dc['titular'] ?? null)),
            ':correo' => $limpiarDetalle ? null : (self::textoOVacio($datos['correo'] ?? null) ?? self::textoOVacio($dc['correo'] ?? null)),
            ':referencia' => $limpiarDetalle ? null : (self::textoOVacio($datos['referencia'] ?? null) ?? self::textoOVacio($dc['referencia'] ?? null)),
            ':notas' => self::textoOVacio($datos['notas'] ?? null) ?? ($conservarDetalle ? self::textoOVacio($dc['notas'] ?? null) : null),
            ':comprobante' => $comprobante,
            ':fecha_pago' => $fechaPago !== '' ? $fechaPago : null,
            ':registrado_por' => isset($datos['usuario_id']) && (int) $datos['usuario_id'] > 0 ? (int) $datos['usuario_id'] : null,
            ':id' => $id,
        ];

        $sql = "UPDATE deudas_cobros SET
                estado = :estado,
                monto_pagado = :monto_pagado,
                forma_pago = :forma_pago,
                banco = :banco,
                cedula = :cedula,
                titular = :titular,
                correo = :correo,
                referencia = :referencia,
                notas = :notas,
                comprobante = :comprobante,
                fecha_pago = :fecha_pago,
                registrado_por = :registrado_por";
        if ($tasaCambio !== null) {
            $sql .= ", tasa_cambio = :tasa_cambio";
            $params[':tasa_cambio'] = $tasaCambio;
        }
        $sql .= " WHERE id = :id";
        $db->prepare($sql)->execute($params);

        $stmt = $db->prepare("SELECT dc.*, c.nombre AS cliente_nombre, p.numero_pedido
                              FROM deudas_cobros dc
                              JOIN clientes c ON c.id = dc.cliente_id
                              JOIN pedidos p ON p.id = dc.pedido_id
                              WHERE dc.id = :id");
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch() ?: null;

        // Notifica al cliente web (si tiene cuenta de tienda) cuando el pago
        // queda confirmado. Un fallo aqui nunca debe romper el registro del pago.
        if ($row) {
            try {
                NotificacionCliente::crearPorPago($row);
            } catch (Throwable $e) {
                error_log('[DeudaCobro][notificacion] ' . $e->getMessage());
            }
        }

        return $row;
    }

    public static function guardarCuotas(int $pedidoId, array $cuotas): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);

        $pedidoStmt = $db->prepare("SELECT * FROM pedidos WHERE id = :id LIMIT 1");
        $pedidoStmt->execute([':id' => $pedidoId]);
        $pedido = $pedidoStmt->fetch();
        if (!$pedido) throw new RuntimeException("Pedido #{$pedidoId} no encontrado");
        if (($pedido['tipo_pago'] ?? 'contado') !== 'credito') {
            throw new RuntimeException('El pedido no es a credito');
        }

        $db->beginTransaction();
        try {
            $existentes = $db->prepare("SELECT * FROM deudas_cobros WHERE pedido_id = :id AND tipo_pago = 'credito'");
            $existentes->execute([':id' => $pedidoId]);
            $porId = [];
            $porNumero = [];
            foreach ($existentes->fetchAll() as $row) {
                $porId[(int) $row['id']] = $row;
                if ($row['numero_cuota'] !== null) $porNumero[(int) $row['numero_cuota']] = $row;
            }

            $vistos = [];
            $ins = $db->prepare("INSERT INTO deudas_cobros
                    (pedido_id, cliente_id, tipo_pago, numero_cuota, monto, monto_pagado,
                     fecha_vencimiento, estado, moneda, tasa_cambio)
                VALUES
                    (:pid, :cli, 'credito', :n, :monto, 0, :fecha, 'pendiente', :moneda, :tasa)");
            $upd = $db->prepare("UPDATE deudas_cobros SET numero_cuota = :n, fecha_vencimiento = :fecha, monto = :monto
                                 WHERE id = :id AND estado = 'pendiente'");

            $n = 0;
            foreach ($cuotas as $c) {
                if (!is_array($c)) continue;
                $n++;
                $numero = (int) ($c['numero_cuota'] ?? $n);
                $fecha = trim((string) ($c['fecha_vencimiento'] ?? ''));
                if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) {
                    throw new InvalidArgumentException("Cuota {$n}: fecha invalida");
                }
                $monto = round(max(0, (float) ($c['monto'] ?? 0)), 2);
                $id = (int) ($c['id'] ?? 0);
                $actual = $id > 0 ? ($porId[$id] ?? null) : ($porNumero[$numero] ?? null);

                if ($actual) {
                    $upd->execute([':n' => $numero, ':fecha' => $fecha, ':monto' => $monto, ':id' => (int) $actual['id']]);
                    $vistos[(int) $actual['id']] = true;
                } else {
                    $ins->execute([
                        ':pid' => $pedidoId,
                        ':cli' => (int) $pedido['cliente_id'],
                        ':n' => $numero,
                        ':monto' => $monto,
                        ':fecha' => $fecha,
                        ':moneda' => (string) ($pedido['moneda'] ?: 'USD'),
                        ':tasa' => (float) ($pedido['tasa_cambio'] ?: 1),
                    ]);
                    $vistos[(int) $db->lastInsertId()] = true;
                }
            }

            // Eliminar solo cuotas pendientes que ya no forman parte de la programacion.
            foreach ($porId as $id => $row) {
                if (isset($vistos[$id])) continue;
                if ($row['estado'] === 'pagado' || (float) ($row['monto_pagado'] ?? 0) > 0) continue;
                $db->prepare("DELETE FROM deudas_cobros WHERE id = :id")->execute([':id' => $id]);
            }

            $db->commit();
        } catch (Throwable $e) {
            if ($db->inTransaction()) $db->rollBack();
            throw $e;
        }

        return self::cuotasPedido($pedidoId);
    }

    public static function listarPedidos(array $filtros = []): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);

        $sql = "SELECT p.id AS pedido_id, p.numero_pedido, p.fecha_pedido, p.estado AS pedido_estado,
                       p.tipo_pago, p.total, p.moneda,
                       c.id AS cliente_id, c.nombre AS cliente_nombre, c.codigo AS cliente_codigo,
                       COUNT(dc.id) AS total_cuotas,
                       SUM(CASE WHEN dc.estado = 'pagado' THEN 1 ELSE 0 END) AS cuotas_pagadas,
                       SUM(CASE WHEN dc.estado <> 'pagado' THEN 1 ELSE 0 END) AS cuotas_pendientes,
                       SUM(CASE WHEN dc.estado <> 'pagado' AND dc.fecha_vencimiento < CURDATE() THEN 1 ELSE 0 END) AS cuotas_vencidas,
                       COALESCE(SUM(CASE WHEN dc.estado <> 'pagado' THEN GREATEST(dc.monto - dc.monto_pagado, 0) ELSE 0 END), 0) AS saldo_pendiente,
                       COALESCE(SUM(CASE WHEN dc.estado = 'pagado' THEN dc.monto ELSE dc.monto_pagado END), 0) AS monto_pagado,
                       CASE WHEN COUNT(dc.id) > 0 AND SUM(CASE WHEN dc.estado <> 'pagado' THEN 1 ELSE 0 END) = 0
                            THEN 'pagado' ELSE 'pendiente' END AS pago_estado,
                       MAX(dc.forma_pago) AS forma_pago,
                       MAX(dc.banco) AS banco,
                       MAX(dc.cedula) AS cedula,
                       MAX(dc.titular) AS titular,
                       MAX(dc.referencia) AS referencia,
                       MAX(dc.fecha_pago) AS fecha_pago,
                       MAX(dc.notas) AS notas
                FROM deudas_cobros dc
                JOIN pedidos p ON p.id = dc.pedido_id
                JOIN clientes c ON c.id = dc.cliente_id
                WHERE p.estado = 'procesada'";
        $params = [];

        if (!empty($filtros['q'])) {
            $q = '%' . trim((string) $filtros['q']) . '%';
            $sql .= " AND (p.numero_pedido LIKE :q1 OR c.nombre LIKE :q2 OR c.codigo LIKE :q3)";
            $params[':q1'] = $q;
            $params[':q2'] = $q;
            $params[':q3'] = $q;
        }
        if (!empty($filtros['tipo_pago'])) {
            $sql .= " AND dc.tipo_pago = :tipo";
            $params[':tipo'] = $filtros['tipo_pago'];
        }
        if (!empty($filtros['cliente_id'])) {
            $sql .= " AND dc.cliente_id = :cliente_id";
            $params[':cliente_id'] = (int) $filtros['cliente_id'];
        }
        if (!empty($filtros['fecha_desde'])) {
            $sql .= " AND p.fecha_pedido >= :fecha_desde";
            $params[':fecha_desde'] = $filtros['fecha_desde'];
        }
        if (!empty($filtros['fecha_hasta'])) {
            $sql .= " AND p.fecha_pedido <= :fecha_hasta";
            $params[':fecha_hasta'] = $filtros['fecha_hasta'];
        }

        $sql .= " GROUP BY p.id, p.numero_pedido, p.fecha_pedido, p.estado, p.tipo_pago, p.total, p.moneda,
                         c.id, c.nombre, c.codigo";

        $estado = $filtros['estado'] ?? '';
        if ($estado === 'pendiente') {
            $sql .= " HAVING cuotas_pendientes > 0 AND cuotas_vencidas = 0";
        } elseif ($estado === 'vencido') {
            $sql .= " HAVING cuotas_vencidas > 0";
        } elseif ($estado === 'pagado') {
            $sql .= " HAVING cuotas_pendientes = 0";
        } elseif ($estado !== 'todos') {
            $sql .= " HAVING cuotas_pendientes > 0";
        }

        $sql .= " ORDER BY p.numero_pedido DESC, p.id DESC LIMIT 500";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public static function cuotasPedido(int $pedidoId): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);

        $stmt = $db->prepare("SELECT dc.*, c.nombre AS cliente_nombre, p.numero_pedido
            FROM deudas_cobros dc
            JOIN clientes c ON c.id = dc.cliente_id
            JOIN pedidos p ON p.id = dc.pedido_id
            WHERE dc.pedido_id = :pid
            ORDER BY dc.numero_cuota ASC, dc.id ASC");
        $stmt->execute([':pid' => $pedidoId]);
        return $stmt->fetchAll();
    }

    public static function resumenPedido(int $pedidoId): array
    {
        $rows = self::cuotasPedido($pedidoId);
        $r = [
            'cuotas_total' => count($rows),
            'cuotas_pagadas' => 0,
            'cuotas_pendientes' => 0,
            'cuotas_vencidas' => 0,
            'monto_total' => 0.0,
            'monto_pagado' => 0.0,
            'saldo_pendiente' => 0.0,
            'pago_estado' => 'pendiente',
        ];
        $hoy = date('Y-m-d');

        foreach ($rows as $row) {
            $monto = (float) $row['monto'];
            $pagado = (float) ($row['monto_pagado'] ?? 0);
            $r['monto_total'] += $monto;
            $r['monto_pagado'] += $row['estado'] === 'pagado' ? $monto : $pagado;

            if ($row['estado'] === 'pagado') {
                $r['cuotas_pagadas']++;
                continue;
            }

            $r['cuotas_pendientes']++;
            $r['saldo_pendiente'] += max(0, $monto - $pagado);
            if (!empty($row['fecha_vencimiento']) && $row['fecha_vencimiento'] < $hoy) $r['cuotas_vencidas']++;
        }

        $r['pago_estado'] = $r['cuotas_total'] > 0 && $r['cuotas_pendientes'] === 0 ? 'pagado' : 'pendiente';
        $r['estado_pago'] = $r['pago_estado']; // alias compat frontend
        foreach (['monto_total', 'monto_pagado', 'saldo_pendiente'] as $k) $r[$k] = round($r[$k], 2);

        // Detalle del ultimo registro con datos (para prellenar confirmacion web / validacion).
        $detalle = null;
        for ($i = count($rows) - 1; $i >= 0; $i--) {
            $row = $rows[$i];
            $tieneDatos = trim((string) ($row['comprobante'] ?? '')) !== ''
                || trim((string) ($row['referencia'] ?? '')) !== ''
                || trim((string) ($row['banco'] ?? '')) !== ''
                || trim((string) ($row['titular'] ?? '')) !== ''
                || trim((string) ($row['cedula'] ?? '')) !== ''
                || trim((string) ($row['forma_pago'] ?? '')) !== ''
                || trim((string) ($row['notas'] ?? '')) !== '';
            if ($tieneDatos) { $detalle = $row; break; }
        }
        if (!$detalle && !empty($rows)) $detalle = $rows[count($rows) - 1];
        if ($detalle) {
            $r['forma_pago'] = (string) ($detalle['forma_pago'] ?? '');
            $r['banco'] = (string) ($detalle['banco'] ?? '');
            $r['referencia'] = (string) ($detalle['referencia'] ?? '');
            $r['cedula'] = (string) ($detalle['cedula'] ?? '');
            $r['titular'] = (string) ($detalle['titular'] ?? '');
            $r['correo'] = (string) ($detalle['correo'] ?? '');
            $r['fecha_pago'] = (string) ($detalle['fecha_pago'] ?? '');
            $r['notas'] = (string) ($detalle['notas'] ?? '');
            $r['comprobante'] = (string) ($detalle['comprobante'] ?? '');
            $r['monto_reportado'] = (float) ($detalle['monto_pagado'] ?? 0);
            $r['estado_registro'] = (string) ($detalle['estado'] ?? '');
        }
        return $r;
    }

    public static function sincronizarTodo(): int
    {
        $db = Database::conectar();
        self::asegurarTabla($db);

        $ids = $db->query("SELECT p.id FROM pedidos p
                WHERE p.estado = 'procesada'
                  AND NOT EXISTS (SELECT 1 FROM deudas_cobros dc WHERE dc.pedido_id = p.id)
                ORDER BY p.id DESC LIMIT 2000")
            ->fetchAll(PDO::FETCH_COLUMN);
        foreach ($ids as $id) self::sincronizarPedido((int) $id);
        return count($ids);
    }

    private static function calcularFechasCuotas(string $baseFecha, int $numCuotas, int $periodoDias): array
    {
        $numCuotas = max(1, $numCuotas);
        $periodoDias = max(1, $periodoDias);
        $base = new DateTime($baseFecha ?: date('Y-m-d'));
        $dia = (int) $base->format('j');
        $primera = clone $base;
        if ($dia <= 15) {
            $primera->setDate((int) $base->format('Y'), (int) $base->format('m'), 15);
        } else {
            $ultimo = (int) $base->format('t');
            $primera->setDate((int) $base->format('Y'), (int) $base->format('m'), min(30, $ultimo));
        }
        if ($primera < $base) $primera->modify('+15 days');

        $fechas = [];
        for ($i = 0; $i < $numCuotas; $i++) {
            $f = clone $primera;
            if ($i > 0) $f->modify('+' . ($i * $periodoDias) . ' days');
            $fechas[] = $f->format('Y-m-d');
        }
        return $fechas;
    }

    private static function textoOVacio($valor): ?string
    {
        if (is_array($valor)) return null;
        $texto = trim((string) ($valor ?? ''));
        return $texto === '' ? null : $texto;
    }
}
