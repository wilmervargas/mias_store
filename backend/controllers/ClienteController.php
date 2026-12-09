<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../core/Authz.php';
require_once __DIR__ . '/../models/Cliente.php';

class ClienteController
{
    public function listar(): void
    {
        try {
            Authz::requiere('clientes.ver');
            $filtros = [
                'q' => $_GET['q'] ?? '',
                'idestatus' => $_GET['idestatus'] ?? '',
            ];
            responder(true, Cliente::obtenerTodos($filtros), 200);
        } catch (Throwable $e) {
            responder(false, 'Error al listar clientes: ' . $e->getMessage(), 500);
        }
    }

    public function mostrar(int $id): void
    {
        try {
            Authz::requiere('clientes.ver');
            $cliente = Cliente::obtenerPorId($id);
            if (!$cliente) responder(false, "Cliente con ID #{$id} no encontrado", 404);
            responder(true, $cliente, 200);
        } catch (Throwable $e) {
            responder(false, $e->getMessage(), 500);
        }
    }

    public function crear(): void
    {
        try {
            Authz::requiere('clientes.crear');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) responder(false, 'Cuerpo de petición inválido. Se espera JSON', 400);
            $id = Cliente::crear($datos);
            $cliente = Cliente::obtenerPorId($id);
            responder(true, ['id' => $id, 'cliente' => $cliente, 'mensaje' => 'Cliente creado correctamente'], 201);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 400);
                } catch (PDOException $e) {
            if ($e->getCode() === '23000' || str_contains($e->getMessage(), 'Duplicate')) {
                $raw = $e->getMessage();
                if (stripos($raw, 'email') !== false) responder(false, 'Ya existe un cliente con ese correo electrónico.', 409);
                if (stripos($raw, 'codigo') !== false || stripos($raw, 'código') !== false) responder(false, 'Ya existe un cliente con ese código.', 409);
                responder(false, 'Conflicto de datos: el código o el correo ya está en uso por otro cliente.', 409);
            }
            responder(false, 'Error al crear cliente: ' . $e->getMessage(), 500);
        } catch (Throwable $e) {
            responder(false, 'Error al crear cliente: ' . $e->getMessage(), 500);
        }
    }

    public function actualizar(int $id): void
    {
        try {
            Authz::requiere('clientes.editar');
            $datos = json_decode(file_get_contents('php://input'), true);
            if (!is_array($datos)) responder(false, 'Cuerpo de petición inválido. Se espera JSON', 400);
            Cliente::actualizar($id, $datos);
            $cliente = Cliente::obtenerPorId($id);
            responder(true, ['cliente' => $cliente, 'mensaje' => 'Cliente actualizado correctamente'], 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 400);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 404);
                } catch (PDOException $e) {
            if ($e->getCode() === '23000' || str_contains($e->getMessage(), 'Duplicate')) {
                $raw = $e->getMessage();
                if (stripos($raw, 'email') !== false) responder(false, 'Ya existe un cliente con ese correo electrónico.', 409);
                if (stripos($raw, 'codigo') !== false) responder(false, 'Ya existe un cliente con ese código.', 409);
                responder(false, 'Conflicto de datos: el código o el correo ya está en uso por otro cliente.', 409);
            }
            responder(false, 'Error al actualizar cliente: ' . $e->getMessage(), 500);
        } catch (Throwable $e) {
            responder(false, 'Error al actualizar cliente: ' . $e->getMessage(), 500);
        }
    }

    public function eliminar(int $id): void
    {
        try {
            Authz::requiere('clientes.eliminar');
            Cliente::eliminar($id);
            responder(true, ['mensaje' => 'Cliente eliminado correctamente'], 200);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 404);
        } catch (Throwable $e) {
            responder(false, 'Error al eliminar cliente: ' . $e->getMessage(), 500);
        }
    }
}
