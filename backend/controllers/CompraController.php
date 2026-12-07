<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../core/Authz.php';
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../models/Compra.php';

class CompraController
{
    public function listar(): void
    {
        try {
            Authz::requiere('compras.ver');
            $filtros = [
                'q' => $_GET['q'] ?? '',
                'estado' => $_GET['estado'] ?? '',
                'proveedor_id' => $_GET['proveedor_id'] ?? '',
                'desde' => $_GET['desde'] ?? '',
                'hasta' => $_GET['hasta'] ?? '',
                'con_detalle' => $_GET['con_detalle'] ?? '',
            ];
            responder(true, Compra::obtenerTodas($filtros), 200);
        } catch (Throwable $e) {
            responder(false, 'Error al listar compras: ' . $e->getMessage(), 500);
        }
    }

    public function mostrar(int $id): void
    {
        try {
            Authz::requiere('compras.ver');
            $compra = Compra::obtenerPorId($id);
            if (!$compra) responder(false, "Compra con ID #{$id} no encontrada", 404);
            responder(true, $compra, 200);
        } catch (Throwable $e) {
            responder(false, $e->getMessage(), 500);
        }
    }

    public function crear(): void
    {
        try {
            Authz::requiere('compras.crear');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) responder(false, 'Cuerpo de petición inválido. Se espera JSON', 400);
            $usuarioId = (int) (Auth::id() ?? 0);
            $id = Compra::crear($datos, $usuarioId);
            $compra = Compra::obtenerPorId($id);
            responder(true, ['id' => $id, 'compra' => $compra, 'mensaje' => 'Compra guardada como borrador'], 201);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') responder(false, 'Conflicto de datos: el número de compra o algún valor único ya está en uso. Intenta guardar nuevamente.', 409);
            responder(false, 'Error al crear compra: ' . $e->getMessage(), 500);
        } catch (Throwable $e) {
            responder(false, 'Error al crear compra: ' . $e->getMessage(), 500);
        }
    }

    public function actualizar(int $id): void
    {
        try {
            Authz::requiere('compras.editar');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) responder(false, 'Cuerpo de petición inválido. Se espera JSON', 400);
            Compra::actualizar($id, $datos);
            $compra = Compra::obtenerPorId($id);
            responder(true, ['compra' => $compra, 'mensaje' => 'Borrador actualizado correctamente'], 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') responder(false, 'Conflicto de datos: algún valor único ya está en uso. Revisa la información e intenta nuevamente.', 409);
            responder(false, 'Error al actualizar compra: ' . $e->getMessage(), 500);
        } catch (Throwable $e) {
            responder(false, 'Error al actualizar compra: ' . $e->getMessage(), 500);
        }
    }

    public function procesar(int $id): void
    {
        try {
            Authz::requiere('compras.procesar');
            $usuarioId = (int) (Auth::id() ?? 0);
            $resultado = Compra::procesar($id, $usuarioId);
            $compra = Compra::obtenerPorId($id);
            responder(true, ['resultado' => $resultado, 'compra' => $compra, 'mensaje' => 'Compra procesada. El inventario fue actualizado.'], 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (Throwable $e) {
            responder(false, 'Error al procesar compra: ' . $e->getMessage(), 500);
        }
    }

    public function revertir(int $id): void
    {
        try {
            $usuario = Authz::requiereAutenticado();
            Authz::requiere('compras.revertir');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) $datos = [];
            if ((int) ($usuario['is_superuser'] ?? 0) !== 1) {
                responder(false, 'Solo un superusuario puede revertir compras.', 403);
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
            $resultado = Compra::revertir($id, $usuarioId, $motivo);
            $compra = Compra::obtenerPorId($id);
            responder(true, ['resultado' => $resultado, 'compra' => $compra, 'mensaje' => 'Compra revertida correctamente'], 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (Throwable $e) {
            responder(false, 'Error al revertir compra: ' . $e->getMessage(), 500);
        }
    }

    public function eliminar(int $id): void
    {
        try {
            Authz::requiere('compras.eliminar');
            Compra::eliminar($id);
            responder(true, ['mensaje' => 'Compra eliminada correctamente'], 200);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (Throwable $e) {
            responder(false, 'Error al eliminar compra: ' . $e->getMessage(), 500);
        }
    }
}
