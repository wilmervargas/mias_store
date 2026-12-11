<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';

class TestimonioCliente
{
    private static bool $tablaOk = false;

    public static function asegurarTabla(PDO $db): void
    {
        if (self::$tablaOk) return;
        self::$tablaOk = true;
        $db->exec("CREATE TABLE IF NOT EXISTS testimonios_clientes (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT,
            nombre_cliente VARCHAR(120) NOT NULL DEFAULT '',
            opinion TEXT NOT NULL,
            calificacion TINYINT UNSIGNED DEFAULT NULL,
            tipo_media VARCHAR(10) NOT NULL DEFAULT 'imagen',
            archivo VARCHAR(255) DEFAULT NULL,
            idestatus TINYINT(1) NOT NULL DEFAULT 1,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            KEY idx_testimonio_estatus (idestatus)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");
    }

    public static function listar(bool $soloActivos = true): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $where = $soloActivos ? 'WHERE idestatus = 1' : '';
        $stmt = $db->query("SELECT id, nombre_cliente, opinion, calificacion, tipo_media, archivo, idestatus, created_at
                            FROM testimonios_clientes $where ORDER BY id DESC LIMIT 100");
        $rows = $stmt->fetchAll() ?: [];
        foreach ($rows as &$r) {
            $r['id'] = (int) $r['id'];
            $r['calificacion'] = $r['calificacion'] !== null ? (int) $r['calificacion'] : null;
            $r['idestatus'] = (int) ($r['idestatus'] ?? 1);
            $r['archivo_url'] = self::urlArchivo($r['archivo'] ?? null);
        }
        unset($r);
        return $rows;
    }

    public static function crear(array $d): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $nombre = trim((string) ($d['nombre_cliente'] ?? ''));
        $opinion = trim((string) ($d['opinion'] ?? ''));
        $calificacion = isset($d['calificacion']) && $d['calificacion'] !== '' ? (int) $d['calificacion'] : null;
        $tipo = trim((string) ($d['tipo_media'] ?? 'imagen'));
        $archivo = trim((string) ($d['archivo'] ?? ''));

        if ($nombre === '') throw new RuntimeException('El nombre del cliente es obligatorio.');
        if ($opinion === '') throw new RuntimeException('La opinión del cliente es obligatoria.');
        if (mb_strlen($opinion) > 800) throw new RuntimeException('La opinión es muy larga (máx. 800 caracteres).');
        if (!in_array($tipo, ['imagen', 'video'], true)) $tipo = 'imagen';
        if ($calificacion !== null && ($calificacion < 1 || $calificacion > 5)) $calificacion = null;

        $stmt = $db->prepare("INSERT INTO testimonios_clientes (nombre_cliente, opinion, calificacion, tipo_media, archivo, idestatus)
                              VALUES (:nombre, :opinion, :cal, :tipo, :archivo, 1)");
        $stmt->execute([
            ':nombre' => mb_substr($nombre, 0, 120),
            ':opinion' => $opinion,
            ':cal' => $calificacion,
            ':tipo' => $tipo,
            ':archivo' => $archivo !== '' ? $archivo : null,
        ]);
        return self::obtener((int) $db->lastInsertId());
    }

    public static function obtener(int $id): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->prepare("SELECT id, nombre_cliente, opinion, calificacion, tipo_media, archivo, idestatus, created_at FROM testimonios_clientes WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $r = $stmt->fetch();
        if (!$r) throw new RuntimeException('Testimonio no encontrado.');
        $r['id'] = (int)$r['id'];
        $r['calificacion'] = $r['calificacion'] !== null ? (int)$r['calificacion'] : null;
        $r['idestatus'] = (int)($r['idestatus'] ?? 1);
        $r['archivo_url'] = self::urlArchivo($r['archivo'] ?? null);
        return $r;
    }

    public static function eliminar(int $id): void
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $r = self::obtener($id);
        $db->prepare("UPDATE testimonios_clientes SET idestatus = 0 WHERE id = :id")->execute([':id' => $id]);
        // borrar archivo físico si existe
        $archivo = trim((string)($r['archivo'] ?? ''));
        if ($archivo !== '') {
            $path = __DIR__ . '/../imagenes/' . basename($archivo);
            if (is_file($path)) @unlink($path);
        }
    }

    public static function guardarArchivo(array $file): array
    {
        if (!isset($file['tmp_name']) || ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            throw new RuntimeException('No se recibió un archivo válido.');
        }
        $tmp = $file['tmp_name'];
        $mime = (string) mime_content_type($tmp);
        $size = (int) ($file['size'] ?? 0);
        $ext = '';
        $tipo = 'imagen';

        $imgMimes = ['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp','image/gif'=>'gif'];
        $vidMimes = ['video/mp4'=>'mp4','video/webm'=>'webm','video/quicktime'=>'mov'];

        if (isset($imgMimes[$mime])) {
            $tipo = 'imagen';
            $ext = $imgMimes[$mime];
            if ($size > 5 * 1024 * 1024) throw new RuntimeException('La imagen supera el límite de 5 MB.');
        } elseif (isset($vidMimes[$mime])) {
            $tipo = 'video';
            $ext = $vidMimes[$mime];
            if ($size > 12 * 1024 * 1024) throw new RuntimeException('El video supera el límite de 12 MB.');
        } else {
            throw new RuntimeException('Formato no permitido. Usa imagen (JPG/PNG/WEBP/GIF) o video (MP4/WEBM/MOV).');
        }

        $dir = __DIR__ . '/../imagenes/';
        if (!is_dir($dir)) mkdir($dir, 0777, true);
        $nombre = 'testimonio_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
        if (!move_uploaded_file($tmp, $dir . $nombre)) {
            throw new RuntimeException('No se pudo guardar el archivo.');
        }
        return ['archivo' => $nombre, 'tipo_media' => $tipo, 'url' => self::urlArchivo($nombre)];
    }

    private static function urlArchivo(?string $archivo): ?string
    {
        $archivo = trim((string) ($archivo ?? ''));
        if ($archivo === '') return null;
        $base = rtrim((string) (defined('BASE_URL') ? BASE_URL : ''), '/');
        // BASE_URL is usually like http://host:8000/index.php?url=... not suitable; build from request
        $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost:8000';
        return $scheme . '://' . $host . '/imagenes/' . rawurlencode($archivo);
    }
}
