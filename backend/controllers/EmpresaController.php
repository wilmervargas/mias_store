<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../core/Authz.php';
require_once __DIR__ . '/../models/Empresa.php';

class EmpresaController
{
    /** GET /?url=empresa */
    public function mostrar(): void
    {
        try {
            $empresa = Empresa::obtener();
            $empresa = $this->enriquecerLogo($empresa);
            responder(true, $empresa, 200);
        } catch (Throwable $e) {
            responder(false, 'Error al obtener empresa: ' . $e->getMessage(), 500);
        }
    }

    /** PUT/POST /?url=empresa */
    public function guardar(): void
    {
        try {
            Authz::requiere('empresa.editar');
            $datos = cuerpoJson();
            if (empty($datos)) {
                // Permitir form-data simple
                $datos = $_POST;
            }
            $empresa = Empresa::guardar(is_array($datos) ? $datos : []);
            $empresa = $this->enriquecerLogo($empresa);
            responder(true, $empresa, 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 422);
        } catch (Throwable $e) {
            responder(false, 'Error al guardar empresa: ' . $e->getMessage(), 500);
        }
    }

    /** PUT/POST /?url=empresa/tasa-cobro */
    public function guardarTasaCobro(): void
    {
        try {
            $usuario = Authz::requiereAutenticado();
            $this->requierePuedeCambiarTasa($usuario);
            $datos = cuerpoJson();
            $tasa = strtoupper(trim((string) ($datos['tasa_cobro'] ?? '')));
            $permitidas = ['USD', 'EUR', 'USDT', 'AJU'];
            if (!in_array($tasa, $permitidas, true)) {
                responder(false, 'Tasa de cobro inválida. Usa USD, EUR, USDT o AJU.', 422);
            }
            $empresa = Empresa::guardar(['tasa_cobro' => $tasa]);
            $empresa = $this->enriquecerLogo($empresa);
            responder(true, $empresa, 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 422);
        } catch (Throwable $e) {
            responder(false, 'Error al guardar la tasa de cobro: ' . $e->getMessage(), 500);
        }
    }

    private function requierePuedeCambiarTasa(array $usuario): void
    {
        if ((int) ($usuario['is_superuser'] ?? 0) === 1) return;
        if (Authz::puede('empresa.editar')) return;

        require_once __DIR__ . '/../models/Rol.php';
        $roles = Rol::obtenerDeUsuario((int) $usuario['id']);
        foreach ($roles as $rol) {
            $name = strtoupper(trim((string) ($rol['name'] ?? '')));
            if (in_array($name, ['ADMIN', 'ADMINISTRADOR', 'VENDEDOR', 'OPERADOR'], true)) {
                return;
            }
        }
        responder(false, 'No tienes permisos para cambiar la tasa de cobro.', 403);
    }

    /** POST /?url=empresa/logo */
    public function subirLogo(): void
    {
        try {
            Authz::requiere('empresa.editar');
            if (!isset($_FILES['logo']) || $_FILES['logo']['error'] !== UPLOAD_ERR_OK) {
                responder(false, 'No se recibió ningún logo válido.', 400);
            }
            $archivo = $_FILES['logo'];

            $finfo = new finfo(FILEINFO_MIME_TYPE);
            $mime = (string) $finfo->file($archivo['tmp_name']);
            if (strpos($mime, 'image/') !== 0) {
                responder(false, 'El archivo seleccionado debe ser una imagen.', 400);
            }
            if ($archivo['size'] > 5 * 1024 * 1024) {
                responder(false, 'El logo supera el límite de 5 MB.', 400);
            }

            $extPorMime = [
                'image/jpeg' => 'jpg',
                'image/png' => 'png',
                'image/webp' => 'webp',
                'image/gif' => 'gif',
                'image/svg+xml' => 'svg',
                'image/bmp' => 'bmp',
                'image/x-icon' => 'ico',
                'image/vnd.microsoft.icon' => 'ico',
                'image/avif' => 'avif',
            ];
            $extension = $extPorMime[$mime] ?? '';
            if ($extension === '') {
                $nombreOriginal = (string) ($archivo['name'] ?? '');
                $ext = strtolower(pathinfo($nombreOriginal, PATHINFO_EXTENSION));
                $extension = preg_match('/^[a-z0-9]{2,5}$/', $ext) ? $ext : 'img';
            }
            $nombreUnico = 'empresa_logo_' . bin2hex(random_bytes(6)) . '.' . $extension;
            $dir = __DIR__ . '/../imagenes/';
            if (!is_dir($dir)) {
                mkdir($dir, 0777, true);
            }
            $destino = $dir . $nombreUnico;
            if (!move_uploaded_file($archivo['tmp_name'], $destino)) {
                responder(false, 'No se pudo guardar el logo en el servidor.', 500);
            }

            $actual = Empresa::obtener();
            $anterior = trim((string) ($actual['logo'] ?? ''));
            $empresa = Empresa::guardar(['logo' => $nombreUnico]);
            $this::eliminarArchivoLogo($anterior, $nombreUnico);

            $empresa = $this->enriquecerLogo($empresa);
            responder(true, $empresa, 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 422);
        } catch (Throwable $e) {
            responder(false, 'Error al subir logo: ' . $e->getMessage(), 500);
        }
    }

    /** DELETE /?url=empresa/logo */
    public function eliminarLogo(): void
    {
        try {
            Authz::requiere('empresa.editar');
            $actual = Empresa::obtener();
            $anterior = trim((string) ($actual['logo'] ?? ''));
            $empresa = Empresa::guardar(['logo' => '']);
            $this::eliminarArchivoLogo($anterior, '');
            $empresa = $this->enriquecerLogo($empresa);
            responder(true, $empresa, 200);
        } catch (Throwable $e) {
            responder(false, 'Error al eliminar logo: ' . $e->getMessage(), 500);
        }
    }

    // ===== Registro Mercantil =====

    /** GET /?url=empresa/registros-mercantiles */
    public function listarRegistrosMercantiles(): void
    {
        try {
            $rows = Empresa::listarRegistrosMercantiles();
            responder(true, $rows, 200);
        } catch (Throwable $e) {
            responder(false, 'Error al obtener registros mercantiles: ' . $e->getMessage(), 500);
        }
    }

    /** POST /?url=empresa/registros-mercantiles */
    public function guardarRegistroMercantil(): void
    {
        try {
            Authz::requiere('empresa.editar');
            $datos = cuerpoJson();
            if (empty($datos)) $datos = $_POST;
            $row = Empresa::guardarRegistroMercantil(is_array($datos) ? $datos : [], null);
            responder(true, $row, 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 422);
        } catch (Throwable $e) {
            responder(false, 'Error al guardar registro mercantil: ' . $e->getMessage(), 500);
        }
    }

    /** PUT /?url=empresa/registros-mercantiles/{id} */
    public function actualizarRegistroMercantil(int $id): void
    {
        try {
            Authz::requiere('empresa.editar');
            $datos = cuerpoJson();
            if (empty($datos)) $datos = $_POST;
            $row = Empresa::guardarRegistroMercantil(is_array($datos) ? $datos : [], $id);
            responder(true, $row, 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 422);
        } catch (Throwable $e) {
            responder(false, 'Error al actualizar registro mercantil: ' . $e->getMessage(), 500);
        }
    }

    /** DELETE /?url=empresa/registros-mercantiles/{id} */
    public function eliminarRegistroMercantil(int $id): void
    {
        try {
            Authz::requiere('empresa.editar');
            Empresa::eliminarRegistroMercantil($id);
            responder(true, ['id' => $id], 200);
        } catch (Throwable $e) {
            responder(false, 'Error al eliminar registro mercantil: ' . $e->getMessage(), 500);
        }
    }

    /** POST /?url=empresa/registros-mercantiles/{id}/archivos */
    public function subirArchivoRegistro(int $id): void
    {
        try {
            Authz::requiere('empresa.editar');
            $reg = Empresa::obtenerRegistroMercantil($id);
            if (!$reg) responder(false, 'Registro mercantil no encontrado.', 404);
            $docs = $this->procesarSubidaDocumentos('registro_mercantil', $id);
            responder(true, $docs, 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 422);
        } catch (Throwable $e) {
            responder(false, 'Error al subir archivos: ' . $e->getMessage(), 500);
        }
    }

    // ===== Documentos RIF =====

    /** GET /?url=empresa/documentos-rif */
    public function listarDocumentosRif(): void
    {
        try {
            responder(true, Empresa::listarDocumentos('rif', null), 200);
        } catch (Throwable $e) {
            responder(false, 'Error al obtener documentos RIF: ' . $e->getMessage(), 500);
        }
    }

    /** POST /?url=empresa/documentos-rif */
    public function subirDocumentoRif(): void
    {
        try {
            Authz::requiere('empresa.editar');
            $docs = $this->procesarSubidaDocumentos('rif', null);
            responder(true, $docs, 200);
        } catch (InvalidArgumentException $e) {
            responder(false, $e->getMessage(), 422);
        } catch (Throwable $e) {
            responder(false, 'Error al subir documentos RIF: ' . $e->getMessage(), 500);
        }
    }

    /** DELETE /?url=empresa/documentos/{id} */
    public function eliminarDocumento(int $id): void
    {
        try {
            Authz::requiere('empresa.editar');
            $doc = Empresa::obtenerDocumento($id);
            if (!$doc) responder(false, 'Documento no encontrado.', 404);
            Empresa::eliminarDocumento($id);
            responder(true, ['id' => $id], 200);
        } catch (Throwable $e) {
            responder(false, 'Error al eliminar documento: ' . $e->getMessage(), 500);
        }
    }

    private function procesarSubidaDocumentos(string $tipo, ?int $registroId): array
    {
        $archivos = [];
        if (isset($_FILES['archivos'])) {
            $f = $_FILES['archivos'];
            if (is_array($f['name'])) {
                foreach ($f['name'] as $i => $name) {
                    $archivos[] = ['name' => $name, 'tmp_name' => $f['tmp_name'][$i], 'error' => $f['error'][$i], 'size' => $f['size'][$i], 'type' => $f['type'][$i]];
                }
            } else {
                $archivos[] = $f;
            }
        } elseif (isset($_FILES['archivo'])) {
            $archivos[] = $_FILES['archivo'];
        }
        if (empty($archivos)) throw new InvalidArgumentException('No se recibieron archivos.');

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $permitidos = [
            'application/pdf' => 'pdf',
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            'image/gif' => 'gif',
        ];
        $dir = __DIR__ . '/../imagenes/';
        if (!is_dir($dir)) mkdir($dir, 0777, true);

        $guardados = [];
        foreach ($archivos as $archivo) {
            if (($archivo['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) continue;
            $mime = (string) $finfo->file($archivo['tmp_name']);
            if (!isset($permitidos[$mime])) {
                throw new InvalidArgumentException('Archivo no permitido: ' . ($archivo['name'] ?? '') . '. Solo PDF o imágenes.');
            }
            if (($archivo['size'] ?? 0) > 10 * 1024 * 1024) {
                throw new InvalidArgumentException('El archivo ' . ($archivo['name'] ?? '') . ' supera el límite de 10 MB.');
            }
            $ext = $permitidos[$mime];
            $nombreUnico = 'empresa_doc_' . bin2hex(random_bytes(8)) . '.' . $ext;
            $destino = $dir . $nombreUnico;
            if (!move_uploaded_file($archivo['tmp_name'], $destino)) {
                throw new RuntimeException('No se pudo guardar el archivo ' . ($archivo['name'] ?? '') . '.');
            }
            $doc = Empresa::guardarDocumento($tipo, $registroId, [
                'nombre_original' => (string) ($archivo['name'] ?? $nombreUnico),
                'archivo' => $nombreUnico,
                'mime' => $mime,
                'tamano' => (int) ($archivo['size'] ?? 0),
            ]);
            $guardados[] = $doc;
        }

        if (empty($guardados)) throw new InvalidArgumentException('No se pudo procesar ningún archivo válido.');
        return $guardados;
    }

    private function logoUrl(string $logo): ?string
    {
        $logo = trim($logo);
        if ($logo === '') return null;
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost:8000';
        $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        return $scheme . '://' . $host . '/imagenes/' . rawurlencode($logo);
    }

    private function logoDataUrl(string $logo): ?string
    {
        $logo = trim($logo);
        if ($logo === '') return null;
        $path = __DIR__ . '/../imagenes/' . basename($logo);
        if (!is_file($path)) return null;
        $data = @file_get_contents($path);
        if ($data === false || $data === '') return null;
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = (string) $finfo->file($path);
        if (strpos($mime, 'image/') !== 0) $mime = 'image/png';
        return 'data:' . $mime . ';base64,' . base64_encode($data);
    }

    private function enriquecerLogo(array $empresa): array
    {
        $logo = (string) ($empresa['logo'] ?? '');
        $empresa['logo_url'] = $this->logoUrl($logo);
        $empresa['logo_data_url'] = $this->logoDataUrl($logo);
        return $empresa;
    }

    private static function eliminarArchivoLogo(string $anterior, string $nuevo): void
    {
        $anterior = trim($anterior);
        $nuevo = trim($nuevo);
        if ($anterior === '' || $anterior === $nuevo) return;
        if (!preg_match('/^empresa_logo_[a-zA-Z0-9_.-]+$/', $anterior)) return;
        $ruta = __DIR__ . '/../imagenes/' . $anterior;
        if (is_file($ruta)) {
            @unlink($ruta);
        }
    }
}
