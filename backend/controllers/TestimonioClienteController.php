<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../core/Authz.php';
require_once __DIR__ . '/../models/TestimonioCliente.php';
require_once __DIR__ . '/../models/Rol.php';

class TestimonioClienteController
{
    private function puedeGestionar(): bool
    {
        // Sesión panel (dashboard): admin/superusuario o roles vendedor/operador/admin
        $usuario = Auth::usuario();
        if ($usuario) {
            if ((int) ($usuario['is_superuser'] ?? 0) === 1) return true;
            $roles = Rol::obtenerDeUsuario((int) $usuario['id']);
            foreach ($roles as $rol) {
                $name = strtoupper(trim((string) ($rol['name'] ?? '')));
                if (in_array($name, ['ADMIN', 'ADMINISTRADOR', 'VENDEDOR', 'OPERADOR'], true)) return true;
            }
            // permiso genérico si existe
            if (Authz::puede('empresa.editar') || Authz::puede('productos.editar')) return true;
        }

        // Sesión de vendedor abierta en frontend (usa mismo login de panel)
        if (session_status() !== PHP_SESSION_ACTIVE) {
            // no forzar inicio aquí
        }
        return false;
    }

    private function requiereGestion(): void
    {
        if (!$this->puedeGestionar()) {
            responder(false, 'No tienes permisos para gestionar testimonios.', 403);
        }
    }

    /** GET /?url=testimonios */
    public function listar(): void
    {
        try {
            if (session_status() !== PHP_SESSION_ACTIVE) { Auth::iniciar(); }
            $todos = isset($_GET['todos']) && $this->puedeGestionar();
            responder(true, TestimonioCliente::listar(!$todos ? true : false), 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudieron cargar los testimonios.', 500);
        }
    }

    /** POST /?url=testimonios (multipart/form-data) */
    public function crear(): void
    {
        try {
            $this->requiereGestion();
            $nombre = trim((string) ($_POST['nombre_cliente'] ?? ''));
            $opinion = trim((string) ($_POST['opinion'] ?? ''));
            $calificacion = isset($_POST['calificacion']) && $_POST['calificacion'] !== '' ? (int) $_POST['calificacion'] : null;

            $archivo = null;
            $tipoMedia = 'imagen';
            if (isset($_FILES['archivo']) && ($_FILES['archivo']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
                $guardado = TestimonioCliente::guardarArchivo($_FILES['archivo']);
                $archivo = $guardado['archivo'];
                $tipoMedia = $guardado['tipo_media'];
            }

            $item = TestimonioCliente::crear([
                'nombre_cliente' => $nombre,
                'opinion' => $opinion,
                'calificacion' => $calificacion,
                'tipo_media' => $tipoMedia,
                'archivo' => $archivo,
            ]);
            responder(true, $item, 201);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 422);
        } catch (Throwable $e) {
            responder(false, 'No se pudo guardar el testimonio.', 500);
        }
    }

    /** DELETE /?url=testimonios/{id} */
    public function eliminar(int $id): void
    {
        try {
            $this->requiereGestion();
            TestimonioCliente::eliminar($id);
            responder(true, ['id' => $id], 200);
        } catch (RuntimeException $e) {
            responder(false, $e->getMessage(), 422);
        } catch (Throwable $e) {
            responder(false, 'No se pudo eliminar el testimonio.', 500);
        }
    }
}
