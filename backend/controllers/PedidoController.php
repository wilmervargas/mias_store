<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../core/Authz.php';
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../models/Pedido.php';

class PedidoController
{
    public function listar(): void
    {
        try {
            Authz::requiere('pedidos.ver');
            $filtros = [
                'q' => $_GET['q'] ?? '',
                'estado' => $_GET['estado'] ?? '',
                'proveedor_id' => $_GET['proveedor_id'] ?? '',
                'desde' => $_GET['desde'] ?? '',
                'hasta' => $_GET['hasta'] ?? '',
            ];
            responder(true, Pedido::obtenerTodas($filtros), 200);
        } catch (Throwable $e) {
            responder(false, 'Error al listar pedidos: ' . $e->getMessage(), 500);
        }
    }

    public function mostrar(int $id): void
    {
        try {
            Authz::requiere('pedidos.ver');
            $pedido = Pedido::obtenerPorId($id);
            if (!$pedido) responder(false, "Pedido con ID #{$id} no encontrada", 404);
            responder(true, $pedido, 200);
        } catch (Throwable $e) {
            responder(false, $e->getMessage(), 500);
        }
    }

    public function crear(): void
    {
        try {
            Authz::requiere('pedidos.crear');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) responder(false, 'Cuerpo de petición inválido. Se espera JSON', 400);
            $usuarioId = (int) (Auth::id() ?? 0);
            $id = Pedido::crear($datos, $usuarioId);
            $pedido = Pedido::obtenerPorId($id);
            responder(true, ['id' => $id, 'pedido' => $pedido, 'mensaje' => 'Pedido guardada como borrador'], 201);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') responder(false, 'Conflicto de datos: el número de pedido o algún valor único ya está en uso. Intenta guardar nuevamente.', 409);
            responder(false, 'Error al crear pedido: ' . $e->getMessage(), 500);
        } catch (Throwable $e) {
            responder(false, 'Error al crear pedido: ' . $e->getMessage(), 500);
        }
    }

    public function actualizar(int $id): void
    {
        try {
            Authz::requiere('pedidos.editar');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) responder(false, 'Cuerpo de petición inválido. Se espera JSON', 400);
            Pedido::actualizar($id, $datos);
            $pedido = Pedido::obtenerPorId($id);
            responder(true, ['pedido' => $pedido, 'mensaje' => 'Borrador actualizado correctamente'], 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') responder(false, 'Conflicto de datos: algún valor único ya está en uso. Revisa la información e intenta nuevamente.', 409);
            responder(false, 'Error al actualizar pedido: ' . $e->getMessage(), 500);
        } catch (Throwable $e) {
            responder(false, 'Error al actualizar pedido: ' . $e->getMessage(), 500);
        }
    }

    public function procesar(int $id): void
    {
        try {
            Authz::requiere('pedidos.procesar');
            $usuarioId = (int) (Auth::id() ?? 0);
            $resultado = Pedido::procesar($id, $usuarioId);
            $pedido = Pedido::obtenerPorId($id);
            responder(true, ['resultado' => $resultado, 'pedido' => $pedido, 'mensaje' => 'Pedido procesada. El inventario fue actualizado.'], 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (Throwable $e) {
            responder(false, 'Error al procesar pedido: ' . $e->getMessage(), 500);
        }
    }

    public function revertir(int $id): void
    {
        try {
            $usuario = Authz::requiereAutenticado();
            Authz::requiere('pedidos.revertir');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) $datos = [];
            if ((int) ($usuario['is_superuser'] ?? 0) !== 1) {
                responder(false, 'Solo un superusuario puede revertir pedidos.', 403);
            }
            $password = (string) ($datos['password'] ?? $datos['clave'] ?? '');
            if ($password === '') {
                responder(false, 'Debes ingresar la contraseña de superusuario para revertir.', 400);
            }
            $db = Database::conectar();
            $stmt = $db->prepare('SELECT password_hash FROM users WHERE id = :id LIMIT 1');
            $stmt->execute([':id' => (int) $usuario['id']]);
            $hash = $stmt->fetchColumn();
            if (!$hash || !password_verify($password, (string) $hash)) {
                responder(false, 'Contraseña de superusuario incorrecta.', 403);
            }
            $usuarioId = (int) ($usuario['id'] ?? 0);
            $motivo = trim((string) ($datos['motivo'] ?? ''));
            $resultado = Pedido::revertir($id, $usuarioId, $motivo);
            $pedido = Pedido::obtenerPorId($id);
            responder(true, ['resultado' => $resultado, 'pedido' => $pedido, 'mensaje' => 'Pedido revertido correctamente'], 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (Throwable $e) {
            responder(false, 'Error al revertir pedido: ' . $e->getMessage(), 500);
        }
    }

    public function eliminar(int $id): void
    {
        try {
            Authz::requiere('pedidos.eliminar');
            Pedido::eliminar($id);
            responder(true, ['mensaje' => 'Pedido eliminada correctamente'], 200);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (Throwable $e) {
            responder(false, 'Error al eliminar pedido: ' . $e->getMessage(), 500);
        }
    }

    public function cuotas(int $id): void
    {
        try {
            Authz::requiere('pedidos.ver');
            $cuotas = Pedido::obtenerCuotas($id);
            responder(true, $cuotas, 200);
        } catch (Throwable $e) {
            responder(false, 'Error al obtener cuotas: ' . $e->getMessage(), 500);
        }
    }

    public function guardarCuotas(int $id): void
    {
        try {
            Authz::requiere('pedidos.editar');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) $datos = [];
            $cuotas = $datos['cuotas'] ?? $datos;
            if (!is_array($cuotas)) responder(false, 'Formato de cuotas inválido', 400);
            $res = Pedido::guardarCuotas($id, $cuotas);
            responder(true, ['cuotas' => $res, 'mensaje' => 'Cuotas actualizadas'], 200);
        } catch (Throwable $e) {
            responder(false, 'Error al guardar cuotas: ' . $e->getMessage(), 400);
        }
    }

    public function pagarCuota(int $id, int $cuotaId): void
    {
        try {
            Authz::requiere('pedidos.editar');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) $datos = [];
            $datos['usuario_id'] = (int) (Auth::id() ?? 0);
            $res = Pedido::registrarPagoCuota($id, $cuotaId, $datos);
            responder(true, ['cuotas' => $res, 'mensaje' => 'Cuota actualizada'], 200);
        } catch (Throwable $e) {
            responder(false, 'Error al registrar pago: ' . $e->getMessage(), 400);
        }
    }

    public function registrarPago(int $id): void
    {
        try {
            Authz::requiere('pedidos.editar');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) $datos = [];
            if (!isset($datos['forma_pago']) && isset($datos['metodo'])) $datos['forma_pago'] = $datos['metodo'];
            if (!isset($datos['monto_pagado']) && isset($datos['monto'])) $datos['monto_pagado'] = $datos['monto'];
            $datos['usuario_id'] = (int) (Auth::id() ?? 0);
            $pedido = Pedido::registrarPagoContado($id, $datos);
            responder(true, ['pedido' => $pedido, 'mensaje' => 'Pago registrado en deudas y cobros'], 200);
        } catch (Throwable $e) {
            responder(false, 'Error al registrar pago: ' . $e->getMessage(), 400);
        }
    }

    public function entregar(int $id): void
    {
        try {
            $usuario = Authz::requiere('pedidos.editar');
            $uid = (int) ($usuario['id'] ?? 0);
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) $datos = [];
            $tipoEntrega = isset($datos['tipo_entrega']) ? (string) $datos['tipo_entrega'] : null;
            $pedido = Pedido::marcarEntregado($id, $uid, $tipoEntrega);
            responder(true, ['pedido' => $pedido, 'mensaje' => 'Pedido marcado como entregado'], 200);
        } catch (Throwable $e) {
            responder(false, 'Error al marcar entregado: ' . $e->getMessage(), 400);
        }
    }
}
