<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../models/ClienteAuth.php';
require_once __DIR__ . '/../models/DeudaCobro.php';
require_once __DIR__ . '/../models/CheckoutCliente.php';
require_once __DIR__ . '/../models/NotificacionCliente.php';
require_once __DIR__ . '/../models/NotificacionPanel.php';
require_once __DIR__ . '/../models/Empresa.php';

class ClientePedidoController
{
    private function clienteId(): int
    {
        if (session_status() !== PHP_SESSION_ACTIVE) Auth::iniciar('mias_store_cliente_sid');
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
            try {
                $qc = $db->prepare("SELECT id, numero_cuota, monto, monto_pagado, fecha_vencimiento, fecha_pago, estado, forma_pago, banco, referencia, comprobante, notas, moneda
                                    FROM deudas_cobros WHERE pedido_id = :id ORDER BY numero_cuota ASC, id ASC");
                $qc->execute([':id' => $id]);
                $pedido['cuotas'] = $qc->fetchAll() ?: [];
            } catch (Throwable $e) {
                $pedido['cuotas'] = [];
            }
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

            // Aviso operativo a administradores (best-effort): compra web
            // de contado o a credito. No debe bloquear la respuesta al cliente.
            $this->notificarPedidoWebAdmin($res['pedido'] ?? []);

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

    /**
     * Envía un WhatsApp a los administradores/staff y a los teléfonos de la
     * empresa cuando un cliente completa una compra en la web (contado o
     * crédito). Es best-effort: cualquier fallo se registra y se ignora.
     */
    private function notificarPedidoWebAdmin(array $pedido): void
    {
        try {
            $destinos = NotificacionPanel::telefonosDestinatariosStaff();
            if (!$destinos) return;

            $clienteNombre = trim((string) ($pedido['cliente_nombre'] ?? $pedido['nombre'] ?? 'Cliente'));
            $clienteRif = trim((string) ($pedido['cliente_rif'] ?? $pedido['rif'] ?? ''));
            $clienteTel = trim((string) ($pedido['cliente_telefono'] ?? $pedido['telefono'] ?? ''));
            $clienteEmail = trim((string) ($pedido['cliente_email'] ?? $pedido['email'] ?? ''));

            $numero = trim((string) ($pedido['numero_pedido'] ?? ''));
            if ($numero === '') $numero = (string) ($pedido['id'] ?? '');
            $tipoPago = strtolower(trim((string) ($pedido['tipo_pago'] ?? 'contado')));
            $tipoPagoTxt = $tipoPago === 'credito' ? 'Crédito' : 'Contado';
            $moneda = strtoupper(trim((string) ($pedido['moneda'] ?? 'USD')));
            $total = (float) ($pedido['total'] ?? 0);
            $entrega = trim((string) ($pedido['tipo_entrega'] ?? ''));
            $fecha = substr(trim((string) ($pedido['fecha_pedido'] ?? '')), 0, 10);
            $items = is_array($pedido['detalle'] ?? null) ? count($pedido['detalle']) : 0;

            $empresa = Empresa::obtener();
            $nombreEmpresa = trim((string) ($empresa['nombre_comercial'] ?? ''));
            if ($nombreEmpresa === '') $nombreEmpresa = trim((string) ($empresa['razon_social'] ?? ''));
            if ($nombreEmpresa === '') $nombreEmpresa = "Mia's Store";

            $lineas = [
                "*{$nombreEmpresa} - Nuevo pedido en la web*",
                '',
                'Alguien en la web está haciendo un trámite de Pedidos.',
                '',
                '*Datos del cliente:*',
                "- Nombre: {$clienteNombre}",
            ];
            if ($clienteRif !== '') $lineas[] = "- RIF/CI: {$clienteRif}";
            if ($clienteTel !== '') $lineas[] = "- Teléfono: {$clienteTel}";
            if ($clienteEmail !== '') $lineas[] = "- Correo: {$clienteEmail}";

            $lineas[] = '';
            $lineas[] = '*Datos del pedido:*';
            $lineas[] = "- Pedido: {$numero}";
            $lineas[] = "- Tipo de pago: {$tipoPagoTxt}";
            $lineas[] = '- Total: ' . number_format($total, 2, ',', '.') . ' ' . $moneda;
            if ($items > 0) $lineas[] = "- Artículos: {$items}";
            if ($entrega !== '') $lineas[] = "- Entrega: {$entrega}";
            if ($fecha !== '') $lineas[] = "- Fecha: {$fecha}";
            $lineas[] = '';
            $lineas[] = 'Verificar en el panel: Pedidos / Notificaciones.';

            $mensaje = implode("\n", $lineas);
            $enviados = 0;
            foreach ($destinos as $tel) {
                // Tiempo corto: es un aviso y no debe retrasar la compra.
                $r = $this->enviarWhatsApp($tel, $mensaje, 5);
                if (!empty($r['ok'])) $enviados++;
            }

            // Historial del pedido: el mensaje exacto que recibieron los telefonos.
            if ($enviados > 0) {
                NotificacionPanel::crear(
                    'pedido_whatsapp',
                    'Nuevo pedido web avisado por WhatsApp',
                    $mensaje,
                    [
                        'pedido_id' => (int) ($pedido['id'] ?? 0),
                        'cliente_id' => (int) ($pedido['cliente_id'] ?? 0),
                        'canal' => 'whatsapp',
                        'destinos' => $destinos,
                        'enviados' => $enviados,
                    ]
                );
            }
        } catch (Throwable $e) {
            error_log('[ClientePedido][notif_pedido_web] ' . $e->getMessage());
        }
    }

    /**
     * Avisa a un cliente NUEVO (sin crédito aprobado) que debe comunicarse con
     * los administradores de la tienda a través de los teléfonos de la empresa.
     * Se dispara desde el botón "Continuar al pago" del checkout.
     */
    public function avisoClienteNuevo(): void
    {
        $clienteId = $this->clienteId();
        try {
            $db = Database::conectar();
            $stmt = $db->prepare("SELECT nombre, telefono, credito_aprobado FROM clientes WHERE id = :id LIMIT 1");
            $stmt->execute([':id' => $clienteId]);
            $cliente = $stmt->fetch() ?: [];
            $nombre = trim((string) ($cliente['nombre'] ?? 'Cliente'));
            $telCliente = trim((string) ($cliente['telefono'] ?? ''));
            $esNuevo = (int) ($cliente['credito_aprobado'] ?? 0) !== 1;

            $empresa = Empresa::obtener();
            $telefonosEmpresa = array_values(array_filter(array_map('strval', $empresa['telefonos'] ?? [])));
            if (!$telefonosEmpresa && !empty($empresa['telefono'])) {
                $telefonosEmpresa = [(string) $empresa['telefono']];
            }

            // Si ya dejó de ser cliente nuevo, no se envía nada.
            if (!$esNuevo) {
                responder(true, [
                    'cliente_nuevo' => false,
                    'enviado' => false,
                    'telefonos' => $telefonosEmpresa,
                ], 200);
            }

            $nombreEmpresa = trim((string) ($empresa['nombre_comercial'] ?? ''));
            if ($nombreEmpresa === '') $nombreEmpresa = trim((string) ($empresa['razon_social'] ?? ''));
            if ($nombreEmpresa === '') $nombreEmpresa = 'la tienda';

            $listaTel = implode(' / ', array_map(static fn($t) => '+' . $t, $telefonosEmpresa));
            if ($listaTel === '') $listaTel = '(teléfonos no registrados, consúltalos en la página de la tienda)';

            $mensaje = "*{$nombreEmpresa} - Cliente nuevo*\n\n";
            $mensaje .= "Hola {$nombre}, gracias por tu interés en comprar con nosotros.\n\n";
            $mensaje .= "Como eres un cliente nuevo, para continuar con tu pedido comunícate con los administradores de la tienda a través de los siguientes teléfonos:\n";
            $mensaje .= "{$listaTel}\n\n";
            $mensaje .= "Ellos te ayudarán a completar tu compra.";

            $enviado = false;
            if ($telCliente !== '') {
                $res = $this->enviarWhatsApp($telCliente, $mensaje);
                $enviado = (bool) ($res['ok'] ?? false);
            }

            responder(true, [
                'cliente_nuevo' => true,
                'enviado' => $enviado,
                'telefonos' => $telefonosEmpresa,
                'mensaje' => $mensaje,
            ], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudo enviar el aviso al cliente: ' . $e->getMessage(), 500);
        }
    }

    public function avisoCarrito(): void
    {
        $clienteId = $this->clienteId();
        try {
            $db = Database::conectar();
            $stmt = $db->prepare("SELECT nombre, telefono FROM clientes WHERE id = :id LIMIT 1");
            $stmt->execute([':id' => $clienteId]);
            $cliente = $stmt->fetch() ?: [];
            $nombre = trim((string) ($cliente['nombre'] ?? 'Cliente'));
            $telCliente = trim((string) ($cliente['telefono'] ?? ''));

            $destinos = NotificacionPanel::telefonosDestinatariosStaff();
            $mensaje = "Mia's Store: {$nombre}" . ($telCliente !== '' ? " ({$telCliente})" : '') . " está en proceso de compra en la tienda web (carrito/pago). Por favor actualiza/verifica.";
            foreach ($destinos as $tel) {
                $this->enviarWhatsApp($tel, $mensaje);
            }
            responder(true, ['enviado' => count($destinos) > 0], 200);
        } catch (Throwable $e) {
            // No bloquear al cliente por un aviso interno.
            responder(true, ['enviado' => false], 200);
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
                'notas' => trim((string) ($d['notas'] ?? $d['notas_pago'] ?? $d['nota_pago'] ?? 'Confirmación web del cliente')),
                'tasa_cambio' => (float) ($d['tasa_cambio'] ?? $pedido['tasa_cambio'] ?? 1),
                'usuario_id' => null,
            ];
            if ($comprobante) $pago['comprobante'] = $comprobante;
            $deuda = DeudaCobro::registrarPago($deudaId, $pago);

            // Notificar a administración por WhatsApp (best-effort).
            $this->notificarConfirmacionPagoAdmin($pedidoId, $clienteId, $pago, (float) ($pedido['total'] ?? $monto));

            responder(true, ['mensaje' => 'Pago/confirmación registrado. Será verificado por la tienda.', 'pago' => $deuda], 201);
        } catch (Throwable $e) {
            responder(false, 'No se pudo registrar el pago: ' . $e->getMessage(), 500);
        }
    }

    public function registrarPagoCuota(): void
    {
        $clienteId = $this->clienteId();
        $d = $this->datosRequest();
        $pedidoId = (int) ($d['pedido_id'] ?? 0);
        $cuotaId = (int) ($d['cuota_id'] ?? $d['deuda_id'] ?? 0);
        if ($pedidoId <= 0 || $cuotaId <= 0) responder(false, 'Pedido o cuota inválida.', 422);

        try {
            $db = Database::conectar();
            $stmt = $db->prepare("SELECT id, cliente_id, estado, tipo_pago, total, tasa_cambio, modo_tasa FROM pedidos WHERE id = :id AND cliente_id = :cid LIMIT 1");
            $stmt->execute([':id' => $pedidoId, ':cid' => $clienteId]);
            $pedido = $stmt->fetch();
            if (!$pedido) responder(false, 'Pedido no encontrado.', 404);
            if (($pedido['estado'] ?? '') === 'anulada') responder(false, 'No puedes confirmar pagos de un pedido anulado.', 422);

            DeudaCobro::asegurarTabla($db);
            $q = $db->prepare("SELECT * FROM deudas_cobros WHERE id = :id AND pedido_id = :pid LIMIT 1");
            $q->execute([':id' => $cuotaId, ':pid' => $pedidoId]);
            $cuota = $q->fetch();
            if (!$cuota) responder(false, 'Cuota no encontrada para este pedido.', 404);

            $montoCuota = (float) ($cuota['monto'] ?? 0);
            $monto = (float) ($d['monto'] ?? $d['monto_pagado'] ?? $montoCuota);
            if ($monto <= 0) $monto = $montoCuota;
            if ($monto <= 0) responder(false, 'Monto inválido.', 422);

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
                'notas' => trim((string) ($d['notas'] ?? $d['notas_pago'] ?? $d['nota_pago'] ?? 'Confirmación web del cliente (cuota)')),
                'tasa_cambio' => (float) ($d['tasa_cambio'] ?? $cuota['tasa_cambio'] ?? $pedido['tasa_cambio'] ?? 1),
                'usuario_id' => null,
            ];
            if ($comprobante) $pago['comprobante'] = $comprobante;
            $deuda = DeudaCobro::registrarPago($cuotaId, $pago);

            $this->notificarConfirmacionPagoAdmin($pedidoId, $clienteId, $pago + ['cuota_id' => $cuotaId, 'numero_cuota' => $cuota['numero_cuota'] ?? null], (float) $monto);

            responder(true, ['mensaje' => 'Pago de cuota enviado. Será verificado por la tienda.', 'pago' => $deuda], 201);
        } catch (Throwable $e) {
            responder(false, 'No se pudo registrar el pago de la cuota: ' . $e->getMessage(), 500);
        }
    }

    private function notificarConfirmacionPagoAdmin(int $pedidoId, int $clienteId, array $pago, float $totalPedido): void
    {
        try {
            $db = Database::conectar();
            $stmt = $db->prepare("SELECT c.id, c.codigo, c.nombre, c.email, c.telefono, c.rif, c.origen,
                                         p.numero_pedido, p.factura_numero, p.total, p.moneda, p.modo_tasa, p.tasa_cambio
                                  FROM clientes c
                                  LEFT JOIN pedidos p ON p.id = :pid
                                  WHERE c.id = :cid LIMIT 1");
            $stmt->execute([':pid' => $pedidoId, ':cid' => $clienteId]);
            $info = $stmt->fetch() ?: [];

            $clienteNombre = trim((string) ($info['nombre'] ?? 'Cliente'));
            $clienteCodigo = trim((string) ($info['codigo'] ?? ''));
            $clienteEmail = trim((string) ($info['email'] ?? ''));
            $clienteTel = trim((string) ($info['telefono'] ?? ''));
            $clienteRif = trim((string) ($info['rif'] ?? ''));
            $origen = strtoupper(trim((string) ($info['origen'] ?? ''))) === 'CLIENTEWEB' ? 'Cliente web (nuevo/tienda)' : 'Cliente';
            $numPedido = trim((string) ($info['numero_pedido'] ?? ''));
            if ($numPedido === '') $numPedido = (string) $pedidoId;
            $factura = trim((string) ($info['factura_numero'] ?? ''));
            $moneda = trim((string) ($info['moneda'] ?? 'USD'));

            $lineas = [
                "*Mia's Store - Confirmacion de pago*",
                '',
                'Un cliente envio una confirmacion de pago desde la web.',
                '',
                '*Datos del cliente:*',
                "- Nombre: {$clienteNombre}",
            ];
            if ($clienteCodigo !== '') $lineas[] = "- Codigo: {$clienteCodigo}";
            if ($clienteRif !== '') $lineas[] = "- RIF/CI: {$clienteRif}";
            if ($clienteTel !== '') $lineas[] = "- Telefono: {$clienteTel}";
            if ($clienteEmail !== '') $lineas[] = "- Correo: {$clienteEmail}";
            $lineas[] = "- Tipo: {$origen}";

            $lineas[] = '';
            $lineas[] = '*Datos del pedido/pago:*';
            $lineas[] = "- Pedido: {$numPedido}";
            if ($factura !== '') $lineas[] = "- Factura: {$factura}";
            $lineas[] = '- Monto pedido: ' . number_format((float) ($info['total'] ?? $totalPedido), 2, ',', '.') . ' ' . $moneda;
            $montoReportado = (float) ($pago['monto_pagado'] ?? 0);
            if ($montoReportado <= 0) $montoReportado = $totalPedido;
            $lineas[] = '- Monto reportado: ' . number_format($montoReportado, 2, ',', '.') . ' ' . $moneda;
            if (!empty($pago['forma_pago'])) $lineas[] = '- Forma de pago: ' . $pago['forma_pago'];
            if (!empty($pago['banco'])) $lineas[] = '- Banco: ' . $pago['banco'];
            if (!empty($pago['referencia'])) $lineas[] = '- Referencia: ' . $pago['referencia'];
            if (!empty($pago['titular'])) $lineas[] = '- Titular: ' . $pago['titular'];
            if (!empty($pago['cedula'])) $lineas[] = '- Cédula/RIF pago: ' . $pago['cedula'];
            if (!empty($pago['correo'])) $lineas[] = '- Correo pago: ' . $pago['correo'];
            if (!empty($pago['fecha_pago'])) $lineas[] = '- Fecha pago: ' . $pago['fecha_pago'];
            if (!empty($pago['notas'])) $lineas[] = '- Notas: ' . $pago['notas'];
            if (!empty($pago['comprobante'])) $lineas[] = '- Comprobante: adjuntado en el sistema';

            $lineas[] = '';
            $lineas[] = 'Verificar en el panel: Deudas y Cobros / Pedidos.';

            $mensaje = implode("\n", $lineas);

            // Notificación visible en el dashboard (campana).
            try {
                $resumenPanel = "Cliente: {$clienteNombre}";
                if ($clienteCodigo !== '') $resumenPanel .= " ({$clienteCodigo})";
                if ($clienteTel !== '') $resumenPanel .= "\nTel: {$clienteTel}";
                if ($clienteEmail !== '') $resumenPanel .= "\nCorreo: {$clienteEmail}";
                $resumenPanel .= "\nPedido: {$numPedido}";
                $resumenPanel .= "\nMonto: " . number_format($montoReportado, 2, ',', '.') . " {$moneda}";
                if (!empty($pago['forma_pago'])) $resumenPanel .= "\nForma: {$pago['forma_pago']}";
                if (!empty($pago['banco'])) $resumenPanel .= "\nBanco: {$pago['banco']}";
                if (!empty($pago['referencia'])) $resumenPanel .= "\nRef: {$pago['referencia']}";
                if (!empty($pago['titular'])) $resumenPanel .= "\nTitular: {$pago['titular']}";
                if (!empty($pago['cedula'])) $resumenPanel .= "\nCI/RIF: {$pago['cedula']}";
                if (!empty($pago['notas'])) $resumenPanel .= "\nNotas: {$pago['notas']}";
                NotificacionPanel::crear(
                    'pago_confirmacion',
                    'Confirmacion de pago recibida',
                    $resumenPanel,
                    [
                        'pedido_id' => $pedidoId,
                        'cliente_id' => $clienteId,
                        'cliente_nombre' => $clienteNombre,
                        'cliente_telefono' => $clienteTel,
                        'cliente_email' => $clienteEmail,
                        'numero_pedido' => $numPedido,
                        'monto' => $montoReportado,
                        'moneda' => $moneda,
                        'forma_pago' => (string) ($pago['forma_pago'] ?? ''),
                        'referencia' => (string) ($pago['referencia'] ?? ''),
                    ]
                );
            } catch (Throwable $e) {
                error_log('[ClientePedido][notif_panel_pago] ' . $e->getMessage());
            }

            $destinos = NotificacionPanel::telefonosDestinatariosStaff();
            $enviados = 0;
            foreach ($destinos as $tel) {
                $r = $this->enviarWhatsApp($tel, $mensaje);
                if (!empty($r['ok'])) $enviados++;
            }
            if ($enviados > 0) {
                NotificacionPanel::crear(
                    'pago_whatsapp',
                    'Confirmacion de pago avisada por WhatsApp',
                    $mensaje,
                    [
                        'pedido_id' => $pedidoId,
                        'cliente_id' => $clienteId,
                        'canal' => 'whatsapp',
                        'enviados' => $enviados,
                    ]
                );
            }
        } catch (Throwable $e) {
            error_log('[ClientePedido][notif_pago_wa] ' . $e->getMessage());
        }
    }

    private function enviarWhatsApp(string $telefono, string $mensaje, int $timeoutSegundos = 20): array
    {
        $base = getenv('WHATSAPP_WS_URL') ?: 'http://127.0.0.1:3001';
        $url = rtrim($base, '/') . '/api/whatsapp/send';
        $payload = json_encode(['to' => $telefono, 'message' => $mensaje], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $payload,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Accept: application/json'],
            CURLOPT_TIMEOUT => max(1, $timeoutSegundos),
            CURLOPT_CONNECTTIMEOUT => 5,
        ]);
        $body = curl_exec($ch);
        $errno = curl_errno($ch);
        $error = curl_error($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        if ($errno !== 0 || $body === false) {
            error_log('[ClientePedido][whatsapp] ' . $error);
            return ['ok' => false, 'error' => $error];
        }
        $data = json_decode((string) $body, true);
        $ok = $status >= 200 && $status < 300 && (!isset($data['success']) || $data['success'] === true);
        if (!$ok) error_log('[ClientePedido][whatsapp] ' . ($data['error'] ?? 'error'));
        return ['ok' => $ok, 'data' => $data];
    }
}
