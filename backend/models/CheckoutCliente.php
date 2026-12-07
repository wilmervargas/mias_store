<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/Pedido.php';
require_once __DIR__ . '/DeudaCobro.php';
require_once __DIR__ . '/Inventario.php';

class CheckoutCliente
{
    public static function cotizar(array $items): array
    {
        if (!$items) throw new InvalidArgumentException('El carrito está vacío.');
        $db = Database::conectar();

        $lineas = [];
        $total = 0.0;
        foreach ($items as $i => $item) {
            if (!is_array($item)) continue;
            $productoId = (int) ($item['producto_id'] ?? $item['id'] ?? 0);
            $cantidad = (int) ($item['cantidad'] ?? 0);
            if ($productoId <= 0) throw new InvalidArgumentException('Producto inválido en el carrito.');
            if ($cantidad <= 0) throw new InvalidArgumentException('La cantidad debe ser mayor a 0.');

            $stmt = $db->prepare("SELECT d.id, d.producto_id AS producto_base_id, d.precio, d.costo, d.stock, d.idestatus, d.sku,
                    p.nombre, p.imagen, p.codigo_producto, p.idestatus AS estatus_producto,
                    co.nombre AS color, t.nombre AS talla
                FROM producto_detalles d
                JOIN productos p ON p.id = d.producto_id
                LEFT JOIN colores co ON co.id = d.idcolor
                LEFT JOIN tallas t ON t.id = d.idtalla
                WHERE d.id = :id LIMIT 1");
            $stmt->execute([':id' => $productoId]);
            $p = $stmt->fetch();
            if (!$p) throw new InvalidArgumentException("El producto #{$productoId} ya no existe.");
            if ((int) ($p['idestatus'] ?? 0) !== 1 || (int) ($p['estatus_producto'] ?? 0) !== 1) {
                throw new InvalidArgumentException("El producto '{$p['nombre']}' no está disponible.");
            }

            $stock = (int) ($p['stock'] ?? 0);
            if ($stock < $cantidad) {
                throw new InvalidArgumentException("Stock insuficiente para '{$p['nombre']}'. Disponible: {$stock}.");
            }

            $ubic = self::resolverUbicacion($db, $productoId, $cantidad);
            if (!$ubic) {
                throw new InvalidArgumentException("No hay ubicación de inventario disponible para '{$p['nombre']}'.");
            }

            $precio = round((float) ($p['precio'] ?? 0), 2);
            $costo = round((float) ($p['costo'] ?? 0), 2);
            $importe = round($precio * $cantidad, 2);
            $total += $importe;

            $lineas[] = [
                'producto_id' => $productoId,
                'producto_base_id' => (int) ($p['producto_base_id'] ?? 0),
                'nombre' => $p['nombre'] ?? 'Producto',
                'imagen' => $p['imagen'] ?? null,
                'codigo_producto' => $p['codigo_producto'] ?? ($p['sku'] ?? ''),
                'color' => $p['color'] ?? null,
                'talla' => $p['talla'] ?? null,
                'cantidad' => $cantidad,
                'precio' => $precio,
                'costo_unitario' => $costo,
                'importe' => $importe,
                'stock' => $stock,
                'almacen_id' => (int) $ubic['almacen_id'],
                'ubicacion_id' => (int) $ubic['ubicacion_id'],
            ];
        }

        if (!$lineas) throw new InvalidArgumentException('No hay productos válidos en el carrito.');
        return ['items' => $lineas, 'total' => round($total, 2), 'total_items' => count($lineas)];
    }

    private static function resolverUbicacion(PDO $db, int $productoId, int $cantidad): ?array
    {
        // Ubicación con stock suficiente
        $stmt = $db->prepare("SELECT i.ubicacion_id, u.almacen_id, i.cantidad
            FROM inventario i
            JOIN ubicaciones u ON u.id = i.ubicacion_id AND u.idestatus = 1
            JOIN almacenes a ON a.id = u.almacen_id AND a.idestatus = 1
            WHERE i.producto_id = :p AND i.cantidad >= :c
            ORDER BY i.cantidad DESC, i.id ASC LIMIT 1");
        $stmt->execute([':p' => $productoId, ':c' => $cantidad]);
        $row = $stmt->fetch();
        if ($row) return $row;

        // Fallback: cualquier ubicación con stock del producto
        $stmt = $db->prepare("SELECT i.ubicacion_id, u.almacen_id, i.cantidad
            FROM inventario i
            JOIN ubicaciones u ON u.id = i.ubicacion_id AND u.idestatus = 1
            JOIN almacenes a ON a.id = u.almacen_id AND a.idestatus = 1
            WHERE i.producto_id = :p AND i.cantidad > 0
            ORDER BY i.cantidad DESC, i.id ASC LIMIT 1");
        $stmt->execute([':p' => $productoId]);
        $row = $stmt->fetch();
        if ($row) return $row;

        // Último fallback: almacén vinculado + ubicación default
        $stmt = $db->prepare("SELECT pa.almacen_id
            FROM producto_almacen pa
            JOIN almacenes a ON a.id = pa.almacen_id AND a.idestatus = 1
            WHERE pa.producto_id = :p
            ORDER BY pa.id ASC LIMIT 1");
        $stmt->execute([':p' => $productoId]);
        $almacenId = (int) ($stmt->fetchColumn() ?: 0);
        if ($almacenId <= 0) return null;
        $ubicacionId = Inventario::ubicacionDefault($almacenId);
        if (!$ubicacionId) return null;
        return ['almacen_id' => $almacenId, 'ubicacion_id' => $ubicacionId, 'cantidad' => 0];
    }

    public static function checkout(int $clienteId, array $datos): array
    {
        $carrito = $datos['items'] ?? $datos['carrito'] ?? [];
        if (!is_array($carrito) || !$carrito) throw new InvalidArgumentException('El carrito está vacío.');

        $cotizacion = self::cotizar($carrito);
        $tipoEntrega = trim((string) ($datos['tipo_entrega'] ?? 'Local'));
        $tiposEntrega = ['Local', 'Delivery Gratis', 'Delivery Pago', 'Encomienda', 'Punto de Encuentro', 'Otro'];
        if (!in_array($tipoEntrega, $tiposEntrega, true)) $tipoEntrega = 'Local';
        $esDelivery = $tipoEntrega !== 'Local' ? 1 : 0;

        $direccion = trim((string) ($datos['direccion_envio'] ?? ''));
        $telefono = trim((string) ($datos['telefono'] ?? ''));
        $notaCliente = trim((string) ($datos['notas'] ?? $datos['observaciones'] ?? ''));

        if ($tipoEntrega !== 'Local' && $direccion === '') {
            throw new InvalidArgumentException('Indica la dirección o referencia de entrega.');
        }

        $obs = [];
        if ($notaCliente !== '') $obs[] = 'Nota cliente: ' . $notaCliente;
        if ($telefono !== '') $obs[] = 'Teléfono contacto: ' . $telefono;
        $observaciones = $obs ? implode(' | ', $obs) : 'Pedido creado desde la tienda web.';

        $modoTasa = strtolower(trim((string) ($datos['modo_tasa'] ?? 'usd_bcv')));
        $modosPermitidos = ['usd_bcv', 'eur_bcv', 'usdt', 'ajuste'];
        if (!in_array($modoTasa, $modosPermitidos, true)) $modoTasa = 'usd_bcv';
        $moneda = strtoupper(trim((string) ($datos['moneda'] ?? 'USD')));
        if (!in_array($moneda, ['USD', 'EUR', 'USDT'], true)) $moneda = 'USD';
        $tasaCambio = (float) ($datos['tasa_cambio'] ?? 1);
        if ($tasaCambio <= 0) $tasaCambio = 1.0;

        $detalle = array_map(static fn($l) => [
            'tipo_linea' => 'producto',
            'producto_id' => $l['producto_id'],
            'almacen_id' => $l['almacen_id'],
            'ubicacion_id' => $l['ubicacion_id'],
            'cantidad' => $l['cantidad'],
            'costo_unitario' => $l['costo_unitario'],
            'precio' => $l['precio'],
            'descuento' => 0,
        ], $cotizacion['items']);

        $pedidoPayload = [
            'cliente_id' => $clienteId,
            'fecha_pedido' => date('Y-m-d'),
            'tipo_pago' => 'contado',
            'tipo_entrega' => $tipoEntrega,
            'es_delivery' => $esDelivery,
            'direccion_envio' => $direccion !== '' ? $direccion : null,
            'observaciones' => $observaciones,
            'moneda' => $moneda,
            'modo_tasa' => $modoTasa,
            'tasa_cambio' => $tasaCambio,
            'descuento' => 0,
            'descuento_giftcard' => 0,
            'iva_tasa' => 0,
            'igtf_tasa' => 0,
            'detalle' => $detalle,
        ];

        $pedidoId = Pedido::crear($pedidoPayload, 0);
        try {
            Pedido::procesar($pedidoId, 0);
        } catch (Throwable $e) {
            try { Pedido::eliminar($pedidoId); } catch (Throwable $e2) {}
            throw $e;
        }

        $pedido = Pedido::obtenerPorId($pedidoId);
        if (!$pedido) throw new RuntimeException('No se pudo cargar el pedido creado.');

        try {
            if (($pedidoPayload['tipo_pago'] ?? 'contado') === 'credito') {
                // Credito: las cuotas las crea Pedido::crear/sincronizarCuotas (reglas dashboard).
                $pedido = Pedido::obtenerPorId($pedidoId) ?: $pedido;
            } else {
                self::registrarPagoPendiente($pedido, $datos);
                $pedido = Pedido::obtenerPorId($pedidoId) ?: $pedido;
            }
        } catch (Throwable $e) {
            // El pedido ya fue procesado; la deuda pendiente base existe por sincronizacion.
            $pedido['advertencia_pago'] = 'Pedido creado, pero no se pudo guardar el detalle del pago: ' . $e->getMessage();
        }

        return ['pedido' => $pedido, 'cotizacion' => $cotizacion];
    }

    private static function registrarPagoPendiente(array $pedido, array $datos): void
    {
        $db = Database::conectar();
        DeudaCobro::asegurarTabla($db);
        $pedidoId = (int) $pedido['id'];

        $stmt = $db->prepare("SELECT id FROM deudas_cobros WHERE pedido_id = :pid AND tipo_pago = 'contado' ORDER BY id ASC LIMIT 1");
        $stmt->execute([':pid' => $pedidoId]);
        $deudaId = (int) ($stmt->fetchColumn() ?: 0);

        if ($deudaId <= 0) {
            $db->prepare("INSERT INTO deudas_cobros
                    (pedido_id, cliente_id, tipo_pago, numero_cuota, monto, monto_pagado, fecha_vencimiento, estado, moneda, tasa_cambio)
                VALUES (:pid, :cli, 'contado', 1, :monto, 0, :fecha, 'pendiente', :moneda, :tasa)")
                ->execute([
                    ':pid' => $pedidoId,
                    ':cli' => (int) $pedido['cliente_id'],
                    ':monto' => (float) $pedido['total'],
                    ':fecha' => substr((string) ($pedido['fecha_pedido'] ?? date('Y-m-d')), 0, 10) ?: date('Y-m-d'),
                    ':moneda' => (string) ($pedido['moneda'] ?? 'USD'),
                    ':tasa' => (float) ($pedido['tasa_cambio'] ?? 1),
                ]);
            $deudaId = (int) $db->lastInsertId();
        }

        $formaPago = trim((string) ($datos['forma_pago'] ?? $datos['metodo'] ?? 'transferencia'));
        $pago = [
            'estado' => 'pendiente',
            'conservar_detalle' => true,
            'forma_pago' => $formaPago,
            'banco' => trim((string) ($datos['banco'] ?? '')),
            'cedula' => trim((string) ($datos['cedula'] ?? '')),
            'titular' => trim((string) ($datos['titular'] ?? '')),
            'correo' => trim((string) ($datos['correo'] ?? '')),
            'referencia' => trim((string) ($datos['referencia'] ?? '')),
            'fecha_pago' => trim((string) ($datos['fecha_pago'] ?? date('Y-m-d'))),
            'notas' => trim((string) ($datos['notas_pago'] ?? $datos['nota_pago'] ?? 'Pago reportado por cliente desde la tienda web.')),
            'comprobante' => trim((string) ($datos['comprobante'] ?? '')),
            'monto_pagado' => 0,
            'tasa_cambio' => (float) ($datos['tasa_cambio'] ?? $pedido['tasa_cambio'] ?? 1),
            'usuario_id' => null,
        ];
        DeudaCobro::registrarPago($deudaId, $pago);
    }
}
