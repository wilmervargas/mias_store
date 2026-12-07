<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';

class ClienteAuth
{
    public static function asegurarTabla(): void
    {
        $db = Database::conectar();

        // Asegura columnas en clientes
        $cols = $db->query("SHOW COLUMNS FROM clientes")->fetchAll(PDO::FETCH_COLUMN);
        $tiene = array_fill_keys(array_map('strtolower', $cols), true);
        if (!isset($tiene['password_hash'])) {
            $db->exec("ALTER TABLE clientes ADD COLUMN password_hash VARCHAR(255) NULL AFTER idestatus");
        }
        if (!isset($tiene['pregunta_seguridad'])) {
            $db->exec("ALTER TABLE clientes ADD COLUMN pregunta_seguridad VARCHAR(255) NULL AFTER password_hash");
        }
        if (!isset($tiene['respuesta_seguridad_hash'])) {
            $db->exec("ALTER TABLE clientes ADD COLUMN respuesta_seguridad_hash VARCHAR(255) NULL AFTER pregunta_seguridad");
        }

        $db->exec("CREATE TABLE IF NOT EXISTS cliente_verificaciones (
            id INT AUTO_INCREMENT PRIMARY KEY,
            email VARCHAR(190) NOT NULL,
            nombre VARCHAR(190) NULL,
            codigo_hash VARCHAR(255) NOT NULL,
            expira_at DATETIME NOT NULL,
            verificado_at DATETIME NULL,
            intentos INT NOT NULL DEFAULT 0,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_cv_email (email),
            INDEX idx_cv_expira (expira_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");
    }

    public static function normalizarEmail(string $email): string
    {
        return strtolower(trim($email));
    }

    private static function normalizarRespuesta(string $respuesta): string
    {
        $r = mb_strtolower(trim($respuesta));
        // quitar acentos básicos
        $r = strtr($r, [
            'á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u',
            'ä' => 'a', 'ë' => 'e', 'ï' => 'i', 'ö' => 'o', 'ü' => 'u', 'ñ' => 'n',
        ]);
        $r = preg_replace('/\s+/', ' ', $r);
        return trim((string) $r);
    }

    public static function buscarClientePorEmail(string $email): ?array
    {
        $db = Database::conectar();
        $stmt = $db->prepare("SELECT * FROM clientes WHERE LOWER(email) = :email ORDER BY id DESC LIMIT 1");
        $stmt->execute([':email' => self::normalizarEmail($email)]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function buscarClientePorId(int $id): ?array
    {
        $db = Database::conectar();
        $stmt = $db->prepare("SELECT id, codigo, nombre, rif, telefono, email, direccion, contacto, observaciones, limite_credito, tiene_giftcard, descuento_giftcard, idestatus, created_at FROM clientes WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function registrarCliente(array $datos): int
    {
        $db = Database::conectar();
        $email = self::normalizarEmail((string) ($datos['email'] ?? ''));
        $nombre = trim((string) ($datos['nombre'] ?? ''));
        $telefono = trim((string) ($datos['telefono'] ?? ''));
        $password = (string) ($datos['password'] ?? '');
        $pregunta = trim((string) ($datos['pregunta_seguridad'] ?? ''));
        $respuesta = (string) ($datos['respuesta_seguridad'] ?? '');

        $passwordHash = password_hash($password, PASSWORD_BCRYPT);
        $respuestaHash = password_hash(self::normalizarRespuesta($respuesta), PASSWORD_BCRYPT);

        $existente = self::buscarClientePorEmail($email);
        if ($existente) {
            // Si ya tiene cuenta con contraseña, no pisar sin recovery.
            $tieneClave = trim((string) ($existente['password_hash'] ?? '')) !== '';
            if ($tieneClave) {
                throw new RuntimeException('Ya existe una cuenta con este correo. Inicia sesión o recupera tu clave.');
            }
            $stmt = $db->prepare("UPDATE clientes SET nombre = :nombre, telefono = :telefono, password_hash = :hash, pregunta_seguridad = :pregunta, respuesta_seguridad_hash = :respuesta, idestatus = 1, email = :email WHERE id = :id");
            $stmt->execute([
                ':nombre' => $nombre !== '' ? $nombre : ($existente['nombre'] ?? $email),
                ':telefono' => $telefono !== '' ? $telefono : ($existente['telefono'] ?? null),
                ':hash' => $passwordHash,
                ':pregunta' => $pregunta,
                ':respuesta' => $respuestaHash,
                ':email' => $email,
                ':id' => (int) $existente['id'],
            ]);
            return (int) $existente['id'];
        }

        // Generar código cliente
        $codigo = 'CLI-' . str_pad((string) (random_int(100, 999)), 3, '0', STR_PAD_LEFT);
        for ($i = 0; $i < 20; $i++) {
            $st = $db->prepare('SELECT id FROM clientes WHERE codigo = :c LIMIT 1');
            $st->execute([':c' => $codigo]);
            if (!$st->fetch()) break;
            $codigo = 'CLI-' . str_pad((string) random_int(100, 999999), 6, '0', STR_PAD_LEFT);
        }

        $stmt = $db->prepare("INSERT INTO clientes (codigo, nombre, email, telefono, idestatus, password_hash, pregunta_seguridad, respuesta_seguridad_hash)
            VALUES (:codigo, :nombre, :email, :telefono, 1, :hash, :pregunta, :respuesta)");
        $stmt->execute([
            ':codigo' => $codigo,
            ':nombre' => $nombre !== '' ? $nombre : $email,
            ':email' => $email,
            ':telefono' => $telefono !== '' ? $telefono : null,
            ':hash' => $passwordHash,
            ':pregunta' => $pregunta,
            ':respuesta' => $respuestaHash,
        ]);
        return (int) $db->lastInsertId();
    }

    public static function loginCliente(string $email, string $password): ?array
    {
        $db = Database::conectar();
        $stmt = $db->prepare("SELECT * FROM clientes WHERE LOWER(email) = :email ORDER BY id DESC LIMIT 1");
        $stmt->execute([':email' => self::normalizarEmail($email)]);
        $cliente = $stmt->fetch();
        if (!$cliente) return null;
        $hash = (string) ($cliente['password_hash'] ?? '');
        if ($hash === '' || !password_verify($password, $hash)) return null;
        if ((int) ($cliente['idestatus'] ?? 1) !== 1) return null;
        return self::buscarClientePorId((int) $cliente['id']);
    }

    public static function obtenerPregunta(string $email): ?string
    {
        $cliente = self::buscarClientePorEmail($email);
        if (!$cliente) return null;
        $pregunta = trim((string) ($cliente['pregunta_seguridad'] ?? ''));
        return $pregunta !== '' ? $pregunta : null;
    }

    public static function recuperarClave(string $email, string $respuesta, string $nuevaClave, ?string $nuevoTelefono = null): array
    {
        $cliente = self::buscarClientePorEmail($email);
        if (!$cliente) return ['ok' => false, 'error' => 'No se encontró una cuenta con ese correo.'];
        $hashRespuesta = (string) ($cliente['respuesta_seguridad_hash'] ?? '');
        $pregunta = trim((string) ($cliente['pregunta_seguridad'] ?? ''));
        if ($hashRespuesta === '' || $pregunta === '') {
            return ['ok' => false, 'error' => 'Esta cuenta no tiene pregunta de seguridad configurada. Contacta a la tienda.'];
        }
        if (!password_verify(self::normalizarRespuesta($respuesta), $hashRespuesta)) {
            return ['ok' => false, 'error' => 'La respuesta de seguridad no es correcta.'];
        }

        self::cambiarClaveCliente((int) $cliente['id'], $nuevaClave, $nuevoTelefono);
        return ['ok' => true];
    }

    public static function normalizarTelefono(string $telefono): string
    {
        return preg_replace('/\D+/', '', $telefono) ?? '';
    }

    public static function buscarClientePorTelefono(string $telefono): ?array
    {
        $tel = self::normalizarTelefono($telefono);
        if ($tel === '') return null;
        $db = Database::conectar();
        $stmt = $db->prepare("SELECT * FROM clientes WHERE REPLACE(REPLACE(REPLACE(REPLACE(telefono,'-',''),' ',''),'+',''),'(',')') LIKE :t ORDER BY id DESC LIMIT 1");
        $stmt->execute([':t' => '%' . $tel]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function guardarCodigoRecuperacion(string $destino, string $nombre, string $codigo): void
    {
        $db = Database::conectar();
        $stmt = $db->prepare("INSERT INTO cliente_verificaciones (email, nombre, codigo_hash, expira_at, intentos) VALUES (:email, :nombre, :hash, :expira, 0)");
        $stmt->execute([
            ':email' => $destino,
            ':nombre' => trim($nombre),
            ':hash' => password_hash($codigo, PASSWORD_BCRYPT),
            ':expira' => (new DateTime('+15 minutes'))->format('Y-m-d H:i:s'),
        ]);
    }

    public static function validarCodigoRecuperacion(string $destino, string $codigo): array
    {
        $db = Database::conectar();
        $stmt = $db->prepare("SELECT * FROM cliente_verificaciones WHERE email = :email AND verificado_at IS NULL ORDER BY id DESC LIMIT 1");
        $stmt->execute([':email' => $destino]);
        $row = $stmt->fetch();
        if (!$row) return ['ok' => false, 'error' => 'No hay un código pendiente. Solicita uno nuevo.'];
        if (strtotime((string) $row['expira_at']) < time()) return ['ok' => false, 'error' => 'El código expiró. Solicita uno nuevo.'];
        if ((int) $row['intentos'] >= 5) return ['ok' => false, 'error' => 'Demasiados intentos. Solicita un código nuevo.'];
        if (!password_verify($codigo, (string) $row['codigo_hash'])) {
            $up = $db->prepare("UPDATE cliente_verificaciones SET intentos = intentos + 1 WHERE id = :id");
            $up->execute([':id' => (int) $row['id']]);
            return ['ok' => false, 'error' => 'Código incorrecto.'];
        }
        $up = $db->prepare("UPDATE cliente_verificaciones SET verificado_at = NOW() WHERE id = :id");
        $up->execute([':id' => (int) $row['id']]);
        return ['ok' => true];
    }

    public static function cambiarClaveCliente(int $clienteId, string $nuevaClave, ?string $nuevoTelefono = null): void
    {
        $db = Database::conectar();
        $telefono = $nuevoTelefono !== null ? trim($nuevoTelefono) : null;
        if ($telefono !== null && $telefono !== '') {
            $stmt = $db->prepare("UPDATE clientes SET password_hash = :hash, telefono = :telefono WHERE id = :id");
            $stmt->execute([
                ':hash' => password_hash($nuevaClave, PASSWORD_BCRYPT),
                ':telefono' => $telefono,
                ':id' => $clienteId,
            ]);
            return;
        }
        $stmt = $db->prepare("UPDATE clientes SET password_hash = :hash WHERE id = :id");
        $stmt->execute([
            ':hash' => password_hash($nuevaClave, PASSWORD_BCRYPT),
            ':id' => $clienteId,
        ]);
    }
}
