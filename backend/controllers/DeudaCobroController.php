<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../core/Authz.php';
require_once __DIR__ . '/../models/DeudaCobro.php';

class DeudaCobroController
{
    public function listar(): void
    {
        try {
            Authz::requiere('pedidos.ver');
            $filtros = [
                'q' => $_GET['q'] ?? '',
                'tipo_pago' => $_GET['tipo_pago'] ?? '',
                'estado' => $_GET['estado'] ?? '',
                'cliente_id' => $_GET['cliente_id'] ?? '',
            ];
            DeudaCobro::sincronizarTodo();
            $items = DeudaCobro::listarPedidos($filtros);
            $resumen = DeudaCobro::resumen([
                'q' => $filtros['q'],
                'tipo_pago' => $filtros['tipo_pago'],
                'cliente_id' => $filtros['cliente_id'],
            ]);
            responder(true, ['items' => $items, 'resumen' => $resumen], 200);
        } catch (Throwable $e) {
            responder(false, 'Error al listar deudas y cobros: ' . $e->getMessage(), 500);
        }
    }

    public function cuotas(int $pedidoId): void
    {
        try {
            Authz::requiere('pedidos.ver');
            $items = DeudaCobro::cuotasPedido($pedidoId);
            responder(true, ['items' => $items], 200);
        } catch (Throwable $e) {
            responder(false, 'Error al obtener cuotas: ' . $e->getMessage(), 500);
        }
    }

    public function guardarCuotas(int $pedidoId): void
    {
        try {
            Authz::requiere('pedidos.editar');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) $datos = [];
            $cuotas = $datos['cuotas'] ?? $datos;
            if (!is_array($cuotas)) {
                responder(false, 'Formato de cuotas invalido', 400);
                return;
            }
            $items = DeudaCobro::guardarCuotas($pedidoId, $cuotas);
            responder(true, ['items' => $items, 'mensaje' => 'Cuotas actualizadas'], 200);
        } catch (Throwable $e) {
            responder(false, 'Error al guardar cuotas: ' . $e->getMessage(), 400);
        }
    }

    public function registrarPago(int $id): void
    {
        try {
            $usuario = Authz::requiere('pedidos.editar');

            $contentType = (string) ($_SERVER['CONTENT_TYPE'] ?? $_SERVER['HTTP_CONTENT_TYPE'] ?? '');
            $esMultipart = stripos($contentType, 'multipart/form-data') !== false;
            if ($esMultipart) {
                $datos = $_POST;
            } else {
                $datos = json_decode(file_get_contents('php://input'), true);
                if (!is_array($datos)) $datos = [];
            }
            if (!isset($datos['usuario_id'])) $datos['usuario_id'] = (int) ($usuario['id'] ?? 0);

            // Captura/comprobante del pago (opcional).
            $quitar = isset($datos['quitar_comprobante']) && (string) $datos['quitar_comprobante'] === '1';
            if (isset($_FILES['comprobante']) && is_array($_FILES['comprobante']) && (int) ($_FILES['comprobante']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
                $archivo = $_FILES['comprobante'];
                if ((int) $archivo['error'] !== UPLOAD_ERR_OK) {
                    responder(false, 'No se pudo subir la captura del pago.', 400);
                    return;
                }
                $permitidas = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];
                $mime = (string) mime_content_type($archivo['tmp_name']);
                if (!isset($permitidas[$mime])) {
                    responder(false, 'La captura debe ser una imagen (JPG, PNG, WEBP o GIF).', 400);
                    return;
                }
                if ((int) $archivo['size'] > 5 * 1024 * 1024) {
                    responder(false, 'La captura supera el limite de 5 MB.', 400);
                    return;
                }
                $dir = __DIR__ . '/../imagenes/';
                if (!is_dir($dir)) {
                    mkdir($dir, 0777, true);
                }
                $nombre = 'pago_' . $id . '_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $permitidas[$mime];
                if (!move_uploaded_file($archivo['tmp_name'], $dir . $nombre)) {
                    responder(false, 'No se pudo guardar la captura del pago.', 500);
                    return;
                }
                $datos['comprobante'] = $nombre;
            } elseif ($quitar) {
                $datos['comprobante'] = '';
            }

            $row = DeudaCobro::registrarPago($id, $datos);
            if (!$row) {
                responder(false, 'Registro no encontrado', 404);
                return;
            }
            responder(true, ['item' => $row, 'mensaje' => 'Pago actualizado'], 200);
        } catch (Throwable $e) {
            responder(false, 'Error al registrar pago: ' . $e->getMessage(), 400);
        }
    }

    public function sincronizar(): void
    {
        try {
            Authz::requiere('pedidos.editar');
            $n = DeudaCobro::sincronizarTodo();
            responder(true, ['sincronizados' => $n, 'mensaje' => 'Sincronizacion completada'], 200);
        } catch (Throwable $e) {
            responder(false, 'Error al sincronizar: ' . $e->getMessage(), 500);
        }
    }
}
