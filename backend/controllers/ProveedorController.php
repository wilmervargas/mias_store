<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../core/Authz.php';
require_once __DIR__ . '/../models/Proveedor.php';

class ProveedorController
{
    public function listar(): void
    {
        try {
            Authz::requiere('proveedores.ver');
            $filtros = [
                'q' => $_GET['q'] ?? '',
                'idestatus' => $_GET['idestatus'] ?? '',
            ];
            responder(true, Proveedor::obtenerTodos($filtros), 200);
        } catch (Throwable $e) {
            responder(false, 'Error al listar proveedores: ' . $e->getMessage(), 500);
        }
    }

    public function mostrar(int $id): void
    {
        try {
            Authz::requiere('proveedores.ver');
            $proveedor = Proveedor::obtenerPorId($id);
            if (!$proveedor) responder(false, "Proveedor con ID #{$id} no encontrado", 404);
            responder(true, $proveedor, 200);
        } catch (Throwable $e) {
            responder(false, $e->getMessage(), 500);
        }
    }

    public function crear(): void
    {
        try {
            Authz::requiere('proveedores.crear');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) responder(false, 'Cuerpo de petición inválido. Se espera JSON', 400);
            $id = Proveedor::crear($datos);
            $proveedor = Proveedor::obtenerPorId($id);
            responder(true, ['id' => $id, 'proveedor' => $proveedor, 'mensaje' => 'Proveedor creado correctamente'], 201);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') responder(false, 'Conflicto de datos: el código u otro valor único ya está en uso.', 409);
            responder(false, 'Error al crear proveedor: ' . $e->getMessage(), 500);
        } catch (Throwable $e) {
            responder(false, 'Error al crear proveedor: ' . $e->getMessage(), 500);
        }
    }

    public function actualizar(int $id): void
    {
        try {
            Authz::requiere('proveedores.editar');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) responder(false, 'Cuerpo de petición inválido. Se espera JSON', 400);
            Proveedor::actualizar($id, $datos);
            $proveedor = Proveedor::obtenerPorId($id);
            responder(true, ['proveedor' => $proveedor, 'mensaje' => 'Proveedor actualizado correctamente'], 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 404);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') responder(false, 'Conflicto de datos: el código u otro valor único ya está en uso.', 409);
            responder(false, 'Error al actualizar proveedor: ' . $e->getMessage(), 500);
        } catch (Throwable $e) {
            responder(false, 'Error al actualizar proveedor: ' . $e->getMessage(), 500);
        }
    }

    public function eliminar(int $id): void
    {
        try {
            Authz::requiere('proveedores.eliminar');
            Proveedor::eliminar($id);
            responder(true, ['mensaje' => 'Proveedor eliminado correctamente'], 200);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 404);
        } catch (Throwable $e) {
            responder(false, 'Error al eliminar proveedor: ' . $e->getMessage(), 500);
        }
    }
}
