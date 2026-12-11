<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../models/ClienteAuth.php';
require_once __DIR__ . '/../models/NotificacionCliente.php';

class NotificacionClienteController
{
    private function usuarioId(): int
    {
        if (session_status() !== PHP_SESSION_ACTIVE) Auth::iniciar('mias_store_cliente_sid');
        $clienteId = (int) ($_SESSION['cliente_id'] ?? 0);
        $usuarioId = (int) ($_SESSION['tienda_user_id'] ?? 0);

        if ($clienteId <= 0 || $usuarioId <= 0) {
            responder(false, 'Debes iniciar sesión como cliente.', 401);
        }

        $cliente = ClienteAuth::validarSesionCliente($clienteId, $usuarioId);
        if (!$cliente) {
            unset($_SESSION['cliente_id'], $_SESSION['tienda_user_id']);
            responder(false, 'Sesión inválida.', 401);
        }

        return $usuarioId;
    }

    public function listar(): void
    {
        $usuarioId = $this->usuarioId();
        try {
            responder(true, NotificacionCliente::listarNoLeidas($usuarioId), 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudieron cargar las notificaciones: ' . $e->getMessage(), 500);
        }
    }

    public function leer(int $id): void
    {
        $usuarioId = $this->usuarioId();
        try {
            NotificacionCliente::marcarLeida($id, $usuarioId);
            responder(true, ['id' => $id], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudo marcar la notificación.', 500);
        }
    }

    public function leerTodas(): void
    {
        $usuarioId = $this->usuarioId();
        try {
            $n = NotificacionCliente::marcarTodas($usuarioId);
            responder(true, ['actualizadas' => $n], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudieron marcar las notificaciones.', 500);
        }
    }
}
