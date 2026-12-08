<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../models/NotificacionPanel.php';

class NotificacionPanelController
{
    private function usuarioId(): int
    {
        $usuario = Auth::requerirAutenticado();
        $id = (int) ($usuario['id'] ?? 0);
        if ($id <= 0) responder(false, 'No autorizado.', 401);
        return $id;
    }

    public function listar(): void
    {
        $usuarioId = $this->usuarioId();
        try {
            responder(true, NotificacionPanel::listarNoLeidas($usuarioId), 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudieron cargar las notificaciones: ' . $e->getMessage(), 500);
        }
    }

    public function historial(): void
    {
        $usuarioId = $this->usuarioId();
        try {
            $limite = isset($_GET['limite']) ? (int) $_GET['limite'] : 30;
            responder(true, NotificacionPanel::listarHistorial($usuarioId, $limite), 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudo cargar el historial de notificaciones: ' . $e->getMessage(), 500);
        }
    }

    public function leer(int $id): void
    {
        $usuarioId = $this->usuarioId();
        try {
            NotificacionPanel::marcarLeida($id, $usuarioId);
            responder(true, ['id' => $id], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudo marcar la notificación.', 500);
        }
    }

    public function leerTodas(): void
    {
        $usuarioId = $this->usuarioId();
        try {
            $n = NotificacionPanel::marcarTodas($usuarioId);
            responder(true, ['actualizadas' => $n], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudieron marcar las notificaciones.', 500);
        }
    }
}
