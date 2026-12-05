<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../core/Authz.php';
require_once __DIR__ . '/../models/Usuario.php';

class SeguridadController
{
    /** POST /?url=seguridad/cambiar-password (clave propia) */
    public function cambiarPassword(): void
    {
        try {
            $actor = Authz::requiereAutenticado();
            $datos = cuerpoJson();

            $actual = (string) ($datos['password_actual'] ?? '');
            $nueva = (string) ($datos['password_nueva'] ?? '');
            $confirmacion = (string) ($datos['password_confirmacion'] ?? '');

            if ($actual === '') {
                responder(false, 'Debes indicar tu contraseña actual.', 400);
            }

            if (!password_verify($actual, (string) $actor['password_hash'])) {
                responder(false, 'La contraseña actual no es correcta.', 400);
            }

            if ($this->longitud($nueva) < 8) {
                responder(false, 'La nueva contraseña debe tener al menos 8 caracteres.', 400);
            }

            if ($confirmacion !== '' && $nueva !== $confirmacion) {
                responder(false, 'La nueva contraseña y su confirmación no coinciden.', 400);
            }

            if (password_verify($nueva, (string) $actor['password_hash'])) {
                responder(false, 'La nueva contraseña debe ser diferente a la actual.', 400);
            }

            Usuario::actualizarPassword((int) $actor['id'], Auth::hashear($nueva));

            // Renueva el identificador de sesion despues de cambiar la clave.
            session_regenerate_id(true);
            $_SESSION['user_id'] = (int) $actor['id'];
            Auth::refrescar();

            responder(true, ['mensaje' => 'Tu contraseña fue actualizada correctamente.'], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudo cambiar la contraseña: ' . $e->getMessage(), 500);
        }
    }

    /** POST /?url=seguridad/restablecer-password (clave de otro usuario) */
    public function restablecerPassword(): void
    {
        try {
            $actor = Authz::requiere('seguridad.claves');
            $datos = cuerpoJson();

            $usuarioId = (int) ($datos['user_id'] ?? 0);
            $email = Auth::normalizarEmail((string) ($datos['email'] ?? ''));

            $objetivo = null;
            if ($usuarioId > 0) {
                $objetivo = Usuario::buscarPorId($usuarioId);
            } elseif ($email !== '') {
                $objetivo = Usuario::buscarPorEmail($email);
            }

            if (!$objetivo) {
                responder(false, 'No se encontró el usuario indicado.', 404);
            }

            $esSuperActor = (int) $actor['is_superuser'] === 1;
            if ((int) $objetivo['is_superuser'] === 1 && !$esSuperActor) {
                responder(false, 'Solo un superusuario puede restablecer la clave de otro superusuario.', 403);
            }

            $password = (string) ($datos['password'] ?? '');
            $generada = false;

            if (trim($password) === '') {
                $password = Auth::generarClaveTemporal(14);
                $generada = true;
            } elseif ($this->longitud($password) < 8) {
                responder(false, 'La nueva contraseña debe tener al menos 8 caracteres.', 400);
            }

            Usuario::actualizarPassword((int) $objetivo['id'], Auth::hashear($password));

            if ((int) $objetivo['id'] === (int) $actor['id']) {
                session_regenerate_id(true);
                $_SESSION['user_id'] = (int) $actor['id'];
                Auth::refrescar();
            }

            responder(true, [
                'mensaje'           => 'Clave restablecida correctamente.',
                'usuario'           => [
                    'id'        => (int) $objetivo['id'],
                    'full_name' => (string) $objetivo['full_name'],
                    'email'     => (string) $objetivo['email'],
                ],
                'password_temporal' => $generada ? $password : null,
            ], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudo restablecer la clave: ' . $e->getMessage(), 500);
        }
    }

    /** POST /?url=seguridad/limpiar-datos (solo superusuario) */
    public function limpiarDatos(): void
    {
        try {
            $actor = Authz::requiereAutenticado();
            if ((int) $actor['is_superuser'] !== 1) {
                responder(false, 'Solo un superusuario puede ejecutar esta acción.', 403);
            }

            $datos = cuerpoJson();
            $password = (string) ($datos['password'] ?? '');
            $confirmacion = trim((string) ($datos['confirmacion'] ?? ''));

            if ($password === '') {
                responder(false, 'Debes ingresar tu contraseña para confirmar.', 400);
            }

            if (!password_verify($password, (string) $actor['password_hash'])) {
                responder(false, 'La contraseña ingresada no es correcta.', 400);
            }

            if ($confirmacion !== 'LIMPIAR') {
                responder(false, 'Debes confirmar la limpieza escribiendo LIMPIAR.', 400);
            }

            $resultado = $this->ejecutarLimpieza();

            responder(true, [
                'mensaje' => 'Limpieza de datos completada correctamente.',
                'tablas_limpiadas' => $resultado['limpiadas'],
                'almacenes_conservados' => $resultado['almacenes_conservados'],
                'ubicaciones_conservadas' => $resultado['ubicaciones_conservadas'],
            ], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudo completar la limpieza: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Limpia tablas operativas y conserva catálogos/configuración indicados.
     * Solo se conservan almacenes/ubicaciones de "Almacen Principal".
     */
    private function ejecutarLimpieza(): array
    {
        require_once __DIR__ . '/../config/Database.php';
        $db = Database::conectar();

        $conservar = [
            'users',
            'usuarios',
            'empresa',
            'empresa_documentos',
            'empresa_registros_mercantiles',
            'unidades',
            'colores',
            'tallas',
            'marcas',
            'modelos',
            'tasas_cambio',
            'dolar',
            'categorias',
            'subcategorias',
            'roles',
            'permissions',
            'role_permissions',
            'user_roles',
            'user_permissions',
            'estatus',
            'tipos_ubicacion',
            'almacenes',
            'ubicaciones',
        ];

        $stmt = $db->query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'");
        $tablas = [];
        foreach ($stmt->fetchAll(PDO::FETCH_NUM) as $fila) {
            $tablas[] = (string) $fila[0];
        }

        $db->exec('SET FOREIGN_KEY_CHECKS = 0');
        $db->beginTransaction();

        try {
            $limpiadas = [];

            // Almacenes: conservar solo Almacen Principal
            $idsAlmacenPrincipal = $this->idsAlmacenPrincipal($db);
            if ($idsAlmacenPrincipal) {
                $in = implode(',', array_map('intval', $idsAlmacenPrincipal));
                $db->exec("DELETE FROM ubicaciones WHERE almacen_id NOT IN ({$in})");
                $db->exec("DELETE FROM almacenes WHERE id NOT IN ({$in})");
            } else {
                // Si no existe, no borrar almacenes/ubicaciones para evitar dejar sistema inconsistente
                throw new RuntimeException('No se encontró "Almacen Principal". No se realizó la limpieza.');
            }

            foreach ($tablas as $tabla) {
                if (in_array($tabla, $conservar, true)) {
                    continue;
                }
                $db->exec('DELETE FROM `' . str_replace('`', '``', $tabla) . '`');
                $limpiadas[] = $tabla;
            }

            // Limpiar ubicaciones que no pertenezcan a almacen principal ya se hizo;
            // mantener ubicaciones del almacen principal intactas.

            $db->commit();
        } catch (Throwable $e) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            $db->exec('SET FOREIGN_KEY_CHECKS = 1');
            throw $e;
        }

        $db->exec('SET FOREIGN_KEY_CHECKS = 1');

        $almacenesConservados = 0;
        $ubicacionesConservadas = 0;
        $idsAlmacenPrincipal = $this->idsAlmacenPrincipal($db);
        if ($idsAlmacenPrincipal) {
            $in = implode(',', array_map('intval', $idsAlmacenPrincipal));
            $almacenesConservados = (int) $db->query("SELECT COUNT(*) FROM almacenes WHERE id IN ({$in})")->fetchColumn();
            $ubicacionesConservadas = (int) $db->query("SELECT COUNT(*) FROM ubicaciones WHERE almacen_id IN ({$in})")->fetchColumn();
        }

        sort($limpiadas);

        return [
            'limpiadas' => $limpiadas,
            'almacenes_conservados' => $almacenesConservados,
            'ubicaciones_conservadas' => $ubicacionesConservadas,
        ];
    }

    private function idsAlmacenPrincipal(PDO $db): array
    {
        $stmt = $db->prepare("SELECT id FROM almacenes WHERE LOWER(TRIM(nombre)) = LOWER(TRIM(:nombre))");
        $stmt->execute([':nombre' => 'Almacen Principal']);
        $ids = array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
        return array_values(array_filter($ids, static fn(int $id): bool => $id > 0));
    }

    private function longitud(string $texto): int
    {
        return function_exists('mb_strlen') ? mb_strlen($texto, 'UTF-8') : strlen($texto);
    }
}
