<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../models/ClienteAuth.php';
require_once __DIR__ . '/../models/DeudaCobro.php';
require_once __DIR__ . '/../models/CheckoutCliente.php';
require_once __DIR__ . '/../models/NotificacionCliente.php';

class ClientePedidoController
{
    private function clienteId(): int
    {
        if (session_status() !== PHP_SESSION_ACTIVE) Auth::iniciar('mias_store_tienda_sid');
        $id = (int) ($_SESSION['cliente_id'] ?? 0);
        $usuarioId = (int) ($_SESSION['tienda_user_id'] ?? 0);
        if ($id <= 0) responder(false, 'Debes iniciar sesión como cliente.', 401);

        $cliente = ClienteAuth::validarSesionCliente($id, $usuarioId);
        if (!$cliente) {
            unset($_SESSION['cliente_id'], $_SESSION['tienda_user_id']);
            responder(false, 'Sesión inválida.', 401);
        }
        return $id;
    }

    private function datosRequest(): array
    {
        $contentType = (string) ($_SERVER['CONTENT_TYPE'] ?? $_SERVER['HTTP_CONTENT_TYPE'] ?? '');
        if (stripos($contentType, 'multipart/form-data') !== false) {
            $d = $_POST;
            if (isset($d['items']) && is_string($d['items'])) {
                $decoded = json_decode($d['items'], true);
                if (is_array($decoded)) $d['items'] = $decoded;
            }
            if (isset($d['carrito']) && is_string($d['carrito'])) {
                $decoded = json_decode($d['carrito'], true);
                if (is_array($decoded)) $d['carrito'] = $decoded;
            }
            return $d;
        }
        $d = json_decode(file_get_contents('php://input'), true);
        return is_array($d) ? $d : [];
    }

    private function guardarComprobante(?int $pedidoId = null): ?string
    {
        if (!isset($_FILES['comprobante']) || !is_array($_FILES['comprobante'])) return null;
        $archivo = $_FILES['comprobante'];
        $err = (int) ($archivo['error'] ?? UPLOAD_ERR_NO_FILE);
        if ($err === UPLOAD_ERR_NO_FILE) return null;
        if ($err !== UPLOAD_ERR_OK) throw new RuntimeException('No se pudo subir el comprobante.');
        $permitidas = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];
        $mime = (string) mime_content_type($archivo['tmp_name']);
        if (!isset($permitidas[$mime])) throw new RuntimeException('El comprobante debe ser una imagen (JPG, PNG, WEBP o GIF).');
        if ((int) $archivo['size'] > 5 * 1024 * 1024) throw new RuntimeException('El comprobante supera el límite de 5 MB.');
        $dir = __DIR__ . '/../imagenes/';
        if (!is_dir($dir)) mkdir($dir, 0777, true);
        $nombre = 'pago_' . ($pedidoId ?: 'web') . '_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $permitidas[$mime];
        if (!move_uploaded_file($archivo['tmp_name'], $dir . $nombre)) throw new RuntimeException('No se pudo guardar el comprobante.');
        return $nombre;
    }

    public function listar(): void
    {
        $clienteId = $this->clienteId();
        try {
            $db = Database::conectar();
            $stmt = $db->prepare("SELECT p.*, 
                    (SELECT COUNT(*) FROM pedido_detalle pd WHERE pd.pedido_id = p.id) AS total_items
                FROM pedidos p
                WHERE p.cliente_id = :cid
                ORDER BY p.id DESC LIMIT 200");
            $stmt->execute([':cid' => $clienteId]);
            $pedidos = $stmt->fetchAll();
            foreach ($pedidos as &$p) {
                $p['pago'] = DeudaCobro::resumenPedido((int) $p['id']);
            }
            responder(true, $pedidos, 200);
        } catch (Throwable $e) {
            responder(false, 'Error al cargar pedidos: ' . $e->getMessage(), 500);
        }
    }

    public function mostrar(int $id): void
    {
        $clienteId = $this->clienteId();
        try {
            $db = Database::conectar();
            $stmt = $db->prepare("SELECT p.* FROM pedidos p WHERE p.id = :id AND p.cliente_id = :cid LIMIT 1");
            $stmt->execute([':id' => $id, ':cid' => $clienteId]);
            $pedido = $stmt->fetch();
            if (!$pedido) responder(false, 'Pedido no encontrado.', 404);

            $det = $db->prepare("SELECT pd.*,
                    p.nombre AS producto_nombre,
                    p.imagen,
                    p.codigo_producto,
                    d.sku,
                    co.nombre AS color,
                    co.codigo_hex AS color_hex,
                    ta.nombre AS talla
                FROM pedido_detalle pd
                LEFT JOIN producto_detalles d ON d.id = pd.producto_id
                LEFT JOIN productos p ON p.id = d.producto_id
                LEFT JOIN colores co ON co.id = d.idcolor
                LEFT JOIN tallas ta ON ta.id = d.idtalla
                WHERE pd.pedido_id = :id ORDER BY pd.id ASC");
            $det->execute([':id' => $id]);
            $pedido['detalles'] = $det->fetchAll();
            $pedido['pago'] = DeudaCobro::resumenPedido($id);
            $usuarioId = (int) ($_SESSION['tienda_user_id'] ?? 0);
            $pedido['mensajes'] = NotificacionCliente::listarPorPedido($usuarioId, $id);
            responder(true, $pedido, 200);
        } catch (Throwable $e) {
            responder(false, 'Error al cargar pedido: ' . $e->getMessage(), 500);
        }
    }

    public function cotizar(): void
    {
        $this->clienteId();
        $d = $this->datosRequest();
        $items = $d['items'] ?? $d['carrito'] ?? [];
        try {
            $res = CheckoutCliente::cotizar(is_array($items) ? $items : []);
            responder(true, $res, 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 422);
        } catch (Throwable $e) {
            responder(false, 'No se pudo cotizar el carrito: ' . $e->getMessage(), 500);
        }
    }

    public function checkout(): void
    {
        $clienteId = $this->clienteId();
        $d = $this->datosRequest();
        try {
            $comprobante = $this->guardarComprobante();
            if ($comprobante) $d['comprobante'] = $comprobante;
            $res = CheckoutCliente::checkout($clienteId, $d);
            responder(true, [
                'mensaje' => 'Pedido creado. Tu pago quedó pendiente de verificación por la tienda.',
                'pedido' => $res['pedido'],
            ], 201);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 422);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (Throwable $e) {
            responder(false, 'No se pudo completar el pedido: ' . $e->getMessage(), 500);
        }
    }

    public function registrarPago(): void
    {
        $clienteId = $this->clienteId();
        $d = $this->datosRequest();
        $pedidoId = (int) ($d['pedido_id'] ?? 0);
        if ($pedidoId <= 0) responder(false, 'Pedido inválido.', 422);

        try {
            $db = Database::conectar();
            $stmt = $db->prepare("SELECT id, cliente_id, estado, tipo_pago, total, tasa_cambio, modo_tasa FROM pedidos WHERE id = :id AND cliente_id = :cid LIMIT 1");
            $stmt->execute([':id' => $pedidoId, ':cid' => $clienteId]);
            $pedido = $stmt->fetch();
            if (!$pedido) responder(false, 'Pedido no encontrado.', 404);
            if (($pedido['estado'] ?? '') !== 'procesada') responder(false, 'Solo puedes confirmar pagos de pedidos procesados.', 422);

            $monto = (float) ($d['monto'] ?? $d['monto_pagado'] ?? $pedido['total'] ?? 0);
            if ($monto <= 0) responder(false, 'Monto inválido.', 422);

            DeudaCobro::asegurarTabla($db);
            $q = $db->prepare("SELECT id FROM deudas_cobros WHERE pedido_id = :pid AND tipo_pago = 'contado' ORDER BY id ASC LIMIT 1");
            $q->execute([':pid' => $pedidoId]);
            $deudaId = (int) ($q->fetchColumn() ?: 0);
            if ($deudaId <= 0) {
                $db->prepare("INSERT INTO deudas_cobros (pedido_id, cliente_id, tipo_pago, numero_cuota, monto, monto_pagado, fecha_vencimiento, estado, moneda, tasa_cambio)
                    VALUES (:pid,:cli,'contado',1,:monto,0,:fecha,'pendiente',:moneda,:tasa)")
                    ->execute([
                        ':pid' => $pedidoId,
                        ':cli' => $clienteId,
                        ':monto' => (float) $pedido['total'],
                        ':fecha' => date('Y-m-d'),
                        ':moneda' => (string) ($pedido['modo_tasa'] ?? 'USD'),
                        ':tasa' => (float) ($pedido['tasa_cambio'] ?? 1),
                    ]);
                $deudaId = (int) $db->lastInsertId();
            }

            $comprobante = $this->guardarComprobante($pedidoId);
            $pago = [
                'estado' => 'pendiente',
                'conservar_detalle' => true,
                'monto_pagado' => 0,
                'forma_pago' => trim((string) ($d['forma_pago'] ?? $d['metodo'] ?? 'transferencia')),
                'banco' => trim((string) ($d['banco'] ?? '')),
                'referencia' => trim((string) ($d['referencia'] ?? '')),
                'cedula' => trim((string) ($d['cedula'] ?? '')),
                'titular' => trim((string) ($d['titular'] ?? '')),
                'correo' => trim((string) ($d['correo'] ?? '')),
                'fecha_pago' => trim((string) ($d['fecha_pago'] ?? date('Y-m-d'))),
                'notas' => trim((string) ($d['notas'] ?? 'Confirmación web del cliente')),
                'tasa_cambio' => (float) ($d['tasa_cambio'] ?? $pedido['tasa_cambio'] ?? 1),
                'usuario_id' => null,
            ];
            if ($comprobante) $pago['comprobante'] = $comprobante;
            $deuda = DeudaCobro::registrarPago($deudaId, $pago);
            responder(true, ['mensaje' => 'Pago/confirmación registrado. Será verificado por la tienda.', 'pago' => $deuda], 201);
        } catch (Throwable $e) {
            responder(false, 'No se pudo registrar el pago: ' . $e->getMessage(), 500);
        }
    }
}
