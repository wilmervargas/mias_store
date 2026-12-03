<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/Inventario.php';

class Pedido
{
    public static function obtenerTodas(array $filtros = []): array
    {
        $db = Database::conectar();
        $sql = "SELECT c.*,
                       p.nombre AS cliente_nombre, p.rif AS cliente_rif,
                       a.nombre AS almacen_nombre, a.codigo AS almacen_codigo,
                       u.ruta_nombre AS ubicacion_nombre, u.codigo AS ubicacion_codigo,
                       uc.full_name AS usuario_nombre,
                       (SELECT COUNT(*) FROM pedido_detalle cd WHERE cd.pedido_id = c.id) AS total_items,
                       (SELECT COALESCE(SUM(cd.cantidad),0) FROM pedido_detalle cd WHERE cd.pedido_id = c.id) AS total_cantidad,
                       (SELECT COUNT(*) FROM pedido_cuotas pc WHERE pc.pedido_id = c.id) AS cuotas_total,
                       (SELECT COUNT(*) FROM pedido_cuotas pc WHERE pc.pedido_id = c.id AND pc.estado = 'pagado') AS cuotas_pagadas,
                       (SELECT COUNT(*) FROM pedido_cuotas pc WHERE pc.pedido_id = c.id AND pc.estado = 'pendiente' AND pc.fecha_vencimiento < CURDATE()) AS cuotas_vencidas
                FROM pedidos c
                JOIN clientes p ON p.id = c.cliente_id
                LEFT JOIN almacenes a ON a.id = c.almacen_id
                LEFT JOIN ubicaciones u ON u.id = c.ubicacion_id
                LEFT JOIN users uc ON uc.id = c.usuario_id
                WHERE 1 = 1";
        $params = [];

        if (!empty($filtros['q'])) {
            $q = '%' . trim((string) $filtros['q']) . '%';
            $sql .= " AND (c.numero_pedido LIKE :q1 OR c.factura_numero LIKE :q2 OR p.nombre LIKE :q3)";
            $params[':q1'] = $q; $params[':q2'] = $q; $params[':q3'] = $q;
        }
        if (!empty($filtros['estado'])) {
            $sql .= " AND c.estado = :estado";
            $params[':estado'] = trim((string) $filtros['estado']);
        }
        if (!empty($filtros['cliente_id'])) {
            $sql .= " AND c.cliente_id = :cliente_id";
            $params[':cliente_id'] = (int) $filtros['cliente_id'];
        }
        if (!empty($filtros['desde'])) {
            $sql .= " AND c.fecha_pedido >= :desde";
            $params[':desde'] = $filtros['desde'];
        }
        if (!empty($filtros['hasta'])) {
            $sql .= " AND c.fecha_pedido <= :hasta";
            $params[':hasta'] = $filtros['hasta'];
        }

        $sql .= " ORDER BY c.id DESC LIMIT 500";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public static function obtenerPorId(int $id): ?array
    {
        $db = Database::conectar();
        $stmt = $db->prepare(
            "SELECT c.*,
                    p.nombre AS cliente_nombre, p.rif AS cliente_rif,
                    a.nombre AS almacen_nombre, a.codigo AS almacen_codigo,
                    u.ruta_nombre AS ubicacion_nombre, u.codigo AS ubicacion_codigo,
                    uc.full_name AS usuario_nombre,
                    up.full_name AS procesado_por_nombre,
                    ua.full_name AS anulado_por_nombre
             FROM pedidos c
             JOIN clientes p ON p.id = c.cliente_id
             LEFT JOIN almacenes a ON a.id = c.almacen_id
             LEFT JOIN ubicaciones u ON u.id = c.ubicacion_id
             LEFT JOIN users uc ON uc.id = c.usuario_id
             LEFT JOIN users up ON up.id = c.procesado_por
             LEFT JOIN users ua ON ua.id = c.anulado_por
             WHERE c.id = :id LIMIT 1"
        );
        $stmt->execute([':id' => $id]);
        $pedido = $stmt->fetch();
        if (!$pedido) return null;
        $pedido['detalle'] = self::obtenerDetalle($id);
        $pedido['cuotas'] = self::obtenerCuotas($id);
        return $pedido;
    }

    public static function obtenerDetalle(int $pedidoId): array
    {
        $db = Database::conectar();
        $stmt = $db->prepare(
            "SELECT cd.*,
                    pd.id AS detalle_id,
                    pd.producto_id AS producto_cabecera_id,
                    p.nombre AS producto_nombre,
                    COALESCE(NULLIF(pd.sku,''), p.sku_base) AS sku_base,
                    COALESCE(NULLIF(p.codigo_producto,''), NULLIF(pd.codigo_detalle,''), pd.sku) AS codigo_producto,
                    pd.codigo_detalle,
                    p.imagen AS producto_imagen,
                    COALESCE(NULLIF(pd.stock,0), p.stock, 0) AS producto_stock,
                    c.nombre AS color, c.codigo_hex AS color_hex,
                    t.nombre AS talla, m.nombre AS marca,
                    a.nombre AS almacen_nombre, a.codigo AS almacen_codigo,
                    u.ruta_nombre AS ubicacion_nombre, u.codigo AS ubicacion_codigo
             FROM pedido_detalle cd
             LEFT JOIN producto_detalles pd ON pd.id = cd.producto_id
             LEFT JOIN productos p ON p.id = COALESCE(pd.producto_id, cd.producto_id)
             LEFT JOIN colores c ON c.id = pd.idcolor
             LEFT JOIN tallas t ON t.id = pd.idtalla
             LEFT JOIN marcas m ON m.id = p.idmarca
             LEFT JOIN almacenes a ON a.id = cd.almacen_id
             LEFT JOIN ubicaciones u ON u.id = cd.ubicacion_id
             WHERE cd.pedido_id = :id
             ORDER BY cd.id ASC"
        );
        $stmt->execute([':id' => $pedidoId]);
        return $stmt->fetchAll();
    }

    public static function crear(array $datos, int $usuarioId = 0): int
    {
        $db = Database::conectar();
        $db->beginTransaction();
        try {
            $enc = self::validarEncabezado($db, $datos);
            $detalle = self::validarDetalle($db, $datos['detalle'] ?? []);
            $totales = self::calcularTotales($detalle, $datos['descuento'] ?? 0, 0, $datos['igtf_tasa'] ?? 0);
            $numero = self::normalizarNumeroCompra($datos['numero_pedido'] ?? null);
            if ($numero === null) $numero = self::generarNumero($db);
            self::asegurarNumeroUnico($db, $numero);

            $stmt = $db->prepare(
                "INSERT INTO pedidos
                    (numero_pedido, cliente_id, factura_numero, fecha_factura, fecha_pedido, almacen_id, ubicacion_id,
                     subtotal, descuento, iva_tasa, iva_monto, igtf_tasa, igtf_monto, total, estado, tipo_pago, forma_pago, pago_detalle, num_cuotas, periodo_dias, observaciones, usuario_id, moneda, tasa_cambio, modo_tasa)
                 VALUES
                    (:numero, :cliente_id, :factura, :fecha_factura, :fecha, :almacen_id, :ubicacion_id,
                     :subtotal, :descuento, :iva_tasa, :iva_monto, :igtf_tasa, :igtf_monto, :total, 'borrador', :tipo_pago, :forma_pago, :pago_detalle, :num_cuotas, :periodo_dias, :obs, :usuario_id, :moneda, :tasa_cambio, :modo_tasa)"
            );
            $stmt->execute([
                ':numero' => $numero,
                ':cliente_id' => $enc['cliente_id'],
                ':factura' => $enc['factura_numero'],
                ':fecha_factura' => $enc['fecha_factura'],
                ':fecha' => $enc['fecha_pedido'],
                ':almacen_id' => $enc['almacen_id'],
                ':ubicacion_id' => $enc['ubicacion_id'],
                ':subtotal' => $totales['subtotal'],
                ':descuento' => $totales['descuento'],
                ':iva_tasa' => $totales['iva_tasa'],
                ':iva_monto' => $totales['iva_monto'],
                ':igtf_tasa' => $totales['igtf_tasa'],
                ':igtf_monto' => $totales['igtf_monto'],
                ':total' => $totales['total'],
                ':tipo_pago' => $enc['tipo_pago'],
                ':forma_pago' => $enc['forma_pago'],
                ':pago_detalle' => $enc['pago_detalle'],
                ':num_cuotas' => $enc['num_cuotas'],
                ':periodo_dias' => $enc['periodo_dias'],
                ':obs' => $enc['observaciones'],
                ':usuario_id' => $usuarioId > 0 ? $usuarioId : null,
                ':moneda' => $enc['moneda'],
                ':tasa_cambio' => $enc['tasa_cambio'],
                ':modo_tasa' => $enc['modo_tasa'],
            ]);
            $pedidoId = (int) $db->lastInsertId();
            self::reemplazarDetalle($db, $pedidoId, $detalle);
            self::sincronizarCuotas($db, $pedidoId, $enc['tipo_pago'], (float) $totales['total'], (int) ($enc['num_cuotas'] ?? 2), (int) ($enc['periodo_dias'] ?? 15), $enc['fecha_pedido'], $datos['cuotas'] ?? null);

            $db->commit();
            return $pedidoId;
        } catch (Throwable $e) {
            if ($db->inTransaction()) $db->rollBack();
            throw $e;
        }
    }

    public static function actualizar(int $id, array $datos): bool
    {
        $db = Database::conectar();
        $db->beginTransaction();
        try {
            $actual = self::obtenerPorId($id);
            if (!$actual) throw new RuntimeException("Pedido #{$id} no encontrado");
            if ($actual['estado'] !== 'borrador') {
                throw new RuntimeException('Solo se pueden editar pedidos en borrador');
            }

            $enc = self::validarEncabezado($db, $datos, $actual);
            $detalle = self::validarDetalle($db, $datos['detalle'] ?? []);
            $totales = self::calcularTotales(
                $detalle,
                $datos['descuento'] ?? $actual['descuento'],
                0,
                $datos['igtf_tasa'] ?? $actual['igtf_tasa'] ?? 0
            );

            $numero = array_key_exists('numero_pedido', $datos)
                ? self::normalizarNumeroCompra($datos['numero_pedido'])
                : (self::normalizarNumeroCompra($actual['numero_pedido'] ?? null));
            if ($numero === null) $numero = self::generarNumero($db);
            self::asegurarNumeroUnico($db, $numero, $id);

            $stmt = $db->prepare(
                "UPDATE pedidos SET
                    numero_pedido = :numero_pedido,
                    cliente_id = :cliente_id, factura_numero = :factura, fecha_factura = :fecha_factura, fecha_pedido = :fecha,
                    almacen_id = :almacen_id, ubicacion_id = :ubicacion_id,
                    subtotal = :subtotal, descuento = :descuento,
                    iva_tasa = :iva_tasa, iva_monto = :iva_monto,
                    igtf_tasa = :igtf_tasa, igtf_monto = :igtf_monto,
                    total = :total, tipo_pago = :tipo_pago, forma_pago = :forma_pago, pago_detalle = :pago_detalle,
                    num_cuotas = :num_cuotas, periodo_dias = :periodo_dias, observaciones = :obs,
                    moneda = :moneda, tasa_cambio = :tasa_cambio, modo_tasa = :modo_tasa
                 WHERE id = :id AND estado = 'borrador'"
            );
            $stmt->execute([
                ':id' => $id,
                ':numero_pedido' => $numero,
                ':cliente_id' => $enc['cliente_id'],
                ':factura' => $enc['factura_numero'],
                ':fecha_factura' => $enc['fecha_factura'],
                ':fecha' => $enc['fecha_pedido'],
                ':almacen_id' => $enc['almacen_id'],
                ':ubicacion_id' => $enc['ubicacion_id'],
                ':subtotal' => $totales['subtotal'],
                ':descuento' => $totales['descuento'],
                ':iva_tasa' => $totales['iva_tasa'],
                ':iva_monto' => $totales['iva_monto'],
                ':igtf_tasa' => $totales['igtf_tasa'],
                ':igtf_monto' => $totales['igtf_monto'],
                ':total' => $totales['total'],
                ':tipo_pago' => $enc['tipo_pago'],
                ':forma_pago' => $enc['forma_pago'],
                ':pago_detalle' => $enc['pago_detalle'],
                ':num_cuotas' => $enc['num_cuotas'],
                ':periodo_dias' => $enc['periodo_dias'],
                ':obs' => $enc['observaciones'],
                ':moneda' => $enc['moneda'],
                ':tasa_cambio' => $enc['tasa_cambio'],
                ':modo_tasa' => $enc['modo_tasa'],
            ]);

            self::reemplazarDetalle($db, $id, $detalle);
            self::sincronizarCuotas($db, $id, $enc['tipo_pago'], (float) $totales['total'], (int) ($enc['num_cuotas'] ?? 2), (int) ($enc['periodo_dias'] ?? 15), $enc['fecha_pedido'], $datos['cuotas'] ?? null);
            $db->commit();
            return true;
        } catch (Throwable $e) {
            if ($db->inTransaction()) $db->rollBack();
            throw $e;
        }
    }

    public static function procesar(int $id, int $usuarioId = 0): array
    {
        $db = Database::conectar();
        $db->beginTransaction();
        try {
            $pedido = self::obtenerPorIdForUpdate($db, $id);
            if (!$pedido) throw new RuntimeException("Pedido #{$id} no encontrado");
            if ($pedido['estado'] !== 'borrador') {
                throw new RuntimeException('Solo se pueden procesar pedidos en borrador');
            }

            $detalle = self::obtenerDetalle($id);
            if (!$detalle) throw new InvalidArgumentException('El pedido debe tener al menos un producto para procesarse');

            $movimientos = [];
            foreach ($detalle as $linea) {
                $productoId = (int) $linea['producto_id'];
                $cantidad = (int) $linea['cantidad'];
                if ($cantidad <= 0) throw new InvalidArgumentException('Cantidad inválida en detalle de pedido');

                $almacenLinea = (int) ($linea['almacen_id'] ?? $pedido['almacen_id'] ?? 0);
                $ubicacionLinea = !empty($linea['ubicacion_id']) ? (int) $linea['ubicacion_id'] : (!empty($pedido['ubicacion_id']) ? (int) $pedido['ubicacion_id'] : null);
                if ($almacenLinea <= 0) throw new RuntimeException('Falta almacén en una línea del pedido');
                if ($ubicacionLinea === null) $ubicacionLinea = Inventario::ubicacionDefault($almacenLinea);
                if ($ubicacionLinea === null) throw new RuntimeException('El almacén seleccionado no tiene ubicaciones');
                if (Inventario::almacenDeUbicacion($ubicacionLinea) !== $almacenLinea) throw new RuntimeException('La ubicación no pertenece al almacén de la línea');

                $movId = Inventario::registrar([
                    'tipo' => 'venta',
                    'producto_id' => $productoId,
                    'cantidad' => $cantidad,
                    'almacen_origen_id' => $almacenLinea,
                    'ubicacion_origen_id' => $ubicacionLinea,
                    'costo_unitario' => $linea['costo_unitario'],
                    'referencia' => $pedido['numero_pedido'] . ($pedido['factura_numero'] ? ' / FAC ' . $pedido['factura_numero'] : ''),
                    'motivo' => 'Procesamiento de pedido',
                    'concepto' => 'pedido',
                    'usuario_id' => $usuarioId > 0 ? $usuarioId : null,
                    'origen_tipo' => 'pedido',
                    'origen_id' => $id,
                ]);
                $movimientos[] = $movId;
            }

            $stmt = $db->prepare(
                "UPDATE pedidos SET estado = 'procesada', procesado_por = :usuario, procesado_at = NOW(),
                        fecha_despacho = COALESCE(fecha_despacho, NOW())
                 WHERE id = :id AND estado = 'borrador'"
            );
            $stmt->execute([
                ':usuario' => $usuarioId > 0 ? $usuarioId : null,
                ':id' => $id,
            ]);

            $db->commit();
            return ['pedido_id' => $id, 'estado' => 'procesada', 'movimientos' => $movimientos];
        } catch (Throwable $e) {
            if ($db->inTransaction()) $db->rollBack();
            throw $e;
        }
    }

    public static function revertir(int $id, int $usuarioId = 0, string $motivo = ''): array
    {
        $db = Database::conectar();
        $db->beginTransaction();
        try {
            $pedido = self::obtenerPorIdForUpdate($db, $id);
            if (!$pedido) throw new RuntimeException("Pedido #{$id} no encontrado");

            $estado = $pedido['estado'];
            if (!in_array($estado, ['borrador', 'procesada'], true)) {
                throw new RuntimeException('Solo se pueden revertir pedidos en borrador o procesados');
            }

            $motivo = trim($motivo);
            if ($estado === 'procesada' && $motivo === '') {
                throw new InvalidArgumentException('El motivo es obligatorio para revertir un pedido procesado');
            }

            $movimientos = [];
            if ($estado === 'procesada') {
                $detalle = self::obtenerDetalle($id);
                foreach ($detalle as $linea) {
                    $almacenLinea = (int) ($linea['almacen_id'] ?? $pedido['almacen_id'] ?? 0);
                    $ubicacionLinea = !empty($linea['ubicacion_id']) ? (int) $linea['ubicacion_id'] : (!empty($pedido['ubicacion_id']) ? (int) $pedido['ubicacion_id'] : Inventario::ubicacionDefault($almacenLinea));
                    if ($almacenLinea <= 0 || $ubicacionLinea === null) throw new RuntimeException('No se pudo determinar almacén/ubicación para revertir una línea');
                    $movId = Inventario::registrar([
                        'tipo' => 'entrada',
                        'producto_id' => (int) $linea['producto_id'],
                        'cantidad' => (int) $linea['cantidad'],
                        'almacen_destino_id' => $almacenLinea,
                        'ubicacion_destino_id' => $ubicacionLinea,
                        'costo_unitario' => $linea['costo_unitario'],
                        'referencia' => $pedido['numero_pedido'] . ' REV',
                        'motivo' => $motivo !== '' ? $motivo : 'Reversión de pedido',
                        'concepto' => 'reversion_pedido',
                        'usuario_id' => $usuarioId > 0 ? $usuarioId : null,
                        'origen_tipo' => 'pedido_reversion',
                        'origen_id' => $id,
                    ]);
                    $movimientos[] = $movId;
                }
            }

            $stmt = $db->prepare(
                "UPDATE pedidos SET estado = 'anulada', motivo_anulacion = :motivo, anulado_por = :usuario, anulado_at = NOW()
                 WHERE id = :id AND estado IN ('borrador','procesada')"
            );
            $stmt->execute([
                ':motivo' => $motivo !== '' ? $motivo : 'Reversión de borrador',
                ':usuario' => $usuarioId > 0 ? $usuarioId : null,
                ':id' => $id,
            ]);

            $db->commit();
            return ['pedido_id' => $id, 'estado' => 'anulada', 'movimientos' => $movimientos];
        } catch (Throwable $e) {
            if ($db->inTransaction()) $db->rollBack();
            throw $e;
        }
    }

    public static function eliminar(int $id): bool
    {
        $db = Database::conectar();
        $pedido = self::obtenerPorId($id);
        if (!$pedido) throw new RuntimeException("Pedido #{$id} no encontrado");
        if ($pedido['estado'] === 'procesada') {
            throw new RuntimeException('No se puede eliminar un pedido procesado; debes revertirlo');
        }
        $stmt = $db->prepare("DELETE FROM pedidos WHERE id = :id AND estado IN ('borrador','anulada')");
        return $stmt->execute([':id' => $id]);
    }

    private static function obtenerPorIdForUpdate(PDO $db, int $id): ?array
    {
        $stmt = $db->prepare("SELECT * FROM pedidos WHERE id = :id FOR UPDATE");
        $stmt->execute([':id' => $id]);
        $fila = $stmt->fetch();
        return $fila ?: null;
    }

    private static function validarEncabezado(PDO $db, array $datos, ?array $actual = null): array
    {
        $clienteId = (int) ($datos['cliente_id'] ?? $actual['cliente_id'] ?? 0);
        $fecha = trim((string) ($datos['fecha_pedido'] ?? $actual['fecha_pedido'] ?? date('Y-m-d')));
        $factura = self::nuloOVacio($datos['factura_numero'] ?? $actual['factura_numero'] ?? null);
        $fechaFactura = self::nuloOVacio($datos['fecha_factura'] ?? $actual['fecha_factura'] ?? null);
        $obs = self::nuloOVacio($datos['observaciones'] ?? $actual['observaciones'] ?? null);
        $tipoPago = strtolower(trim((string) ($datos['tipo_pago'] ?? $actual['tipo_pago'] ?? 'contado')));
        if (!in_array($tipoPago, ['contado', 'credito'], true)) $tipoPago = 'contado';
        $formaPago = self::nuloOVacio($datos['forma_pago'] ?? $actual['forma_pago'] ?? null);
        $pagoDetalle = $datos['pago_detalle'] ?? $actual['pago_detalle'] ?? null;
        if (is_array($pagoDetalle)) $pagoDetalle = json_encode($pagoDetalle, JSON_UNESCAPED_UNICODE);
        $pagoDetalle = self::nuloOVacio($pagoDetalle);
        $numCuotas = isset($datos['num_cuotas']) ? max(1, (int) $datos['num_cuotas']) : (isset($actual['num_cuotas']) ? max(1, (int) $actual['num_cuotas']) : 2);
        $periodoDias = isset($datos['periodo_dias']) ? max(1, (int) $datos['periodo_dias']) : (isset($actual['periodo_dias']) ? max(1, (int) $actual['periodo_dias']) : 15);

        if ($clienteId <= 0) throw new InvalidArgumentException('El cliente es obligatorio');
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) throw new InvalidArgumentException('La fecha de pedido es inválida');
        if ($fechaFactura !== null && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $fechaFactura)) throw new InvalidArgumentException('La fecha de factura es inválida');

        $stmt = $db->prepare("SELECT id, idestatus FROM clientes WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $clienteId]);
        $prov = $stmt->fetch();
        if (!$prov) throw new InvalidArgumentException('El cliente seleccionado no existe');
        if ((int) $prov['idestatus'] !== 1) throw new InvalidArgumentException('El cliente seleccionado está inactivo');

        $moneda = strtoupper(trim((string) ($datos['moneda'] ?? $actual['moneda'] ?? 'USD')));
        $monedasPermitidas = ['USD', 'EUR', 'USDT', 'AJU'];
        if (!in_array($moneda, $monedasPermitidas, true)) $moneda = 'USD';
        $tasaCambio = (float) ($datos['tasa_cambio'] ?? $actual['tasa_cambio'] ?? 1);
        if ($tasaCambio <= 0) $tasaCambio = 1.0;
        $modoTasa = strtolower(trim((string) ($datos['modo_tasa'] ?? $actual['modo_tasa'] ?? 'ajuste')));
        $modosPermitidos = ['usd_bcv', 'eur_bcv', 'usdt', 'ajuste'];
        if (!in_array($modoTasa, $modosPermitidos, true)) $modoTasa = 'ajuste';

        return [
            'cliente_id' => $clienteId,
            'almacen_id' => null,
            'ubicacion_id' => null,
            'fecha_pedido' => $fecha,
            'factura_numero' => $factura,
            'fecha_factura' => $fechaFactura,
            'observaciones' => $obs,
            'tipo_pago' => $tipoPago,
            'forma_pago' => $tipoPago === 'contado' ? $formaPago : null,
            'pago_detalle' => $tipoPago === 'contado' ? $pagoDetalle : null,
            'num_cuotas' => $tipoPago === 'credito' ? $numCuotas : null,
            'periodo_dias' => $tipoPago === 'credito' ? $periodoDias : null,
            'moneda' => $moneda,
            'tasa_cambio' => round($tasaCambio, 6),
            'modo_tasa' => $modoTasa,
        ];
    }

    private static function validarDetalle(PDO $db, array $detalle): array
    {
        if (!is_array($detalle)) throw new InvalidArgumentException('El detalle de pedido es inválido');
        $out = [];
        $vistos = [];
        foreach ($detalle as $i => $linea) {
            if (!is_array($linea)) continue;
            $productoId = (int) ($linea['producto_id'] ?? 0);
            $cantidad = (int) ($linea['cantidad'] ?? 0);
            $costo = (float) ($linea['costo_unitario'] ?? 0);
            $descuento = (float) ($linea['descuento'] ?? 0);
            $almacenId = (int) ($linea['almacen_id'] ?? 0);
            $ubicacionId = array_key_exists('ubicacion_id', $linea) ? $linea['ubicacion_id'] : null;
            $ubicacionId = ($ubicacionId === '' || $ubicacionId === null) ? null : (int) $ubicacionId;
            if ($productoId <= 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": producto inválido");
            if ($cantidad <= 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": la cantidad debe ser mayor a 0");
            if ($costo < 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el costo no puede ser negativo");
            if ($descuento < 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el descuento no puede ser negativo");
            if ($almacenId <= 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": selecciona un almacén");
            if (isset($vistos[$productoId])) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el producto ya fue agregado");
            $vistos[$productoId] = true;

            $stmt = $db->prepare("SELECT d.id, d.idestatus, p.nombre FROM producto_detalles d JOIN productos p ON p.id=d.producto_id WHERE d.id = :id LIMIT 1");
            $stmt->execute([':id' => $productoId]);
            $prod = $stmt->fetch();
            if (!$prod) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el producto no existe");

            $stmtA = $db->prepare("SELECT id FROM almacenes WHERE id = :id AND idestatus = 1 LIMIT 1");
            $stmtA->execute([':id' => $almacenId]);
            if (!$stmtA->fetchColumn()) throw new InvalidArgumentException("Línea " . ($i + 1) . ": almacén inválido o inactivo");

            if ($ubicacionId !== null) {
                $stmtU = $db->prepare("SELECT id FROM ubicaciones WHERE id = :id AND almacen_id = :a LIMIT 1");
                $stmtU->execute([':id' => $ubicacionId, ':a' => $almacenId]);
                if (!$stmtU->fetchColumn()) throw new InvalidArgumentException("Línea " . ($i + 1) . ": la ubicación no pertenece al almacén");
            } else {
                $ubicacionId = Inventario::ubicacionDefault($almacenId);
            }
            if ($ubicacionId === null) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el almacén no tiene ubicaciones");

            $importe = ($cantidad * $costo) - $descuento;
            if ($importe < 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el importe no puede ser negativo");

            $precio = isset($linea['precio']) && $linea['precio'] !== '' ? (float) $linea['precio'] : null;
            if ($precio !== null && $precio < 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el precio no puede ser negativo");
            $out[] = [
                'producto_id' => $productoId,
                'almacen_id' => $almacenId,
                'ubicacion_id' => $ubicacionId,
                'cantidad' => $cantidad,
                'costo_unitario' => round($costo, 2),
                'precio' => $precio !== null ? round($precio, 2) : null,
                'descuento' => round($descuento, 2),
                'importe' => round($importe, 2),
                'lote' => self::nuloOVacio($linea['lote'] ?? null),
                'fecha_vencimiento' => self::nuloOVacio($linea['fecha_vencimiento'] ?? null),
            ];
        }
        return $out;
    }

    private static function calcularTotales(array $detalle, $descuentoGeneral = 0, $ivaTasa = 0, $igtfTasa = 0): array
    {
        $subtotal = 0.0;
        foreach ($detalle as $l) $subtotal += (float) $l['importe'];
        $desc = max(0.0, (float) $descuentoGeneral);
        $base = max(0.0, $subtotal - $desc);
        $ivaTasa = max(0.0, min(100.0, (float) $ivaTasa));
        $igtfTasa = max(0.0, min(100.0, (float) $igtfTasa));
        $ivaMonto = round($base * ($ivaTasa / 100), 2);
        $igtfMonto = round($base * ($igtfTasa / 100), 2);
        $total = max(0.0, round($base + $ivaMonto + $igtfMonto, 2));
        return [
            'subtotal' => round($subtotal, 2),
            'descuento' => round($desc, 2),
            'iva_tasa' => round($ivaTasa, 2),
            'iva_monto' => $ivaMonto,
            'igtf_tasa' => round($igtfTasa, 2),
            'igtf_monto' => $igtfMonto,
            'total' => $total,
        ];
    }

    private static function reemplazarDetalle(PDO $db, int $pedidoId, array $detalle): void
    {
        $del = $db->prepare("DELETE FROM pedido_detalle WHERE pedido_id = :id");
        $del->execute([':id' => $pedidoId]);
        $ins = $db->prepare(
            "INSERT INTO pedido_detalle (pedido_id, producto_id, almacen_id, ubicacion_id, cantidad, costo_unitario, precio, descuento, importe, lote, fecha_vencimiento)
             VALUES (:pedido_id, :producto_id, :almacen_id, :ubicacion_id, :cantidad, :costo, :precio, :descuento, :importe, :lote, :fv)"
        );
        foreach ($detalle as $l) {
            $ins->execute([
                ':pedido_id' => $pedidoId,
                ':producto_id' => $l['producto_id'],
                ':almacen_id' => $l['almacen_id'],
                ':ubicacion_id' => $l['ubicacion_id'],
                ':cantidad' => $l['cantidad'],
                ':costo' => $l['costo_unitario'],
                ':precio' => $l['precio'] ?? null,
                ':descuento' => $l['descuento'],
                ':importe' => $l['importe'],
                ':lote' => $l['lote'],
                ':fv' => $l['fecha_vencimiento'],
            ]);
        }
    }

    private static function normalizarNumeroCompra($valor): ?string
    {
        $numero = trim((string) ($valor ?? ''));
        if ($numero === '') return null;
        $numero = mb_strtoupper($numero);
        if (mb_strlen($numero) > 30) throw new InvalidArgumentException('El número de orden de pedido es demasiado largo');
        return $numero;
    }

    private static function asegurarNumeroUnico(PDO $db, string $numero, ?int $ignorarId = null): void
    {
        $sql = "SELECT id FROM pedidos WHERE numero_pedido = :n";
        $params = [':n' => $numero];
        if ($ignorarId) { $sql .= " AND id <> :id"; $params[':id'] = $ignorarId; }
        $sql .= " LIMIT 1";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        if ($stmt->fetchColumn()) {
            throw new InvalidArgumentException("El número de orden de pedido '{$numero}' ya está en uso. Usa uno diferente.");
        }
    }

    private static function generarNumero(PDO $db): string
    {
        $stmt = $db->query("SELECT MAX(id) FROM pedidos");
        $next = ((int) $stmt->fetchColumn()) + 1;
        for ($i = 0; $i < 20; $i++) {
            $numero = 'PED-' . str_pad((string) ($next + $i), 6, '0', STR_PAD_LEFT);
            $check = $db->prepare("SELECT id FROM pedidos WHERE numero_pedido = :n LIMIT 1");
            $check->execute([':n' => $numero]);
            if (!$check->fetchColumn()) return $numero;
        }
        return 'PED-' . date('YmdHis');
    }

    private static function nuloOVacio($valor): ?string
    {
        $v = trim((string) ($valor ?? ''));
        return $v === '' ? null : $v;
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
        if ($primera < $base) {
            $primera->modify('+15 days');
        }
        $fechas = [];
        for ($i = 0; $i < $numCuotas; $i++) {
            $f = clone $primera;
            if ($i > 0) $f->modify('+' . ($i * $periodoDias) . ' days');
            $fechas[] = $f->format('Y-m-d');
        }
        return $fechas;
    }

    private static function sincronizarCuotas(PDO $db, int $pedidoId, string $tipoPago, float $total, int $numCuotas, int $periodoDias, string $baseFecha, ?array $cuotasManuales = null): void
    {
        $del = $db->prepare("DELETE FROM pedido_cuotas WHERE pedido_id = :id");
        $del->execute([':id' => $pedidoId]);
        if ($tipoPago !== 'credito') return;

        if (is_array($cuotasManuales) && count($cuotasManuales) > 0) {
            $ins = $db->prepare("INSERT INTO pedido_cuotas (pedido_id, numero_cuota, fecha_vencimiento, monto, estado, forma_pago, referencia, fecha_pago, notas) VALUES (:pid,:n,:fecha,:monto,:estado,:forma_pago,:referencia,:fecha_pago,:notas)");
            $n = 0;
            foreach ($cuotasManuales as $c) {
                if (!is_array($c)) continue;
                $n++;
                $fecha = trim((string) ($c['fecha_vencimiento'] ?? ''));
                if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) throw new InvalidArgumentException("Cuota {$n}: fecha inválida");
                $monto = round(max(0, (float) ($c['monto'] ?? 0)), 2);
                $estado = in_array(($c['estado'] ?? 'pendiente'), ['pendiente','pagado'], true) ? $c['estado'] : 'pendiente';
                $ins->execute([
                    ':pid' => $pedidoId,
                    ':n' => (int) ($c['numero_cuota'] ?? $n),
                    ':fecha' => $fecha,
                    ':monto' => $monto,
                    ':estado' => $estado,
                    ':forma_pago' => self::nuloOVacio($c['forma_pago'] ?? null),
                    ':referencia' => self::nuloOVacio($c['referencia'] ?? null),
                    ':fecha_pago' => self::nuloOVacio($c['fecha_pago'] ?? null),
                    ':notas' => self::nuloOVacio($c['notas'] ?? null),
                ]);
            }
            if ($n > 0) return;
        }

        $numCuotas = max(1, $numCuotas);
        $fechas = self::calcularFechasCuotas($baseFecha, $numCuotas, $periodoDias);
        $montoBase = round($total / $numCuotas, 2);
        $acum = 0.0;
        $ins = $db->prepare("INSERT INTO pedido_cuotas (pedido_id, numero_cuota, fecha_vencimiento, monto, estado) VALUES (:pid, :n, :fecha, :monto, 'pendiente')");
        for ($i = 0; $i < $numCuotas; $i++) {
            $monto = ($i === $numCuotas - 1) ? round(max(0, $total - $acum), 2) : $montoBase;
            $acum += $monto;
            $ins->execute([':pid' => $pedidoId, ':n' => $i + 1, ':fecha' => $fechas[$i], ':monto' => $monto]);
        }
    }

    public static function obtenerCuotas(int $pedidoId): array
    {
        $db = Database::conectar();
        $stmt = $db->prepare("SELECT * FROM pedido_cuotas WHERE pedido_id = :id ORDER BY numero_cuota ASC, fecha_vencimiento ASC");
        $stmt->execute([':id' => $pedidoId]);
        return $stmt->fetchAll();
    }

    public static function guardarCuotas(int $pedidoId, array $cuotas): array
    {
        $db = Database::conectar();
        $pedido = self::obtenerPorId($pedidoId);
        if (!$pedido) throw new RuntimeException("Pedido #{$pedidoId} no encontrado");
        if (($pedido['tipo_pago'] ?? 'contado') !== 'credito') throw new RuntimeException('El pedido no es a crédito');
        $db->beginTransaction();
        try {
            $del = $db->prepare("DELETE FROM pedido_cuotas WHERE pedido_id = :id");
            $del->execute([':id' => $pedidoId]);
            $ins = $db->prepare("INSERT INTO pedido_cuotas (pedido_id, numero_cuota, fecha_vencimiento, monto, estado, forma_pago, referencia, fecha_pago, notas) VALUES (:pid,:n,:fecha,:monto,:estado,:forma_pago,:referencia,:fecha_pago,:notas)");
            $n = 0;
            foreach ($cuotas as $c) {
                if (!is_array($c)) continue;
                $n++;
                $fecha = trim((string) ($c['fecha_vencimiento'] ?? ''));
                if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) throw new InvalidArgumentException("Cuota {$n}: fecha inválida");
                $monto = round(max(0, (float) ($c['monto'] ?? 0)), 2);
                $estado = in_array(($c['estado'] ?? 'pendiente'), ['pendiente','pagado'], true) ? $c['estado'] : 'pendiente';
                $ins->execute([
                    ':pid' => $pedidoId,
                    ':n' => (int) ($c['numero_cuota'] ?? $n),
                    ':fecha' => $fecha,
                    ':monto' => $monto,
                    ':estado' => $estado,
                    ':forma_pago' => self::nuloOVacio($c['forma_pago'] ?? null),
                    ':referencia' => self::nuloOVacio($c['referencia'] ?? null),
                    ':fecha_pago' => self::nuloOVacio($c['fecha_pago'] ?? null),
                    ':notas' => self::nuloOVacio($c['notas'] ?? null),
                ]);
            }
            $db->commit();
            return self::obtenerCuotas($pedidoId);
        } catch (Throwable $e) {
            if ($db->inTransaction()) $db->rollBack();
            throw $e;
        }
    }

    public static function registrarPagoCuota(int $pedidoId, int $cuotaId, array $datos): array
    {
        $db = Database::conectar();
        $stmt = $db->prepare("SELECT id FROM pedido_cuotas WHERE id = :id AND pedido_id = :pid LIMIT 1");
        $stmt->execute([':id' => $cuotaId, ':pid' => $pedidoId]);
        if (!$stmt->fetchColumn()) throw new RuntimeException('Cuota no encontrada');
        $estado = in_array(($datos['estado'] ?? 'pagado'), ['pendiente','pagado'], true) ? $datos['estado'] : 'pagado';
        $upd = $db->prepare("UPDATE pedido_cuotas SET estado=:estado, forma_pago=:forma_pago, referencia=:referencia, fecha_pago=:fecha_pago, notas=:notas WHERE id=:id AND pedido_id=:pid");
        $upd->execute([
            ':estado' => $estado,
            ':forma_pago' => self::nuloOVacio($datos['forma_pago'] ?? null),
            ':referencia' => self::nuloOVacio($datos['referencia'] ?? null),
            ':fecha_pago' => self::nuloOVacio($datos['fecha_pago'] ?? null),
            ':notas' => self::nuloOVacio($datos['notas'] ?? null),
            ':id' => $cuotaId,
            ':pid' => $pedidoId,
        ]);
        return self::obtenerCuotas($pedidoId);
    }

    public static function registrarPagoContado(int $pedidoId, array $datos): array
    {
        $db = Database::conectar();
        $pedido = self::obtenerPorId($pedidoId);
        if (!$pedido) throw new RuntimeException("Pedido #{$pedidoId} no encontrado");
        $formaPago = self::nuloOVacio($datos['forma_pago'] ?? null);
        $pagoDetalle = $datos['pago_detalle'] ?? null;
        if (is_array($pagoDetalle)) $pagoDetalle = json_encode($pagoDetalle, JSON_UNESCAPED_UNICODE);
        $pagoDetalle = self::nuloOVacio($pagoDetalle);
        $stmt = $db->prepare("UPDATE pedidos SET tipo_pago='contado', forma_pago=:forma_pago, pago_detalle=:pago_detalle WHERE id=:id");
        $stmt->execute([':forma_pago' => $formaPago, ':pago_detalle' => $pagoDetalle, ':id' => $pedidoId]);
        return self::obtenerPorId($pedidoId);
    }
}
