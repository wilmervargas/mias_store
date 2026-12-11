<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../models/ResenaProducto.php';
require_once __DIR__ . '/../models/ClienteAuth.php';

class ResenaProductoController
{
    private function clienteSesion(): ?array
    {
        if (session_status() !== PHP_SESSION_ACTIVE) Auth::iniciar('mias_store_cliente_sid');
        $clienteId = (int) ($_SESSION['cliente_id'] ?? 0);
        $usuarioId = (int) ($_SESSION['tienda_user_id'] ?? 0);
        if ($clienteId <= 0) return null;
        $cliente = ClienteAuth::validarSesionCliente($clienteId, $usuarioId);
        if (!$cliente) return null;
        return ['cliente_id' => $clienteId, 'usuario_id' => $usuarioId > 0 ? $usuarioId : null, 'nombre' => (string)($cliente['nombre'] ?? '')];
    }

    private function cuerpo(): array
    {
        $d = json_decode(file_get_contents('php://input'), true);
        return is_array($d) ? $d : [];
    }

    /** GET /?url=resenas&producto_id=ID */
    public function listar(): void
    {
        $productoId = (int) ($_GET['producto_id'] ?? $_GET['producto'] ?? 0);
        if ($productoId <= 0) responder(false, 'Producto inválido.', 422);
        try {
            $data = ResenaProducto::listarPorProducto($productoId, [
                'tipo' => $_GET['tipo'] ?? '',
                'limite' => $_GET['limite'] ?? 50,
            ]);
            responder(true, $data, 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudieron cargar las reseñas: ' . $e->getMessage(), 500);
        }
    }

    /** POST /?url=resenas */
    public function crear(): void
    {
        $d = $this->cuerpo();
        $sesion = $this->clienteSesion();
        try {
            $payload = [
                'producto_id' => (int) ($d['producto_id'] ?? 0),
                'tipo' => (string) ($d['tipo'] ?? 'resena'),
                'comentario' => (string) ($d['comentario'] ?? ''),
                'calificacion' => $d['calificacion'] ?? null,
                'nombre_autor' => (string) ($d['nombre_autor'] ?? ($sesion['nombre'] ?? '')),
                'cliente_id' => $sesion['cliente_id'] ?? null,
                'usuario_id' => $sesion['usuario_id'] ?? null,
            ];
            $item = ResenaProducto::crear($payload);
            $resumen = ResenaProducto::resumenProducto((int) $payload['producto_id']);
            responder(true, ['item' => $item, 'resumen' => $resumen], 201);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 422);
        } catch (Throwable $e) {
            responder(false, 'No se pudo guardar la reseña.', 500);
        }
    }

    /** POST /?url=resenas/{id}/responder (admin/vendedor dashboard session) */
    public function responderResena(int $id): void
    {
        // Solo staff del panel puede responder
        Auth::iniciar();
        $usuario = Auth::usuario();
        if (!$usuario) responder(false, 'No autorizado.', 401);
        $d = $this->cuerpo();
        $respuesta = (string) ($d['respuesta'] ?? '');
        $nombre = (string) ($usuario['full_name'] ?? ($usuario['nombre'] ?? "Mia's Store"));
        try {
            $item = ResenaProducto::responder($id, $respuesta, $nombre);
            responder(true, $item, 200);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 422);
        } catch (Throwable $e) {
            responder(false, 'No se pudo responder.', 500);
        }
    }
}
