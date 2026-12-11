<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../core/Authz.php';
require_once __DIR__ . '/../models/NotificacionPanel.php';

class NotificacionPanelController
{
    private function usuarioId(): int
    {
        $usuario = Authz::requiereAutenticado();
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

    /** Historial de notificaciones de un pedido/cobranza. */
    public function porPedido(int $pedidoId): void
    {
        $usuarioId = $this->usuarioId();
        try {
            $limite = isset($_GET['limite']) ? (int) $_GET['limite'] : 100;
            responder(true, NotificacionPanel::listarPorPedido($usuarioId, $pedidoId, $limite), 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudo cargar el historial del pedido: ' . $e->getMessage(), 500);
        }
    }

    /** Cantidad de notificaciones pendientes por pedido (burbujas). */
    public function pendientesPorPedido(): void
    {
        $usuarioId = $this->usuarioId();
        try {
            $ids = [];
            if (isset($_GET['pedidos'])) {
                $ids = array_map('intval', explode(',', (string) $_GET['pedidos']));
            }
            responder(true, ['por_pedido' => (object) NotificacionPanel::pendientesPorPedido($usuarioId, $ids)], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudieron cargar las notificaciones pendientes: ' . $e->getMessage(), 500);
        }
    }

    /** Marca como leidas todas las notificaciones de un pedido. */
    public function leerPedido(int $pedidoId): void
    {
        $usuarioId = $this->usuarioId();
        try {
            $n = NotificacionPanel::marcarLeidasPorPedido($usuarioId, $pedidoId);
            responder(true, ['pedido_id' => $pedidoId, 'actualizadas' => $n], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudieron marcar las notificaciones del pedido.', 500);
        }
    }
}
