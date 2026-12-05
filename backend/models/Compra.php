<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/Inventario.php';

class Compra
{
    public static function obtenerTodas(array $filtros = []): array
    {
        $db = Database::conectar();
        $sql = "SELECT c.*,
                       p.nombre AS proveedor_nombre, p.rif AS proveedor_rif,
                       a.nombre AS almacen_nombre, a.codigo AS almacen_codigo,
                       u.ruta_nombre AS ubicacion_nombre, u.codigo AS ubicacion_codigo,
                       uc.full_name AS usuario_nombre,
                       COALESCE(det.total_items, 0) AS total_items,
                       COALESCE(det.total_cantidad, 0) AS total_cantidad
                FROM compras c
                JOIN proveedores p ON p.id = c.proveedor_id
                LEFT JOIN almacenes a ON a.id = c.almacen_id
                LEFT JOIN ubicaciones u ON u.id = c.ubicacion_id
                LEFT JOIN users uc ON uc.id = c.usuario_id
                LEFT JOIN (
                    SELECT compra_id, COUNT(*) AS total_items, COALESCE(SUM(cantidad),0) AS total_cantidad
                    FROM compra_detalle
                    GROUP BY compra_id
                ) det ON det.compra_id = c.id
                WHERE 1 = 1";
        $params = [];

        if (!empty($filtros['q'])) {
            $q = '%' . trim((string) $filtros['q']) . '%';
            $sql .= " AND (c.numero_compra LIKE :q1 OR c.factura_numero LIKE :q2 OR p.nombre LIKE :q3)";
            $params[':q1'] = $q; $params[':q2'] = $q; $params[':q3'] = $q;
        }
        if (!empty($filtros['estado'])) {
            $sql .= " AND c.estado = :estado";
            $params[':estado'] = trim((string) $filtros['estado']);
        }
        if (!empty($filtros['proveedor_id'])) {
            $sql .= " AND c.proveedor_id = :proveedor_id";
            $params[':proveedor_id'] = (int) $filtros['proveedor_id'];
        }
        if (!empty($filtros['desde'])) {
            $sql .= " AND c.fecha_compra >= :desde";
            $params[':desde'] = $filtros['desde'];
        }
        if (!empty($filtros['hasta'])) {
            $sql .= " AND c.fecha_compra <= :hasta";
            $params[':hasta'] = $filtros['hasta'];
        }

        $sql .= " ORDER BY c.id DESC LIMIT 100";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $compras = $stmt->fetchAll();

        // Carga masiva de detalles: evita N+1 al exportar el listado.
        if (empty($filtros['con_detalle']) || !$compras) {
            return $compras;
        }

        $ids = array_map(static fn(array $c): int => (int) $c['id'], $compras);
        $marcadores = implode(',', array_fill(0, count($ids), '?'));
        $stmtDet = $db->prepare(
            self::consultaDetalle()
            . " WHERE cd.compra_id IN ({$marcadores})
                ORDER BY cd.compra_id ASC, cd.id ASC"
        );
        $stmtDet->execute($ids);

        $mapa = [];
        foreach ($stmtDet->fetchAll() as $fila) {
            $mapa[(int) $fila['compra_id']][] = $fila;
        }
        foreach ($compras as &$compra) {
            $compra['detalle'] = $mapa[(int) $compra['id']] ?? [];
        }
        unset($compra);

        return $compras;
    }

    public static function obtenerPorId(int $id): ?array
    {
        $db = Database::conectar();
        $stmt = $db->prepare(
            "SELECT c.*,
                    p.nombre AS proveedor_nombre, p.rif AS proveedor_rif,
                    a.nombre AS almacen_nombre, a.codigo AS almacen_codigo,
                    u.ruta_nombre AS ubicacion_nombre, u.codigo AS ubicacion_codigo,
                    uc.full_name AS usuario_nombre,
                    up.full_name AS procesado_por_nombre,
                    ua.full_name AS anulado_por_nombre
             FROM compras c
             JOIN proveedores p ON p.id = c.proveedor_id
             LEFT JOIN almacenes a ON a.id = c.almacen_id
             LEFT JOIN ubicaciones u ON u.id = c.ubicacion_id
             LEFT JOIN users uc ON uc.id = c.usuario_id
             LEFT JOIN users up ON up.id = c.procesado_por
             LEFT JOIN users ua ON ua.id = c.anulado_por
             WHERE c.id = :id LIMIT 1"
        );
        $stmt->execute([':id' => $id]);
        $compra = $stmt->fetch();
        if (!$compra) return null;
        $compra['detalle'] = self::obtenerDetalle($id);
        return $compra;
    }

    public static function obtenerDetalle(int $compraId): array
    {
        $db = Database::conectar();
        $stmt = $db->prepare(
            self::consultaDetalle()
            . " WHERE cd.compra_id = :id
                ORDER BY cd.id ASC"
        );
        $stmt->execute([':id' => $compraId]);
        return $stmt->fetchAll();
    }

    /** SELECT base del detalle de compra, reutilizado por las cargas individual y masiva. */
    private static function consultaDetalle(): string
    {
        return "SELECT cd.*,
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
             FROM compra_detalle cd
             LEFT JOIN producto_detalles pd ON pd.id = cd.producto_id
             LEFT JOIN productos p ON p.id = COALESCE(pd.producto_id, cd.producto_id)
             LEFT JOIN colores c ON c.id = pd.idcolor
             LEFT JOIN tallas t ON t.id = pd.idtalla
             LEFT JOIN marcas m ON m.id = p.idmarca
             LEFT JOIN almacenes a ON a.id = cd.almacen_id
             LEFT JOIN ubicaciones u ON u.id = cd.ubicacion_id";
    }

    public static function crear(array $datos, int $usuarioId = 0): int
    {
        $db = Database::conectar();
        $db->beginTransaction();
        try {
            $enc = self::validarEncabezado($db, $datos);
            $detalle = self::validarDetalle($db, $datos['detalle'] ?? []);
            $totales = self::calcularTotales($detalle, $datos['descuento'] ?? 0, $datos['iva_tasa'] ?? 0, $datos['igtf_tasa'] ?? 0);
            $numero = self::normalizarNumeroCompra($datos['numero_compra'] ?? null);
            if ($numero === null) $numero = self::generarNumero($db);
            self::asegurarNumeroUnico($db, $numero);

            $stmt = $db->prepare(
                "INSERT INTO compras
                    (numero_compra, proveedor_id, factura_numero, fecha_compra, almacen_id, ubicacion_id,
                     subtotal, descuento, iva_tasa, iva_monto, igtf_tasa, igtf_monto, total, estado, observaciones, usuario_id)
                 VALUES
                    (:numero, :proveedor_id, :factura, :fecha, :almacen_id, :ubicacion_id,
                     :subtotal, :descuento, :iva_tasa, :iva_monto, :igtf_tasa, :igtf_monto, :total, 'borrador', :obs, :usuario_id)"
            );
            $stmt->execute([
                ':numero' => $numero,
                ':proveedor_id' => $enc['proveedor_id'],
                ':factura' => $enc['factura_numero'],
                ':fecha' => $enc['fecha_compra'],
                ':almacen_id' => $enc['almacen_id'],
                ':ubicacion_id' => $enc['ubicacion_id'],
                ':subtotal' => $totales['subtotal'],
                ':descuento' => $totales['descuento'],
                ':iva_tasa' => $totales['iva_tasa'],
                ':iva_monto' => $totales['iva_monto'],
                ':igtf_tasa' => $totales['igtf_tasa'],
                ':igtf_monto' => $totales['igtf_monto'],
                ':total' => $totales['total'],
                ':obs' => $enc['observaciones'],
                ':usuario_id' => $usuarioId > 0 ? $usuarioId : null,
            ]);
            $compraId = (int) $db->lastInsertId();
            self::reemplazarDetalle($db, $compraId, $detalle);

            $db->commit();
            return $compraId;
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
            if (!$actual) throw new RuntimeException("Compra #{$id} no encontrada");
            if ($actual['estado'] !== 'borrador') {
                throw new RuntimeException('Solo se pueden editar compras en borrador');
            }

            $enc = self::validarEncabezado($db, $datos, $actual);
            $detalle = self::validarDetalle($db, $datos['detalle'] ?? []);
            $totales = self::calcularTotales(
                $detalle,
                $datos['descuento'] ?? $actual['descuento'],
                $datos['iva_tasa'] ?? $actual['iva_tasa'] ?? 0,
                $datos['igtf_tasa'] ?? $actual['igtf_tasa'] ?? 0
            );

            $numero = array_key_exists('numero_compra', $datos)
                ? self::normalizarNumeroCompra($datos['numero_compra'])
                : (self::normalizarNumeroCompra($actual['numero_compra'] ?? null));
            if ($numero === null) $numero = self::generarNumero($db);
            self::asegurarNumeroUnico($db, $numero, $id);

            $stmt = $db->prepare(
                "UPDATE compras SET
                    numero_compra = :numero_compra,
                    proveedor_id = :proveedor_id, factura_numero = :factura, fecha_compra = :fecha,
                    almacen_id = :almacen_id, ubicacion_id = :ubicacion_id,
                    subtotal = :subtotal, descuento = :descuento,
                    iva_tasa = :iva_tasa, iva_monto = :iva_monto,
                    igtf_tasa = :igtf_tasa, igtf_monto = :igtf_monto,
                    total = :total, observaciones = :obs
                 WHERE id = :id AND estado = 'borrador'"
            );
            $stmt->execute([
                ':id' => $id,
                ':numero_compra' => $numero,
                ':proveedor_id' => $enc['proveedor_id'],
                ':factura' => $enc['factura_numero'],
                ':fecha' => $enc['fecha_compra'],
                ':almacen_id' => $enc['almacen_id'],
                ':ubicacion_id' => $enc['ubicacion_id'],
                ':subtotal' => $totales['subtotal'],
                ':descuento' => $totales['descuento'],
                ':iva_tasa' => $totales['iva_tasa'],
                ':iva_monto' => $totales['iva_monto'],
                ':igtf_tasa' => $totales['igtf_tasa'],
                ':igtf_monto' => $totales['igtf_monto'],
                ':total' => $totales['total'],
                ':obs' => $enc['observaciones'],
            ]);

            self::reemplazarDetalle($db, $id, $detalle);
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
            $compra = self::obtenerPorIdForUpdate($db, $id);
            if (!$compra) throw new RuntimeException("Compra #{$id} no encontrada");
            if ($compra['estado'] !== 'borrador') {
                throw new RuntimeException('Solo se pueden procesar compras en borrador');
            }

            $detalle = self::obtenerDetalle($id);
            if (!$detalle) throw new InvalidArgumentException('La compra debe tener al menos un producto para procesarse');

            // AlmacÃ©n/ubicaciÃ³n por lÃ­nea de detalle

            $movimientos = [];
            foreach ($detalle as $linea) {
                $productoId = (int) $linea['producto_id'];
                $cantidad = (int) $linea['cantidad'];
                if ($cantidad <= 0) throw new InvalidArgumentException('Cantidad invÃ¡lida en detalle de compra');

                $almacenLinea = (int) ($linea['almacen_id'] ?? $compra['almacen_id'] ?? 0);
                $ubicacionLinea = !empty($linea['ubicacion_id']) ? (int) $linea['ubicacion_id'] : (!empty($compra['ubicacion_id']) ? (int) $compra['ubicacion_id'] : null);
                if ($almacenLinea <= 0) throw new RuntimeException('Falta almacÃ©n en una lÃ­nea de la compra');
                if ($ubicacionLinea === null) $ubicacionLinea = Inventario::ubicacionDefault($almacenLinea);
                if ($ubicacionLinea === null) throw new RuntimeException('El almacÃ©n seleccionado no tiene ubicaciones');
                if (Inventario::almacenDeUbicacion($ubicacionLinea) !== $almacenLinea) throw new RuntimeException('La ubicaciÃ³n no pertenece al almacÃ©n de la lÃ­nea');

                $movId = Inventario::registrar([
                    'tipo' => 'compra',
                    'producto_id' => $productoId,
                    'cantidad' => $cantidad,
                    'almacen_destino_id' => $almacenLinea,
                    'ubicacion_destino_id' => $ubicacionLinea,
                    'costo_unitario' => $linea['costo_unitario'],
                    'referencia' => $compra['numero_compra'] . ($compra['factura_numero'] ? ' / FAC ' . $compra['factura_numero'] : ''),
                    'motivo' => 'Procesamiento de compra',
                    'concepto' => 'compra',
                    'usuario_id' => $usuarioId > 0 ? $usuarioId : null,
                    'origen_tipo' => 'compra',
                    'origen_id' => $id,
                ]);
                $movimientos[] = $movId;

                // Actualizar costo/precio del detalle comprado
                $updPrecio = $db->prepare("UPDATE producto_detalles SET costo = :costo" . (array_key_exists('precio', $linea) && $linea['precio'] !== null ? ", precio = :precio" : "") . " WHERE id = :id");
                $paramsPrecio = [':costo' => $linea['costo_unitario'], ':id' => $productoId];
                if (array_key_exists('precio', $linea) && $linea['precio'] !== null) $paramsPrecio[':precio'] = $linea['precio'];
                $updPrecio->execute($paramsPrecio);
            }

            $stmt = $db->prepare(
                "UPDATE compras SET estado = 'procesada', procesado_por = :usuario, procesado_at = NOW(),
                        fecha_recepcion = COALESCE(fecha_recepcion, NOW())
                 WHERE id = :id AND estado = 'borrador'"
            );
            $stmt->execute([
                ':usuario' => $usuarioId > 0 ? $usuarioId : null,
                ':id' => $id,
            ]);

            $db->commit();
            return ['compra_id' => $id, 'estado' => 'procesada', 'movimientos' => $movimientos];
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
            $compra = self::obtenerPorIdForUpdate($db, $id);
            if (!$compra) throw new RuntimeException("Compra #{$id} no encontrada");

            $estado = $compra['estado'];
            if (!in_array($estado, ['borrador', 'procesada'], true)) {
                throw new RuntimeException('Solo se pueden revertir compras en borrador o procesadas');
            }

            $motivo = trim($motivo);
            if ($estado === 'procesada' && $motivo === '') {
                throw new InvalidArgumentException('El motivo es obligatorio para revertir una compra procesada');
            }

            $movimientos = [];
            if ($estado === 'procesada') {
                $detalle = self::obtenerDetalle($id);
                /* ubicaciÃ³n por lÃ­nea */

                // Validar stock suficiente antes de aplicar (por lÃ­nea, misma ubicaciÃ³n donde ingresÃ³)
                $faltantes = [];
                foreach ($detalle as $linea) {
                    $productoId = (int) $linea['producto_id'];
                    $cantidad = (int) $linea['cantidad'];
                    $almacenLinea = (int) ($linea['almacen_id'] ?? $compra['almacen_id'] ?? 0);
                    $ubicacionLinea = !empty($linea['ubicacion_id']) ? (int) $linea['ubicacion_id'] : (!empty($compra['ubicacion_id']) ? (int) $compra['ubicacion_id'] : Inventario::ubicacionDefault($almacenLinea));
                    if ($almacenLinea <= 0 || $ubicacionLinea === null) {
                        $faltantes[] = ($linea['producto_nombre'] ?? "Producto #{$productoId}") . " (sin almacÃ©n/ubicaciÃ³n)";
                        continue;
                    }
                    $stmt = $db->prepare("SELECT cantidad FROM inventario WHERE producto_id = :p AND ubicacion_id = :u FOR UPDATE");
                    $stmt->execute([':p' => $productoId, ':u' => $ubicacionLinea]);
                    $actual = $stmt->fetchColumn();
                    $disponible = $actual === false ? 0 : (int) $actual;
                    if ($disponible < $cantidad) {
                        $faltantes[] = ($linea['producto_nombre'] ?? "Producto #{$productoId}") . " (disponible {$disponible}, requerido {$cantidad})";
                    }
                }
                if ($faltantes) {
                    throw new RuntimeException('Stock insuficiente para revertir: ' . implode('; ', $faltantes));
                }

                foreach ($detalle as $linea) {
                    $almacenLinea = (int) ($linea['almacen_id'] ?? $compra['almacen_id'] ?? 0);
                    $ubicacionLinea = !empty($linea['ubicacion_id']) ? (int) $linea['ubicacion_id'] : (!empty($compra['ubicacion_id']) ? (int) $compra['ubicacion_id'] : Inventario::ubicacionDefault($almacenLinea));
                    if ($almacenLinea <= 0 || $ubicacionLinea === null) throw new RuntimeException('No se pudo determinar almacÃ©n/ubicaciÃ³n para revertir una lÃ­nea');
                    $movId = Inventario::registrar([
                        'tipo' => 'salida',
                        'producto_id' => (int) $linea['producto_id'],
                        'cantidad' => (int) $linea['cantidad'],
                        'almacen_origen_id' => $almacenLinea,
                        'ubicacion_origen_id' => $ubicacionLinea,
                        'costo_unitario' => $linea['costo_unitario'],
                        'referencia' => $compra['numero_compra'] . ' REV',
                        'motivo' => $motivo !== '' ? $motivo : 'ReversiÃ³n de compra',
                        'concepto' => 'reversion_compra',
                        'usuario_id' => $usuarioId > 0 ? $usuarioId : null,
                        'origen_tipo' => 'compra_reversion',
                        'origen_id' => $id,
                    ]);
                    $movimientos[] = $movId;
                }
            }

            $stmt = $db->prepare(
                "UPDATE compras SET estado = 'anulada', motivo_anulacion = :motivo, anulado_por = :usuario, anulado_at = NOW()
                 WHERE id = :id AND estado IN ('borrador','procesada')"
            );
            $stmt->execute([
                ':motivo' => $motivo !== '' ? $motivo : 'ReversiÃ³n de borrador',
                ':usuario' => $usuarioId > 0 ? $usuarioId : null,
                ':id' => $id,
            ]);

            $db->commit();
            return ['compra_id' => $id, 'estado' => 'anulada', 'movimientos' => $movimientos];
        } catch (Throwable $e) {
            if ($db->inTransaction()) $db->rollBack();
            throw $e;
        }
    }

    public static function eliminar(int $id): bool
    {
        $db = Database::conectar();
        $compra = self::obtenerPorId($id);
        if (!$compra) throw new RuntimeException("Compra #{$id} no encontrada");
        if ($compra['estado'] === 'procesada') {
            throw new RuntimeException('No se puede eliminar una compra procesada; debes revertirla');
        }
        $stmt = $db->prepare("DELETE FROM compras WHERE id = :id AND estado IN ('borrador','anulada')");
        return $stmt->execute([':id' => $id]);
    }

    private static function obtenerPorIdForUpdate(PDO $db, int $id): ?array
    {
        $stmt = $db->prepare("SELECT * FROM compras WHERE id = :id FOR UPDATE");
        $stmt->execute([':id' => $id]);
        $fila = $stmt->fetch();
        return $fila ?: null;
    }

    private static function validarEncabezado(PDO $db, array $datos, ?array $actual = null): array
    {
        $proveedorId = (int) ($datos['proveedor_id'] ?? $actual['proveedor_id'] ?? 0);
        $fecha = trim((string) ($datos['fecha_compra'] ?? $actual['fecha_compra'] ?? date('Y-m-d')));
        $factura = self::nuloOVacio($datos['factura_numero'] ?? $actual['factura_numero'] ?? null);
        $obs = self::nuloOVacio($datos['observaciones'] ?? $actual['observaciones'] ?? null);

        if ($proveedorId <= 0) throw new InvalidArgumentException('El proveedor es obligatorio');
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) throw new InvalidArgumentException('La fecha de compra es invÃ¡lida');

        $stmt = $db->prepare("SELECT id, idestatus FROM proveedores WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $proveedorId]);
        $prov = $stmt->fetch();
        if (!$prov) throw new InvalidArgumentException('El proveedor seleccionado no existe');
        if ((int) $prov['idestatus'] !== 1) throw new InvalidArgumentException('El proveedor seleccionado estÃ¡ inactivo');

        return [
            'proveedor_id' => $proveedorId,
            'almacen_id' => null,
            'ubicacion_id' => null,
            'fecha_compra' => $fecha,
            'factura_numero' => $factura,
            'observaciones' => $obs,
        ];
    }

    private static function validarDetalle(PDO $db, array $detalle): array
    {
        if (!is_array($detalle)) throw new InvalidArgumentException('El detalle de compra es invÃ¡lido');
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
            if ($productoId <= 0) throw new InvalidArgumentException("LÃ­nea " . ($i + 1) . ": producto invÃ¡lido");
            if ($cantidad <= 0) throw new InvalidArgumentException("LÃ­nea " . ($i + 1) . ": la cantidad debe ser mayor a 0");
            if ($costo < 0) throw new InvalidArgumentException("LÃ­nea " . ($i + 1) . ": el costo no puede ser negativo");
            if ($descuento < 0) throw new InvalidArgumentException("LÃ­nea " . ($i + 1) . ": el descuento no puede ser negativo");
            if ($almacenId <= 0) throw new InvalidArgumentException("LÃ­nea " . ($i + 1) . ": selecciona un almacÃ©n");
            if (isset($vistos[$productoId])) throw new InvalidArgumentException("LÃ­nea " . ($i + 1) . ": el producto ya fue agregado");
            $vistos[$productoId] = true;

            $stmt = $db->prepare("SELECT d.id, d.idestatus, p.nombre FROM producto_detalles d JOIN productos p ON p.id=d.producto_id WHERE d.id = :id LIMIT 1");
            $stmt->execute([':id' => $productoId]);
            $prod = $stmt->fetch();
            if (!$prod) throw new InvalidArgumentException("LÃ­nea " . ($i + 1) . ": el producto no existe");

            $stmtA = $db->prepare("SELECT id FROM almacenes WHERE id = :id AND idestatus = 1 LIMIT 1");
            $stmtA->execute([':id' => $almacenId]);
            if (!$stmtA->fetchColumn()) throw new InvalidArgumentException("LÃ­nea " . ($i + 1) . ": almacÃ©n invÃ¡lido o inactivo");

            if ($ubicacionId !== null) {
                $stmtU = $db->prepare("SELECT id FROM ubicaciones WHERE id = :id AND almacen_id = :a LIMIT 1");
                $stmtU->execute([':id' => $ubicacionId, ':a' => $almacenId]);
                if (!$stmtU->fetchColumn()) throw new InvalidArgumentException("LÃ­nea " . ($i + 1) . ": la ubicaciÃ³n no pertenece al almacÃ©n");
            } else {
                $ubicacionId = Inventario::ubicacionDefault($almacenId);
            }
            if ($ubicacionId === null) throw new InvalidArgumentException("LÃ­nea " . ($i + 1) . ": el almacÃ©n no tiene ubicaciones");

            $importe = ($cantidad * $costo) - $descuento;
            if ($importe < 0) throw new InvalidArgumentException("LÃ­nea " . ($i + 1) . ": el importe no puede ser negativo");

            $precio = isset($linea['precio']) && $linea['precio'] !== '' ? (float) $linea['precio'] : null;
            if ($precio !== null && $precio < 0) throw new InvalidArgumentException("LÃ­nea " . ($i + 1) . ": el precio no puede ser negativo");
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

    private static function reemplazarDetalle(PDO $db, int $compraId, array $detalle): void
    {
        $del = $db->prepare("DELETE FROM compra_detalle WHERE compra_id = :id");
        $del->execute([':id' => $compraId]);
        $ins = $db->prepare(
            "INSERT INTO compra_detalle (compra_id, producto_id, almacen_id, ubicacion_id, cantidad, costo_unitario, precio, descuento, importe, lote, fecha_vencimiento)
             VALUES (:compra_id, :producto_id, :almacen_id, :ubicacion_id, :cantidad, :costo, :precio, :descuento, :importe, :lote, :fv)"
        );
        foreach ($detalle as $l) {
            $ins->execute([
                ':compra_id' => $compraId,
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
        if (mb_strlen($numero) > 30) throw new InvalidArgumentException('El nÃºmero de orden de compra es demasiado largo');
        return $numero;
    }

    private static function asegurarNumeroUnico(PDO $db, string $numero, ?int $ignorarId = null): void
    {
        $sql = "SELECT id FROM compras WHERE numero_compra = :n";
        $params = [':n' => $numero];
        if ($ignorarId) { $sql .= " AND id <> :id"; $params[':id'] = $ignorarId; }
        $sql .= " LIMIT 1";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        if ($stmt->fetchColumn()) {
            throw new InvalidArgumentException("El nÃºmero de orden de compra '{$numero}' ya estÃ¡ en uso. Usa uno diferente.");
        }
    }

    private static function generarNumero(PDO $db): string
    {
        $stmt = $db->query("SELECT MAX(id) FROM compras");
        $next = ((int) $stmt->fetchColumn()) + 1;
        for ($i = 0; $i < 20; $i++) {
            $numero = 'COM-' . str_pad((string) ($next + $i), 6, '0', STR_PAD_LEFT);
            $check = $db->prepare("SELECT id FROM compras WHERE numero_compra = :n LIMIT 1");
            $check->execute([':n' => $numero]);
            if (!$check->fetchColumn()) return $numero;
        }
        return 'COM-' . date('YmdHis');
    }

    private static function nuloOVacio($valor): ?string
    {
        $v = trim((string) ($valor ?? ''));
        return $v === '' ? null : $v;
    }
}
