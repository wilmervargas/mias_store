<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';

class ResenaProducto
{
    private static bool $tablaVerificada = false;

    public static function asegurarTabla(PDO $db): void
    {
        if (self::$tablaVerificada) return;
        self::$tablaVerificada = true;
        $db->exec("CREATE TABLE IF NOT EXISTS producto_resenas (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT,
            producto_id INT UNSIGNED NOT NULL,
            cliente_id INT UNSIGNED DEFAULT NULL,
            usuario_id INT UNSIGNED DEFAULT NULL,
            nombre_autor VARCHAR(120) NOT NULL DEFAULT '',
            calificacion TINYINT UNSIGNED DEFAULT NULL,
            tipo VARCHAR(20) NOT NULL DEFAULT 'resena',
            comentario TEXT NOT NULL,
            respuesta TEXT DEFAULT NULL,
            respuesta_nombre VARCHAR(120) DEFAULT NULL,
            respuesta_at DATETIME DEFAULT NULL,
            idestatus TINYINT(1) NOT NULL DEFAULT 1,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            KEY idx_resena_producto (producto_id, idestatus),
            KEY idx_resena_cliente (cliente_id),
            KEY idx_resena_tipo (tipo)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");
    }

    public static function resumenProducto(int $productoBaseId): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        // producto_id almacena el id de la cabecera (producto base)
        $stmt = $db->prepare("SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN tipo='resena' AND calificacion IS NOT NULL THEN 1 ELSE 0 END) AS total_calificaciones,
                AVG(CASE WHEN tipo='resena' AND calificacion IS NOT NULL THEN calificacion END) AS promedio,
                SUM(CASE WHEN calificacion = 5 THEN 1 ELSE 0 END) AS c5,
                SUM(CASE WHEN calificacion = 4 THEN 1 ELSE 0 END) AS c4,
                SUM(CASE WHEN calificacion = 3 THEN 1 ELSE 0 END) AS c3,
                SUM(CASE WHEN calificacion = 2 THEN 1 ELSE 0 END) AS c2,
                SUM(CASE WHEN calificacion = 1 THEN 1 ELSE 0 END) AS c1,
                SUM(CASE WHEN tipo='pregunta' THEN 1 ELSE 0 END) AS preguntas,
                SUM(CASE WHEN tipo='recomendacion' THEN 1 ELSE 0 END) AS recomendaciones
            FROM producto_resenas
            WHERE producto_id = :pid AND idestatus = 1");
        $stmt->execute([':pid' => $productoBaseId]);
        $r = $stmt->fetch() ?: [];
        $prom = $r['promedio'] !== null ? round((float) $r['promedio'], 1) : 0.0;
        return [
            'producto_id' => $productoBaseId,
            'promedio' => $prom,
            'promedio_texto' => $prom > 0 ? number_format($prom, 1, '.', '') : '0.0',
            'total' => (int) ($r['total'] ?? 0),
            'total_calificaciones' => (int) ($r['total_calificaciones'] ?? 0),
            'distribucion' => [
                5 => (int) ($r['c5'] ?? 0),
                4 => (int) ($r['c4'] ?? 0),
                3 => (int) ($r['c3'] ?? 0),
                2 => (int) ($r['c2'] ?? 0),
                1 => (int) ($r['c1'] ?? 0),
            ],
            'preguntas' => (int) ($r['preguntas'] ?? 0),
            'recomendaciones' => (int) ($r['recomendaciones'] ?? 0),
        ];
    }

    public static function listarPorProducto(int $productoBaseId, array $f = []): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $where = 'WHERE r.producto_id = :pid AND r.idestatus = 1';
        $params = [':pid' => $productoBaseId];
        $tipo = trim((string) ($f['tipo'] ?? ''));
        if (in_array($tipo, ['resena', 'pregunta', 'recomendacion'], true)) {
            $where .= ' AND r.tipo = :tipo';
            $params[':tipo'] = $tipo;
        }
        $limite = max(1, min(100, (int) ($f['limite'] ?? 50)));
        $stmt = $db->prepare("SELECT r.id, r.producto_id, r.cliente_id, r.nombre_autor,
                r.calificacion, r.tipo, r.comentario, r.respuesta, r.respuesta_nombre,
                r.respuesta_at, r.created_at
            FROM producto_resenas r
            $where
            ORDER BY r.created_at DESC
            LIMIT $limite");
        $stmt->execute($params);
        $items = $stmt->fetchAll() ?: [];
        foreach ($items as &$it) {
            $it['id'] = (int) $it['id'];
            $it['producto_id'] = (int) $it['producto_id'];
            $it['cliente_id'] = $it['cliente_id'] !== null ? (int) $it['cliente_id'] : null;
            $it['calificacion'] = $it['calificacion'] !== null ? (int) $it['calificacion'] : null;
        }
        unset($it);
        return [
            'resumen' => self::resumenProducto($productoBaseId),
            'items' => $items,
        ];
    }

    public static function crear(array $d): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);

        $productoId = (int) ($d['producto_id'] ?? 0);
        if ($productoId <= 0) throw new RuntimeException('Producto inválido.');
        // validar que exista producto base
        $ex = $db->prepare('SELECT id FROM productos WHERE id = :id LIMIT 1');
        $ex->execute([':id' => $productoId]);
        if (!$ex->fetch()) throw new RuntimeException('Producto no encontrado.');

        $tipo = trim((string) ($d['tipo'] ?? 'resena'));
        if (!in_array($tipo, ['resena', 'pregunta', 'recomendacion'], true)) $tipo = 'resena';

        $comentario = trim((string) ($d['comentario'] ?? ''));
        if ($comentario === '') throw new RuntimeException('Escribe un comentario.');
        if (mb_strlen($comentario) > 1200) throw new RuntimeException('El comentario es demasiado largo (máx. 1200 caracteres).');

        $calificacion = null;
        if ($tipo === 'resena') {
            $calificacion = (int) ($d['calificacion'] ?? 0);
            if ($calificacion < 1 || $calificacion > 5) throw new RuntimeException('Selecciona una calificación de 1 a 5 estrellas.');
        } else {
            // preguntas/recomendaciones pueden traer calificación opcional
            $c = (int) ($d['calificacion'] ?? 0);
            if ($c >= 1 && $c <= 5) $calificacion = $c;
        }

        $nombre = trim((string) ($d['nombre_autor'] ?? ''));
        if ($nombre === '') $nombre = 'Cliente';
        $nombre = mb_substr($nombre, 0, 120);

        $clienteId = isset($d['cliente_id']) && (int)$d['cliente_id'] > 0 ? (int)$d['cliente_id'] : null;
        $usuarioId = isset($d['usuario_id']) && (int)$d['usuario_id'] > 0 ? (int)$d['usuario_id'] : null;

        $stmt = $db->prepare("INSERT INTO producto_resenas
            (producto_id, cliente_id, usuario_id, nombre_autor, calificacion, tipo, comentario, idestatus)
            VALUES (:pid, :cid, :uid, :nombre, :cal, :tipo, :comentario, 1)");
        $stmt->execute([
            ':pid' => $productoId,
            ':cid' => $clienteId,
            ':uid' => $usuarioId,
            ':nombre' => $nombre,
            ':cal' => $calificacion,
            ':tipo' => $tipo,
            ':comentario' => $comentario,
        ]);
        $id = (int) $db->lastInsertId();

        self::actualizarPromedioProducto($db, $productoId);

        return self::obtener($db, $id);
    }

    public static function responder(int $id, string $respuesta, string $nombre = 'Mia\'s Store'): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $respuesta = trim($respuesta);
        if ($respuesta === '') throw new RuntimeException('La respuesta no puede estar vacía.');
        $stmt = $db->prepare("UPDATE producto_resenas SET respuesta = :r, respuesta_nombre = :n, respuesta_at = NOW() WHERE id = :id AND idestatus = 1");
        $stmt->execute([':r' => $respuesta, ':n' => mb_substr(trim($nombre) ?: "Mia's Store", 0, 120), ':id' => $id]);
        if ($stmt->rowCount() === 0) {
            // could be same content; verify exists
            $ex = $db->prepare('SELECT id FROM producto_resenas WHERE id = :id AND idestatus = 1');
            $ex->execute([':id' => $id]);
            if (!$ex->fetch()) throw new RuntimeException('Reseña no encontrada.');
        }
        return self::obtener($db, $id);
    }

    public static function eliminar(int $id): void
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $row = $db->prepare('SELECT producto_id FROM producto_resenas WHERE id = :id');
        $row->execute([':id' => $id]);
        $pid = $row->fetchColumn();
        if (!$pid) throw new RuntimeException('Reseña no encontrada.');
        $db->prepare('UPDATE producto_resenas SET idestatus = 0 WHERE id = :id')->execute([':id' => $id]);
        self::actualizarPromedioProducto($db, (int) $pid);
    }

    private static function obtener(PDO $db, int $id): array
    {
        $stmt = $db->prepare("SELECT id, producto_id, cliente_id, nombre_autor, calificacion, tipo, comentario, respuesta, respuesta_nombre, respuesta_at, created_at FROM producto_resenas WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $r = $stmt->fetch();
        if (!$r) throw new RuntimeException('Reseña no encontrada.');
        $r['id'] = (int)$r['id'];
        $r['producto_id'] = (int)$r['producto_id'];
        $r['cliente_id'] = $r['cliente_id'] !== null ? (int)$r['cliente_id'] : null;
        $r['calificacion'] = $r['calificacion'] !== null ? (int)$r['calificacion'] : null;
        return $r;
    }

    private static function actualizarPromedioProducto(PDO $db, int $productoId): void
    {
        $stmt = $db->prepare("SELECT AVG(calificacion) as prom, COUNT(*) as total
            FROM producto_resenas
            WHERE producto_id = :pid AND idestatus = 1 AND tipo='resena' AND calificacion IS NOT NULL");
        $stmt->execute([':pid' => $productoId]);
        $r = $stmt->fetch() ?: [];
        $prom = $r['prom'] !== null ? round((float) $r['prom'], 1) : null;
        // Guardamos promedio en productos.estrellas (campo existente). Si no hay reseñas, dejamos '5' como default neutro? Mejor mantener el valor real o 0.
        $valor = $prom !== null ? number_format($prom, 1, '.', '') : '0';
        $up = $db->prepare("UPDATE productos SET estrellas = :v WHERE id = :id");
        $up->execute([':v' => $valor, ':id' => $productoId]);
    }
}
