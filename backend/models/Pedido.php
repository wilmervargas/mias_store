<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/Inventario.php';
require_once __DIR__ . '/DeudaCobro.php';
require_once __DIR__ . '/Combo.php';

class Pedido
{
    private static function estadoMostrado(array $p): string
    {
        $estado = (string) ($p['estado'] ?? '');
        $tipoPago = (string) ($p['tipo_pago'] ?? 'contado');
        $pagoEstado = (string) ($p['pago_estado'] ?? 'pendiente');
        if ($estado === 'procesada' && $tipoPago !== 'credito' && $pagoEstado !== 'pagado') {
            return 'Procesada - Pendiente Pago';
        }
        if ($estado === 'procesada' && $tipoPago !== 'credito' && $pagoEstado === 'pagado') {
            return 'Pagada';
        }
        if ($estado === 'procesada') return 'Procesada';
        if ($estado === 'anulada' || $estado === 'cancelada' || $estado === 'cancelado') return 'Anulada';
        return 'Borrador';
    }

    public static function obtenerTodas(array $filtros = []): array
    {
        $db = Database::conectar();
        DeudaCobro::asegurarTabla($db);
        $sql = "SELECT c.*,
                       p.nombre AS cliente_nombre, p.rif AS cliente_rif, p.telefono AS cliente_telefono, p.email AS cliente_email,
                       a.nombre AS almacen_nombre, a.codigo AS almacen_codigo,
                       u.ruta_nombre AS ubicacion_nombre, u.codigo AS ubicacion_codigo,
                       uc.full_name AS usuario_nombre,
                       COALESCE(det.total_items, 0) AS total_items,
                       COALESCE(det.total_cantidad, 0) AS total_cantidad,
                       COALESCE(dc.cuotas_total, 0) AS cuotas_total,
                       COALESCE(dc.cuotas_pagadas, 0) AS cuotas_pagadas,
                       COALESCE(dc.cuotas_vencidas, 0) AS cuotas_vencidas,
                       CASE
                           WHEN COALESCE(dc.cuotas_total, 0) = 0 THEN 'pendiente'
                           WHEN (dc.cuotas_total - COALESCE(dc.cuotas_pagadas, 0)) = 0 THEN 'pagado'
                           ELSE 'pendiente'
                       END AS pago_estado,
                       dc.forma_pago,
                       dc.pago_banco,
                       dc.pago_cedula,
                       dc.pago_titular,
                       dc.pago_referencia,
                       dc.pago_fecha,
                       dc.pago_nota
                FROM pedidos c
                JOIN clientes p ON p.id = c.cliente_id
                LEFT JOIN almacenes a ON a.id = c.almacen_id
                LEFT JOIN ubicaciones u ON u.id = c.ubicacion_id
                LEFT JOIN users uc ON uc.id = c.usuario_id
                LEFT JOIN (
                    SELECT pedido_id, COUNT(*) AS total_items, COALESCE(SUM(cantidad),0) AS total_cantidad
                    FROM pedido_detalle
                    GROUP BY pedido_id
                ) det ON det.pedido_id = c.id
                LEFT JOIN (
                    SELECT pedido_id,
                           COUNT(*) AS cuotas_total,
                           SUM(CASE WHEN estado = 'pagado' THEN 1 ELSE 0 END) AS cuotas_pagadas,
                           SUM(CASE WHEN estado <> 'pagado' AND fecha_vencimiento < CURDATE() THEN 1 ELSE 0 END) AS cuotas_vencidas,
                           SUBSTRING_INDEX(GROUP_CONCAT(CASE WHEN forma_pago IS NOT NULL AND forma_pago <> '' THEN forma_pago END ORDER BY id DESC SEPARATOR '||'), '||', 1) AS forma_pago,
                           SUBSTRING_INDEX(GROUP_CONCAT(CASE WHEN banco IS NOT NULL AND banco <> '' THEN banco END ORDER BY id DESC SEPARATOR '||'), '||', 1) AS pago_banco,
                           SUBSTRING_INDEX(GROUP_CONCAT(CASE WHEN cedula IS NOT NULL AND cedula <> '' THEN cedula END ORDER BY id DESC SEPARATOR '||'), '||', 1) AS pago_cedula,
                           SUBSTRING_INDEX(GROUP_CONCAT(CASE WHEN titular IS NOT NULL AND titular <> '' THEN titular END ORDER BY id DESC SEPARATOR '||'), '||', 1) AS pago_titular,
                           SUBSTRING_INDEX(GROUP_CONCAT(CASE WHEN referencia IS NOT NULL AND referencia <> '' THEN referencia END ORDER BY id DESC SEPARATOR '||'), '||', 1) AS pago_referencia,
                           SUBSTRING_INDEX(GROUP_CONCAT(CASE WHEN fecha_pago IS NOT NULL THEN fecha_pago END ORDER BY id DESC SEPARATOR '||'), '||', 1) AS pago_fecha,
                           SUBSTRING_INDEX(GROUP_CONCAT(CASE WHEN notas IS NOT NULL AND notas <> '' THEN notas END ORDER BY id DESC SEPARATOR '||'), '||', 1) AS pago_nota
                    FROM deudas_cobros
                    GROUP BY pedido_id
                ) dc ON dc.pedido_id = c.id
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

        $sql .= " ORDER BY c.id DESC LIMIT 100";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();
        foreach ($rows as &$r) {
            $r['estado_mostrado'] = self::estadoMostrado($r);
        }
        unset($r);
        return $rows;
    }

    public static function obtenerPorId(int $id): ?array
    {
        $db = Database::conectar();
        DeudaCobro::asegurarTabla($db);
        $stmt = $db->prepare(
            "SELECT c.*,
                    p.nombre AS cliente_nombre, p.rif AS cliente_rif, p.telefono AS cliente_telefono, p.email AS cliente_email,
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
        $pedido['pago'] = DeudaCobro::resumenPedido($id);
        $pedido['pago_estado'] = $pedido['pago']['pago_estado'] ?? ($pedido['pago_estado'] ?? null);
        $pedido['estado_mostrado'] = self::estadoMostrado($pedido);
        return $pedido;
    }

    public static function obtenerDetalle(int $pedidoId): array
    {
        $db = Database::conectar();
        self::asegurarTablaDetalle($db);
        $stmt = $db->prepare(
            "SELECT cd.*,
                    pd.id AS detalle_id,
                    pd.producto_id AS producto_cabecera_id,
                    cb.nombre AS combo_nombre,
                    cb.sku AS combo_sku,
                    cb.precio AS combo_precio,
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
             LEFT JOIN combos cb ON cb.id = cd.combo_id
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
        DeudaCobro::asegurarTabla($db);
        self::asegurarTablaDetalle($db);
        $db->beginTransaction();
        try {
            $enc = self::validarEncabezado($db, $datos);
            $detalle = self::validarDetalle($db, $datos['detalle'] ?? []);
            $totales = self::calcularTotales($detalle, $datos['descuento'] ?? 0, 0, $datos['igtf_tasa'] ?? 0, $datos['descuento_giftcard'] ?? 0);
            $numero = self::normalizarNumeroCompra($datos['numero_pedido'] ?? null);
            if ($numero === null) $numero = self::generarNumero($db);
            self::asegurarNumeroUnico($db, $numero);

            $stmt = $db->prepare(
                "INSERT INTO pedidos
                    (numero_pedido, cliente_id, factura_numero, fecha_factura, fecha_pedido, almacen_id, ubicacion_id,
                     subtotal, descuento, descuento_giftcard, iva_tasa, iva_monto, igtf_tasa, igtf_monto, total, estado, tipo_pago, num_cuotas, periodo_dias, observaciones, direccion_envio, usuario_id, moneda, tasa_cambio, modo_tasa, es_delivery, tipo_entrega)
                 VALUES
                    (:numero, :cliente_id, :factura, :fecha_factura, :fecha, :almacen_id, :ubicacion_id,
                     :subtotal, :descuento, :descuento_giftcard, :iva_tasa, :iva_monto, :igtf_tasa, :igtf_monto, :total, 'borrador', :tipo_pago, :num_cuotas, :periodo_dias, :obs, :direccion_envio, :usuario_id, :moneda, :tasa_cambio, :modo_tasa, :es_delivery, :tipo_entrega)"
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
                ':descuento_giftcard' => $totales['descuento_giftcard'],
                ':iva_tasa' => $totales['iva_tasa'],
                ':iva_monto' => $totales['iva_monto'],
                ':igtf_tasa' => $totales['igtf_tasa'],
                ':igtf_monto' => $totales['igtf_monto'],
                ':total' => $totales['total'],
                ':tipo_pago' => $enc['tipo_pago'],
                ':num_cuotas' => $enc['num_cuotas'],
                ':periodo_dias' => $enc['periodo_dias'],
                ':obs' => $enc['observaciones'],
                ':direccion_envio' => $enc['direccion_envio'],
                ':usuario_id' => $usuarioId > 0 ? $usuarioId : null,
                ':moneda' => $enc['moneda'],
                ':tasa_cambio' => $enc['tasa_cambio'],
                ':modo_tasa' => $enc['modo_tasa'],
                ':es_delivery' => $enc['es_delivery'],
                ':tipo_entrega' => $enc['tipo_entrega'],
            ]);
            $pedidoId = (int) $db->lastInsertId();
            self::reemplazarDetalle($db, $pedidoId, $detalle);
            self::sincronizarCuotas($db, $pedidoId, $enc['tipo_pago'], (float) $totales['total'], (int) ($enc['num_cuotas'] ?? 2), (int) ($enc['periodo_dias'] ?? 15), $enc['fecha_pedido'], $datos['cuotas'] ?? null);

            $db->commit();
            try { DeudaCobro::sincronizarPedido($pedidoId); } catch (Throwable $e) {}
            return $pedidoId;
        } catch (Throwable $e) {
            if ($db->inTransaction()) $db->rollBack();
            throw $e;
        }
    }

    public static function actualizar(int $id, array $datos): bool
    {
        $db = Database::conectar();
        DeudaCobro::asegurarTabla($db);
        self::asegurarTablaDetalle($db);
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
                $datos['igtf_tasa'] ?? $actual['igtf_tasa'] ?? 0,
                $datos['descuento_giftcard'] ?? $actual['descuento_giftcard'] ?? 0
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
                    subtotal = :subtotal, descuento = :descuento, descuento_giftcard = :descuento_giftcard,
                    iva_tasa = :iva_tasa, iva_monto = :iva_monto,
                    igtf_tasa = :igtf_tasa, igtf_monto = :igtf_monto,
                    total = :total, tipo_pago = :tipo_pago,
                    num_cuotas = :num_cuotas, periodo_dias = :periodo_dias, observaciones = :obs,
                    direccion_envio = :direccion_envio,
                    moneda = :moneda, tasa_cambio = :tasa_cambio, modo_tasa = :modo_tasa,
                    es_delivery = :es_delivery,
                    tipo_entrega = :tipo_entrega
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
                ':descuento_giftcard' => $totales['descuento_giftcard'],
                ':iva_tasa' => $totales['iva_tasa'],
                ':iva_monto' => $totales['iva_monto'],
                ':igtf_tasa' => $totales['igtf_tasa'],
                ':igtf_monto' => $totales['igtf_monto'],
                ':total' => $totales['total'],
                ':tipo_pago' => $enc['tipo_pago'],
                ':num_cuotas' => $enc['num_cuotas'],
                ':periodo_dias' => $enc['periodo_dias'],
                ':obs' => $enc['observaciones'],
                ':direccion_envio' => $enc['direccion_envio'],
                ':moneda' => $enc['moneda'],
                ':tasa_cambio' => $enc['tasa_cambio'],
                ':modo_tasa' => $enc['modo_tasa'],
                ':es_delivery' => $enc['es_delivery'],
                ':tipo_entrega' => $enc['tipo_entrega'],
            ]);

            self::reemplazarDetalle($db, $id, $detalle);
            self::sincronizarCuotas($db, $id, $enc['tipo_pago'], (float) $totales['total'], (int) ($enc['num_cuotas'] ?? 2), (int) ($enc['periodo_dias'] ?? 15), $enc['fecha_pedido'], $datos['cuotas'] ?? null);
            $db->commit();
            try { DeudaCobro::sincronizarPedido($id); } catch (Throwable $e) {}
            return true;
        } catch (Throwable $e) {
            if ($db->inTransaction()) $db->rollBack();
            throw $e;
        }
    }

    public static function procesar(int $id, int $usuarioId = 0): array
    {
        $db = Database::conectar();
        self::asegurarTablaDetalle($db);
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
                $cantidad = (int) $linea['cantidad'];
                if ($cantidad <= 0) throw new InvalidArgumentException('Cantidad inválida en detalle de pedido');

                $referencia = $pedido['numero_pedido'] . ($pedido['factura_numero'] ? ' / FAC ' . $pedido['factura_numero'] : '');

                if (($linea['tipo_linea'] ?? 'producto') === 'combo') {
                    $combo = Combo::obtenerPorId((int) $linea['combo_id']);
                    if (!$combo) throw new RuntimeException('El combo del pedido ya no existe');
                    if ((int) ($combo['idestatus'] ?? 0) !== 1) throw new RuntimeException("El combo '{$combo['nombre']}' está inactivo");

                    foreach ($combo['detalle'] as $comp) {
                        $requerido = (int) round((float) $comp['cantidad'] * $cantidad);
                        if ($requerido <= 0) continue;

                        $detalleProd = self::detalleProductoParaCombo($db, (int) $comp['producto_id']);
                        if (!$detalleProd) throw new RuntimeException("El componente '{$comp['producto_nombre']}' no tiene una variante activa de inventario");

                        $ubic = self::ubicacionConStock($db, (int) $detalleProd['id'], $requerido);
                        if (!$ubic) throw new RuntimeException("Stock insuficiente para '{$comp['producto_nombre']}' al procesar el combo '{$combo['nombre']}'");

                        $movId = Inventario::registrar([
                            'tipo' => 'venta',
                            'producto_id' => (int) $detalleProd['id'],
                            'cantidad' => $requerido,
                            'almacen_origen_id' => (int) $ubic['almacen_id'],
                            'ubicacion_origen_id' => (int) $ubic['ubicacion_id'],
                            'costo_unitario' => $comp['producto_precio'] ?? null,
                            'referencia' => $referencia,
                            'motivo' => 'Procesamiento de pedido (combo ' . $combo['nombre'] . ')',
                            'concepto' => 'pedido_combo',
                            'usuario_id' => $usuarioId > 0 ? $usuarioId : null,
                            'origen_tipo' => 'pedido_combo',
                            'origen_id' => $id,
                        ]);
                        $movimientos[] = $movId;
                    }
                    continue;
                }

                $productoId = (int) $linea['producto_id'];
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
                    'referencia' => $referencia,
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
            try { DeudaCobro::sincronizarPedido($id); } catch (Throwable $e) {}
            return ['pedido_id' => $id, 'estado' => 'procesada', 'movimientos' => $movimientos];
        } catch (Throwable $e) {
            if ($db->inTransaction()) $db->rollBack();
            throw $e;
        }
    }

    public static function revertir(int $id, int $usuarioId = 0, string $motivo = ''): array
    {
        $db = Database::conectar();
        self::asegurarTablaDetalle($db);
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
                $tieneCombos = false;
                foreach ($detalle as $linea) {
                    if (($linea['tipo_linea'] ?? 'producto') === 'combo') {
                        $tieneCombos = true;
                        continue;
                    }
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

                // Los combos se revierten devolviendo exactamente los movimientos
                // que se generaron al procesarlos (concepto pedido_combo).
                if ($tieneCombos) {
                    $stmtMov = $db->prepare(
                        "SELECT producto_id, cantidad, almacen_origen_id, ubicacion_origen_id, costo_unitario
                         FROM movimientos_inventario
                         WHERE origen_tipo = 'pedido_combo' AND origen_id = :id AND tipo = 'venta'"
                    );
                    $stmtMov->execute([':id' => $id]);
                    foreach ($stmtMov->fetchAll() as $mov) {
                        $movId = Inventario::registrar([
                            'tipo' => 'entrada',
                            'producto_id' => (int) $mov['producto_id'],
                            'cantidad' => (int) $mov['cantidad'],
                            'almacen_destino_id' => (int) $mov['almacen_origen_id'],
                            'ubicacion_destino_id' => (int) $mov['ubicacion_origen_id'],
                            'costo_unitario' => $mov['costo_unitario'],
                            'referencia' => $pedido['numero_pedido'] . ' REV',
                            'motivo' => $motivo !== '' ? $motivo : 'Reversión de pedido (combo)',
                            'concepto' => 'reversion_pedido',
                            'usuario_id' => $usuarioId > 0 ? $usuarioId : null,
                            'origen_tipo' => 'pedido_reversion',
                            'origen_id' => $id,
                        ]);
                        $movimientos[] = $movId;
                    }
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
            try { DeudaCobro::sincronizarPedido($id); } catch (Throwable $e) {}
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

    /**
     * Garantiza las columnas para vender combos como línea del pedido.
     * Debe llamarse SIEMPRE antes de abrir una transacción (DDL hace commit implícito).
     */
    private static function asegurarTablaDetalle(PDO $db): void
    {
        // El esquema ya fue verificado por el bootstrap (una sola vez).
        if (!Database::bootstrapPendiente()) return;
        try {
            $columnasInfo = $db->query("SHOW COLUMNS FROM pedido_detalle")->fetchAll(PDO::FETCH_ASSOC);
        } catch (Throwable $e) {
            return;
        }
        if (!$columnasInfo) return;
        $columnas = array_column($columnasInfo, 'Field');
        $info = [];
        foreach ($columnasInfo as $c) $info[$c['Field']] = $c;

        if (!in_array('tipo_linea', $columnas, true)) {
            $db->exec("ALTER TABLE pedido_detalle ADD COLUMN tipo_linea VARCHAR(12) NOT NULL DEFAULT 'producto' AFTER producto_id");
        }
        if (!in_array('combo_id', $columnas, true)) {
            $db->exec("ALTER TABLE pedido_detalle ADD COLUMN combo_id INT(11) NULL DEFAULT NULL AFTER tipo_linea");
        }
        // Permitir NULL en producto_id para líneas de combo (el FK permite NULL).
        if (isset($info['producto_id']) && strtoupper((string) $info['producto_id']['Null']) === 'NO') {
            $db->exec("ALTER TABLE pedido_detalle MODIFY COLUMN producto_id INT(11) NULL DEFAULT NULL");
        }
    }

    /** Resuelve el detalle (variante) de inventario para un producto de un combo. */
    private static function detalleProductoParaCombo(PDO $db, int $productoId): ?array
    {
        $stmt = $db->prepare(
            "SELECT id, producto_id FROM producto_detalles
             WHERE producto_id = :p AND idestatus = 1
             ORDER BY stock DESC, id ASC LIMIT 1"
        );
        $stmt->execute([':p' => $productoId]);
        $fila = $stmt->fetch();
        return $fila ?: null;
    }

    /** Busca una ubicación con stock suficiente para descontar un componente de combo. */
    private static function ubicacionConStock(PDO $db, int $productoDetalleId, int $cantidad): ?array
    {
        $stmt = $db->prepare(
            "SELECT i.ubicacion_id, u.almacen_id, i.cantidad
             FROM inventario i
             JOIN ubicaciones u ON u.id = i.ubicacion_id
             WHERE i.producto_id = :p AND i.cantidad >= :cant
             ORDER BY i.cantidad DESC, i.id ASC LIMIT 1"
        );
        $stmt->execute([':p' => $productoDetalleId, ':cant' => $cantidad]);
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
        $direccionEnvio = self::nuloOVacio($datos['direccion_envio'] ?? $actual['direccion_envio'] ?? null);
        $tipoPago = strtolower(trim((string) ($datos['tipo_pago'] ?? $actual['tipo_pago'] ?? 'contado')));
        if (!in_array($tipoPago, ['contado', 'credito'], true)) $tipoPago = 'contado';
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
        $esDelivery = isset($datos['es_delivery']) ? ((int) $datos['es_delivery'] ? 1 : 0) : ((int) ($actual['es_delivery'] ?? 0) ? 1 : 0);
        $tiposEntrega = ['Local', 'En Mano', 'En Puerta', 'Delivery Gratis', 'Delivery Pago', 'Encomienda', 'Punto de Encuentro', 'Otro'];
        $tipoEntrega = trim((string) ($datos['tipo_entrega'] ?? $actual['tipo_entrega'] ?? 'Local'));
        if (!in_array($tipoEntrega, $tiposEntrega, true)) $tipoEntrega = 'Local';
        if ($tipoEntrega !== 'Local') $esDelivery = 1;

        return [
            'cliente_id' => $clienteId,
            'almacen_id' => null,
            'ubicacion_id' => null,
            'fecha_pedido' => $fecha,
            'factura_numero' => $factura,
            'fecha_factura' => $fechaFactura,
            'observaciones' => $obs,
            'direccion_envio' => $direccionEnvio,
            'tipo_pago' => $tipoPago,
            'num_cuotas' => $tipoPago === 'credito' ? $numCuotas : null,
            'periodo_dias' => $tipoPago === 'credito' ? $periodoDias : null,
            'moneda' => $moneda,
            'tasa_cambio' => round($tasaCambio, 6),
            'modo_tasa' => $modoTasa,
            'es_delivery' => $esDelivery,
            'tipo_entrega' => $tipoEntrega,
        ];
    }

    private static function validarDetalle(PDO $db, array $detalle): array
    {
        if (!is_array($detalle)) throw new InvalidArgumentException('El detalle de pedido es inválido');
        $out = [];
        $vistos = [];
        foreach ($detalle as $i => $linea) {
            if (!is_array($linea)) continue;

            $tipoLinea = strtolower(trim((string) ($linea['tipo_linea'] ?? 'producto')));
            if (!in_array($tipoLinea, ['producto', 'combo'], true)) $tipoLinea = 'producto';

            $cantidad = (int) ($linea['cantidad'] ?? 0);
            $precio = isset($linea['precio']) && $linea['precio'] !== '' ? (float) $linea['precio'] : null;
            $descuento = (float) ($linea['descuento'] ?? 0);

            if ($cantidad <= 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": la cantidad debe ser mayor a 0");
            if ($precio !== null && $precio < 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el precio no puede ser negativo");
            if ($descuento < 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el descuento no puede ser negativo");

            if ($tipoLinea === 'combo') {
                $comboId = (int) ($linea['combo_id'] ?? 0);
                if ($comboId <= 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": combo inválido");
                if (isset($vistos['combo:' . $comboId])) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el combo ya fue agregado");
                $vistos['combo:' . $comboId] = true;

                $combo = Combo::obtenerPorId($comboId);
                if (!$combo) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el combo no existe");
                if ((int) ($combo['idestatus'] ?? 0) !== 1) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el combo está inactivo");

                $disponibles = (int) ($combo['disponibilidad'] ?? 0);
                if ($disponibles < $cantidad) {
                    throw new InvalidArgumentException("Línea " . ($i + 1) . ": stock insuficiente para el combo '{$combo['nombre']}'. Disponible: {$disponibles}");
                }

                $precioCombo = $precio !== null ? $precio : (float) ($combo['precio'] ?? 0);
                $importe = ($cantidad * $precioCombo) - $descuento;
                if ($importe < 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el importe no puede ser negativo");

                $out[] = [
                    'tipo_linea' => 'combo',
                    'combo_id' => $comboId,
                    'producto_id' => null,
                    'almacen_id' => null,
                    'ubicacion_id' => null,
                    'cantidad' => $cantidad,
                    'costo_unitario' => 0.0,
                    'precio' => round($precioCombo, 2),
                    'descuento' => round($descuento, 2),
                    'importe' => round($importe, 2),
                    'lote' => null,
                    'fecha_vencimiento' => null,
                ];
                continue;
            }

            $productoId = (int) ($linea['producto_id'] ?? 0);
            $costo = (float) ($linea['costo_unitario'] ?? 0);
            $almacenId = (int) ($linea['almacen_id'] ?? 0);
            $ubicacionId = array_key_exists('ubicacion_id', $linea) ? $linea['ubicacion_id'] : null;
            $ubicacionId = ($ubicacionId === '' || $ubicacionId === null) ? null : (int) $ubicacionId;
            if ($productoId <= 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": producto inválido");
            if ($costo < 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el costo no puede ser negativo");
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

            // Importe de venta = cantidad * precio (no costo).
            $baseImporte = $precio !== null ? $precio : $costo;
            $importe = ($cantidad * $baseImporte) - $descuento;
            if ($importe < 0) throw new InvalidArgumentException("Línea " . ($i + 1) . ": el importe no puede ser negativo");
            $out[] = [
                'tipo_linea' => 'producto',
                'combo_id' => null,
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

    private static function calcularTotales(array $detalle, $descuentoGeneral = 0, $ivaTasa = 0, $igtfTasa = 0, $descuentoGiftcardPct = 0): array
    {
        $subtotal = 0.0;
        foreach ($detalle as $l) $subtotal += (float) $l['importe'];
        $desc = max(0.0, (float) $descuentoGeneral);
        $base = max(0.0, $subtotal - $desc);
        $giftcardPct = max(0.0, min(100.0, (float) $descuentoGiftcardPct));
        $giftcardMonto = round($base * ($giftcardPct / 100), 2);
        $base = max(0.0, $base - $giftcardMonto);
        $ivaTasa = max(0.0, min(100.0, (float) $ivaTasa));
        $igtfTasa = max(0.0, min(100.0, (float) $igtfTasa));
        $ivaMonto = round($base * ($ivaTasa / 100), 2);
        $igtfMonto = round($base * ($igtfTasa / 100), 2);
        $total = max(0.0, round($base + $ivaMonto + $igtfMonto, 2));
        return [
            'subtotal' => round($subtotal, 2),
            'descuento' => round($desc, 2),
            'descuento_giftcard' => round($giftcardPct, 2),
            'descuento_giftcard_monto' => $giftcardMonto,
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
            "INSERT INTO pedido_detalle (pedido_id, producto_id, tipo_linea, combo_id, almacen_id, ubicacion_id, cantidad, costo_unitario, precio, descuento, importe, lote, fecha_vencimiento)
             VALUES (:pedido_id, :producto_id, :tipo_linea, :combo_id, :almacen_id, :ubicacion_id, :cantidad, :costo, :precio, :descuento, :importe, :lote, :fv)"
        );
        foreach ($detalle as $l) {
            $ins->execute([
                ':pedido_id' => $pedidoId,
                ':producto_id' => $l['producto_id'],
                ':tipo_linea' => $l['tipo_linea'] ?? 'producto',
                ':combo_id' => $l['combo_id'] ?? null,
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
        // La programacion de cuotas vive en el modulo de deudas y cobros.
        $del = $db->prepare("DELETE FROM deudas_cobros
                             WHERE pedido_id = :id AND estado <> 'pagado' AND monto_pagado <= 0");
        $del->execute([':id' => $pedidoId]);
        if ($tipoPago !== 'credito') return;

        $pedidoStmt = $db->prepare("SELECT cliente_id, moneda, tasa_cambio FROM pedidos WHERE id = :id LIMIT 1");
        $pedidoStmt->execute([':id' => $pedidoId]);
        $pedido = $pedidoStmt->fetch();
        if (!$pedido) return;

        $ins = $db->prepare("INSERT INTO deudas_cobros
                (pedido_id, cliente_id, tipo_pago, numero_cuota, monto, monto_pagado,
                 fecha_vencimiento, estado, moneda, tasa_cambio)
            VALUES
                (:pid, :cli, 'credito', :n, :monto, 0, :fecha, 'pendiente', :moneda, :tasa)");

        if (is_array($cuotasManuales) && count($cuotasManuales) > 0) {
            $n = 0;
            foreach ($cuotasManuales as $c) {
                if (!is_array($c)) continue;
                $n++;
                $fecha = trim((string) ($c['fecha_vencimiento'] ?? ''));
                if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) throw new InvalidArgumentException("Cuota {$n}: fecha invalida");
                $monto = round(max(0, (float) ($c['monto'] ?? 0)), 2);
                $ins->execute([
                    ':pid' => $pedidoId,
                    ':cli' => (int) $pedido['cliente_id'],
                    ':n' => (int) ($c['numero_cuota'] ?? $n),
                    ':monto' => $monto,
                    ':fecha' => $fecha,
                    ':moneda' => (string) ($pedido['moneda'] ?: 'USD'),
                    ':tasa' => (float) ($pedido['tasa_cambio'] ?: 1),
                ]);
            }
            if ($n > 0) return;
        }

        $numCuotas = max(1, $numCuotas);
        $fechas = self::calcularFechasCuotas($baseFecha, $numCuotas, $periodoDias);
        $montoBase = round($total / $numCuotas, 2);
        $acum = 0.0;
        for ($i = 0; $i < $numCuotas; $i++) {
            $monto = ($i === $numCuotas - 1) ? round(max(0, $total - $acum), 2) : $montoBase;
            $acum += $monto;
            $ins->execute([
                ':pid' => $pedidoId,
                ':cli' => (int) $pedido['cliente_id'],
                ':n' => $i + 1,
                ':monto' => $monto,
                ':fecha' => $fechas[$i],
                ':moneda' => (string) ($pedido['moneda'] ?: 'USD'),
                ':tasa' => (float) ($pedido['tasa_cambio'] ?: 1),
            ]);
        }
    }

    public static function obtenerCuotas(int $pedidoId): array
    {
        return DeudaCobro::cuotasPedido($pedidoId);
    }

    public static function guardarCuotas(int $pedidoId, array $cuotas): array
    {
        return DeudaCobro::guardarCuotas($pedidoId, $cuotas);
    }

    public static function registrarPagoCuota(int $pedidoId, int $cuotaId, array $datos): array
    {
        $db = Database::conectar();
        DeudaCobro::asegurarTabla($db);

        $stmt = $db->prepare("SELECT id FROM deudas_cobros WHERE id = :id AND pedido_id = :pid LIMIT 1");
        $stmt->execute([':id' => $cuotaId, ':pid' => $pedidoId]);
        $deudaId = (int) $stmt->fetchColumn();
        if ($deudaId <= 0) throw new RuntimeException('Cuota no encontrada');

        DeudaCobro::registrarPago($deudaId, $datos);
        return DeudaCobro::cuotasPedido($pedidoId);
    }

    public static function registrarPagoContado(int $pedidoId, array $datos): array
    {
        $db = Database::conectar();
        $pedido = self::obtenerPorId($pedidoId);
        if (!$pedido) throw new RuntimeException("Pedido #{$pedidoId} no encontrado");

        DeudaCobro::asegurarTabla($db);
        $stmt = $db->prepare("SELECT id FROM deudas_cobros
                              WHERE pedido_id = :pid AND tipo_pago = 'contado'
                              ORDER BY id ASC LIMIT 1");
        $stmt->execute([':pid' => $pedidoId]);
        $deudaId = (int) $stmt->fetchColumn();

        if ($deudaId <= 0) {
            $db->prepare("INSERT INTO deudas_cobros
                    (pedido_id, cliente_id, tipo_pago, numero_cuota, monto, monto_pagado,
                     fecha_vencimiento, estado, moneda, tasa_cambio)
                VALUES
                    (:pid, :cli, 'contado', 1, :monto, 0, :fecha, 'pendiente', :moneda, :tasa)")
                ->execute([
                    ':pid' => $pedidoId,
                    ':cli' => (int) $pedido['cliente_id'],
                    ':monto' => (float) $pedido['total'],
                    ':fecha' => substr((string) $pedido['fecha_pedido'], 0, 10) ?: date('Y-m-d'),
                    ':moneda' => (string) ($pedido['moneda'] ?: 'USD'),
                    ':tasa' => (float) ($pedido['tasa_cambio'] ?: 1),
                ]);
            $deudaId = (int) $db->lastInsertId();
        }

        $detalle = $datos['pago_detalle'] ?? [];
        if (!is_array($detalle)) $detalle = [];

        DeudaCobro::registrarPago($deudaId, [
            'estado' => $datos['estado'] ?? 'pagado',
            'forma_pago' => $datos['forma_pago'] ?? null,
            'banco' => $datos['banco'] ?? $detalle['banco'] ?? null,
            'cedula' => $datos['cedula'] ?? $detalle['cedula'] ?? null,
            'titular' => $datos['titular'] ?? $detalle['titular'] ?? null,
            'referencia' => $datos['referencia'] ?? $detalle['referencia'] ?? null,
            'fecha_pago' => $datos['fecha_pago'] ?? $detalle['fecha_pago'] ?? null,
            'notas' => $datos['notas'] ?? $detalle['nota'] ?? null,
            'monto_pagado' => $datos['monto_pagado'] ?? null,
            'usuario_id' => $datos['usuario_id'] ?? null,
        ]);

        return self::obtenerPorId($pedidoId);
    }

    public static function marcarEntregado(int $pedidoId, int $usuarioId = 0, ?string $tipoEntrega = null): array
    {
        $db = Database::conectar();
        $pedido = self::obtenerPorId($pedidoId);
        if (!$pedido) throw new RuntimeException("Pedido #{$pedidoId} no encontrado");
        if (!in_array($pedido['estado'], ['procesada'], true)) {
            throw new RuntimeException('Solo se pueden marcar como entregados pedidos procesados');
        }
        try { DeudaCobro::sincronizarPedido($pedidoId); } catch (Throwable $e) {}
        $pago = DeudaCobro::resumenPedido($pedidoId);
        // Contado: exige pago registrado antes de entregar. Crédito: se permite entregar tras procesar.
        $tipoPago = strtolower(trim((string) ($pedido['tipo_pago'] ?? 'contado')));
        if ($tipoPago !== 'credito' && ($pago['pago_estado'] ?? 'pendiente') !== 'pagado') {
            throw new RuntimeException('No se puede entregar: el pedido tiene pago pendiente. Registra el pago antes de entregar.');
        }
        $tiposEntrega = ['Local', 'En Mano', 'En Puerta', 'Delivery Gratis', 'Delivery Pago', 'Encomienda', 'Punto de Encuentro', 'Otro'];
        $tipoEntrega = $tipoEntrega !== null ? trim($tipoEntrega) : null;
        if ($tipoEntrega !== null && $tipoEntrega !== '' && !in_array($tipoEntrega, $tiposEntrega, true)) {
            $tipoEntrega = null;
        }
        $esDelivery = ($tipoEntrega && !in_array($tipoEntrega, ['Local', 'En Mano'], true)) ? 1 : (int) ($pedido['es_delivery'] ?? 0);
        $stmt = $db->prepare("UPDATE pedidos SET entregado_at = COALESCE(entregado_at, NOW()), entregado_por = :uid, tipo_entrega = COALESCE(:tipo_entrega, tipo_entrega), es_delivery = :es_delivery WHERE id = :id");
        $stmt->execute([':uid' => $usuarioId > 0 ? $usuarioId : null, ':tipo_entrega' => ($tipoEntrega !== null && $tipoEntrega !== '') ? $tipoEntrega : null, ':es_delivery' => $esDelivery, ':id' => $pedidoId]);
        return self::obtenerPorId($pedidoId);
    }
}
