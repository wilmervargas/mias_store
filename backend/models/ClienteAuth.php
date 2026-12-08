<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';

/**
 * Cuentas de la tienda web.
 *
 * Los clientes que se registran desde la tienda viven en `users` con el rol
 * CLIENTEWEB (asi aparecen en el modulo Usuarios del dashboard). Para que los
 * pedidos sigan funcionando se crea/vincula una fila en `clientes` marcada con
 * origen = 'CLIENTEWEB'. Esa fila no se muestra en el modulo Clientes, pero los
 * pedidos la siguen usando como cliente_id.
 */
class ClienteAuth
{
    public const ROL = 'CLIENTEWEB';
    public const ORIGEN = 'CLIENTEWEB';

    /** Asegura columnas, rol y tabla auxiliar que necesita la tienda. */
    public static function asegurarTabla(): void
    {
        $db = Database::conectar();

        // Columnas de contacto y seguridad en users.
        $colsUsers = $db->query('SHOW COLUMNS FROM users')->fetchAll(PDO::FETCH_COLUMN);
        $tieneUsers = array_fill_keys(array_map('strtolower', $colsUsers), true);
        if (!isset($tieneUsers['telefono'])) {
            $db->exec('ALTER TABLE users ADD COLUMN telefono VARCHAR(30) NULL AFTER password_hash');
        }
        if (!isset($tieneUsers['pregunta_seguridad'])) {
            $db->exec('ALTER TABLE users ADD COLUMN pregunta_seguridad VARCHAR(255) NULL AFTER telefono');
        }
        if (!isset($tieneUsers['respuesta_seguridad_hash'])) {
            $db->exec('ALTER TABLE users ADD COLUMN respuesta_seguridad_hash VARCHAR(255) NULL AFTER pregunta_seguridad');
        }

        // Vinculo con users y origen en clientes.
        $colsClientes = $db->query('SHOW COLUMNS FROM clientes')->fetchAll(PDO::FETCH_COLUMN);
        $tieneClientes = array_fill_keys(array_map('strtolower', $colsClientes), true);
        if (!isset($tieneClientes['usuario_id'])) {
            $db->exec('ALTER TABLE clientes ADD COLUMN usuario_id INT(10) UNSIGNED NULL AFTER idestatus');
        }
        if (!isset($tieneClientes['origen'])) {
            $db->exec('ALTER TABLE clientes ADD COLUMN origen VARCHAR(20) NULL AFTER usuario_id');
        }
        if (!isset($tieneClientes['credito_aprobado'])) {
            $db->exec("ALTER TABLE clientes ADD COLUMN credito_aprobado TINYINT(1) NOT NULL DEFAULT 0 AFTER origen");
        }
        if (!isset($tieneClientes['max_cuotas_credito'])) {
            $db->exec("ALTER TABLE clientes ADD COLUMN max_cuotas_credito INT NOT NULL DEFAULT 1 AFTER credito_aprobado");
        }

        // Rol CLIENTEWEB (sin permisos del panel).
        $db->prepare(
            'INSERT INTO roles (name, description)
             SELECT :name, :descripcion
             WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = :name2)'
        )->execute([
            ':name'        => self::ROL,
            ':descripcion' => 'Cliente registrado desde la tienda web. No accede al panel administrativo.',
            ':name2'       => self::ROL,
        ]);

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

    public static function normalizarTelefono(string $telefono): string
    {
        return preg_replace('/\D+/', '', $telefono) ?? '';
    }

    private static function normalizarRespuesta(string $respuesta): string
    {
        $r = mb_strtolower(trim($respuesta));
        $r = strtr($r, [
            'á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u',
            'ä' => 'a', 'ë' => 'e', 'ï' => 'i', 'ö' => 'o', 'ü' => 'u', 'ñ' => 'n',
        ]);
        $r = preg_replace('/\s+/', ' ', $r);
        return trim((string) $r);
    }

    /** Usuario de la tienda (rol CLIENTEWEB) por correo. */
    public static function buscarUsuarioWebPorEmail(string $email): ?array
    {
        $db = Database::conectar();
        $stmt = $db->prepare(
            'SELECT u.*
             FROM users u
             INNER JOIN user_roles ur ON ur.user_id = u.id
             INNER JOIN roles r ON r.id = ur.role_id AND r.name = :rol
             WHERE LOWER(u.email) = :email
             ORDER BY u.id DESC
             LIMIT 1'
        );
        $stmt->execute([
            ':rol'   => self::ROL,
            ':email' => self::normalizarEmail($email),
        ]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    /** Usuario de la tienda (rol CLIENTEWEB) por ID. */
    public static function buscarUsuarioWebPorId(int $id): ?array
    {
        $db = Database::conectar();
        $stmt = $db->prepare(
            'SELECT u.*
             FROM users u
             INNER JOIN user_roles ur ON ur.user_id = u.id
             INNER JOIN roles r ON r.id = ur.role_id AND r.name = :rol
             WHERE u.id = :id
             LIMIT 1'
        );
        $stmt->execute([':rol' => self::ROL, ':id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    /** Cliente (tabla clientes) por ID. Base para pedidos y sesion. */
    public static function buscarClientePorId(int $id): ?array
    {
        $db = Database::conectar();
        $stmt = $db->prepare(
            'SELECT id, codigo, nombre, rif, telefono, email, direccion, contacto,
                    observaciones, limite_credito, tiene_giftcard, descuento_giftcard,
                    credito_aprobado, max_cuotas_credito,
                    idestatus, usuario_id, origen, created_at
             FROM clientes
             WHERE id = :id
             LIMIT 1'
        );
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function buscarClientePorEmail(string $email): ?array
    {
        $db = Database::conectar();
        $stmt = $db->prepare('SELECT * FROM clientes WHERE LOWER(email) = :email ORDER BY id DESC LIMIT 1');
        $stmt->execute([':email' => self::normalizarEmail($email)]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    /** Genera un codigo CLI-### unico. */
    private static function generarCodigoCliente(PDO $db): string
    {
        for ($i = 0; $i < 30; $i++) {
            $codigo = 'CLI-' . str_pad((string) random_int(100, 999999), 6, '0', STR_PAD_LEFT);
            $stmt = $db->prepare('SELECT id FROM clientes WHERE codigo = :c LIMIT 1');
            $stmt->execute([':c' => $codigo]);
            if (!$stmt->fetch()) {
                return $codigo;
            }
        }
        return 'CLI-' . str_pad((string) random_int(1000000, 9999999), 7, '0', STR_PAD_LEFT);
    }

    /**
     * Busca (o crea) la fila de `clientes` asociada a un usuario de la tienda.
     * Las filas creadas por la web quedan con origen CLIENTEWEB y no se listan
     * en el modulo Clientes del dashboard.
     */
    private static function vincularCliente(PDO $db, array $usuario, bool $crear): ?array
    {
        $uid = (int) ($usuario['id'] ?? 0);
        if ($uid <= 0) {
            return null;
        }

        // 1. Cliente ya vinculado al usuario.
        $stmt = $db->prepare('SELECT * FROM clientes WHERE usuario_id = :uid ORDER BY id ASC LIMIT 1');
        $stmt->execute([':uid' => $uid]);
        $cliente = $stmt->fetch();
        if ($cliente) {
            return $cliente;
        }

        // 2. Cliente existente con el mismo correo (no vinculado a otro usuario).
        $email = self::normalizarEmail((string) ($usuario['email'] ?? ''));
        if ($email !== '') {
            $stmt = $db->prepare('SELECT * FROM clientes WHERE LOWER(email) = :email ORDER BY id DESC LIMIT 1');
            $stmt->execute([':email' => $email]);
            $cliente = $stmt->fetch();
            if ($cliente) {
                $otroUsuario = (int) ($cliente['usuario_id'] ?? 0);
                if ($otroUsuario > 0 && $otroUsuario !== $uid) {
                    throw new RuntimeException('Ese correo ya está vinculado a otra cuenta de la tienda.');
                }

                $nombre = trim((string) ($usuario['full_name'] ?? ''));
                $telefono = trim((string) ($usuario['telefono'] ?? ''));
                $db->prepare(
                    'UPDATE clientes
                     SET usuario_id = :uid,
                         idestatus = 1,
                         nombre = CASE WHEN :nombre = \'\' THEN nombre ELSE :nombre2 END,
                         telefono = CASE WHEN :telefono = \'\' THEN telefono ELSE :telefono2 END
                     WHERE id = :id'
                )->execute([
                    ':uid'       => $uid,
                    ':nombre'    => $nombre,
                    ':nombre2'   => $nombre,
                    ':telefono'  => $telefono,
                    ':telefono2' => $telefono,
                    ':id'        => (int) $cliente['id'],
                ]);

                return self::buscarClientePorId((int) $cliente['id']);
            }
        }

        if (!$crear) {
            return null;
        }

        // 3. Crear cliente nuevo oculto para el modulo Clientes.
        $nombre = trim((string) ($usuario['full_name'] ?? ''));
        if ($nombre === '') {
            $nombre = $email !== '' ? $email : 'Cliente web';
        }
        $telefono = trim((string) ($usuario['telefono'] ?? ''));
        $codigo = self::generarCodigoCliente($db);

        $stmt = $db->prepare(
            "INSERT INTO clientes (codigo, nombre, email, telefono, idestatus, usuario_id, origen)
             VALUES (:codigo, :nombre, :email, :telefono, 1, :uid, :origen)"
        );
        $stmt->execute([
            ':codigo'   => $codigo,
            ':nombre'   => $nombre,
            ':email'    => $email !== '' ? $email : null,
            ':telefono' => $telefono !== '' ? $telefono : null,
            ':uid'      => $uid,
            ':origen'   => self::ORIGEN,
        ]);

        return self::buscarClientePorId((int) $db->lastInsertId());
    }

    /**
     * Registra una cuenta de la tienda: crea el usuario con rol CLIENTEWEB y su
     * cliente vinculado. Devuelve usuario_id, cliente_id y el cliente.
     */
    public static function registrarCliente(array $datos): array
    {
        $db = Database::conectar();
        $email = self::normalizarEmail((string) ($datos['email'] ?? ''));
        $nombre = trim((string) ($datos['nombre'] ?? ''));
        $telefono = trim((string) ($datos['telefono'] ?? ''));
        $password = (string) ($datos['password'] ?? '');
        $pregunta = trim((string) ($datos['pregunta_seguridad'] ?? ''));
        $respuesta = (string) ($datos['respuesta_seguridad'] ?? '');

        $db->beginTransaction();
        try {
            $stmt = $db->prepare('SELECT id FROM users WHERE LOWER(email) = :email LIMIT 1');
            $stmt->execute([':email' => $email]);
            if ($stmt->fetchColumn()) {
                throw new RuntimeException('Ya existe una cuenta con este correo. Inicia sesión o recupera tu clave.');
            }

            $passwordHash = password_hash($password, PASSWORD_BCRYPT);
            $respuestaHash = password_hash(self::normalizarRespuesta($respuesta), PASSWORD_BCRYPT);

            $stmt = $db->prepare(
                'INSERT INTO users
                    (full_name, email, password_hash, telefono, pregunta_seguridad,
                     respuesta_seguridad_hash, is_active, is_staff, is_superuser)
                 VALUES
                    (:nombre, :email, :password_hash, :telefono, :pregunta,
                     :respuesta_hash, 1, 0, 0)'
            );
            $stmt->execute([
                ':nombre'         => $nombre !== '' ? $nombre : $email,
                ':email'          => $email,
                ':password_hash'  => $passwordHash,
                ':telefono'       => $telefono !== '' ? $telefono : null,
                ':pregunta'       => $pregunta,
                ':respuesta_hash' => $respuestaHash,
            ]);
            $usuarioId = (int) $db->lastInsertId();

            $stmt = $db->prepare(
                'INSERT INTO user_roles (user_id, role_id)
                 SELECT :uid, id FROM roles WHERE name = :rol'
            );
            $stmt->execute([':uid' => $usuarioId, ':rol' => self::ROL]);

            $usuario = self::buscarUsuarioWebPorId($usuarioId);
            if (!$usuario) {
                throw new RuntimeException('No se pudo crear la cuenta de la tienda.');
            }

            $cliente = self::vincularCliente($db, $usuario, true);
            if (!$cliente) {
                throw new RuntimeException('No se pudo crear el cliente de la tienda.');
            }

            $db->commit();
            return [
                'usuario_id' => $usuarioId,
                'cliente_id' => (int) $cliente['id'],
                'cliente'    => $cliente,
            ];
        } catch (Throwable $e) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            throw $e;
        }
    }

    /**
     * Autentica una cuenta de la tienda (solo usuarios CLIENTEWEB activos).
     * Devuelve usuario_id, cliente_id y el cliente.
     */
    public static function loginCliente(string $email, string $password): ?array
    {
        $usuario = self::buscarUsuarioWebPorEmail($email);
        if (!$usuario) {
            return null;
        }

        $hash = (string) ($usuario['password_hash'] ?? '');
        if ($hash === '' || !password_verify($password, $hash)) {
            return null;
        }
        if ((int) ($usuario['is_active'] ?? 1) !== 1) {
            return null;
        }

        $db = Database::conectar();
        $cliente = self::vincularCliente($db, $usuario, true);
        if (!$cliente || (int) ($cliente['idestatus'] ?? 0) !== 1) {
            return null;
        }

        return [
            'usuario_id' => (int) $usuario['id'],
            'cliente_id' => (int) $cliente['id'],
            'cliente'    => $cliente,
        ];
    }

    /**
     * Valida la sesion de la tienda. Si hay usuario_id, verifica que siga
     * activo y que el cliente le pertenezca.
     */
    public static function validarSesionCliente(int $clienteId, int $usuarioId = 0): ?array
    {
        $cliente = self::buscarClientePorId($clienteId);
        if (!$cliente || (int) ($cliente['idestatus'] ?? 0) !== 1) {
            return null;
        }

        if ($usuarioId > 0) {
            $usuario = self::buscarUsuarioWebPorId($usuarioId);
            if (!$usuario || (int) ($usuario['is_active'] ?? 0) !== 1) {
                return null;
            }
            $vinculado = (int) ($cliente['usuario_id'] ?? 0);
            if ($vinculado > 0 && $vinculado !== $usuarioId) {
                return null;
            }
        }

        return $cliente;
    }

    public static function obtenerPregunta(string $email): ?string
    {
        $usuario = self::buscarUsuarioWebPorEmail($email);
        if (!$usuario) {
            return null;
        }
        $pregunta = trim((string) ($usuario['pregunta_seguridad'] ?? ''));
        return $pregunta !== '' ? $pregunta : null;
    }

    public static function recuperarClave(string $email, string $respuesta, string $nuevaClave, ?string $nuevoTelefono = null): array
    {
        $usuario = self::buscarUsuarioWebPorEmail($email);
        if (!$usuario) {
            return ['ok' => false, 'error' => 'No se encontró una cuenta de la tienda con ese correo.'];
        }

        $hashRespuesta = (string) ($usuario['respuesta_seguridad_hash'] ?? '');
        $pregunta = trim((string) ($usuario['pregunta_seguridad'] ?? ''));
        if ($hashRespuesta === '' || $pregunta === '') {
            return ['ok' => false, 'error' => 'Esta cuenta no tiene pregunta de seguridad configurada. Contacta a la tienda.'];
        }
        if (!password_verify(self::normalizarRespuesta($respuesta), $hashRespuesta)) {
            return ['ok' => false, 'error' => 'La respuesta de seguridad no es correcta.'];
        }

        self::cambiarClaveUsuario((int) $usuario['id'], $nuevaClave, $nuevoTelefono);
        return ['ok' => true];
    }

    public static function buscarUsuarioPorTelefono(string $telefono): ?array
    {
        $tel = self::normalizarTelefono($telefono);
        if ($tel === '') {
            return null;
        }
        $db = Database::conectar();
        $stmt = $db->prepare(
            "SELECT u.*
             FROM users u
             INNER JOIN user_roles ur ON ur.user_id = u.id
             INNER JOIN roles r ON r.id = ur.role_id AND r.name = :rol
             WHERE REPLACE(REPLACE(REPLACE(REPLACE(u.telefono,'-',''),' ',''),'+',''),'(',')') LIKE :t
             ORDER BY u.id DESC
             LIMIT 1"
        );
        $stmt->execute([':rol' => self::ROL, ':t' => '%' . $tel]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public static function guardarCodigoRecuperacion(string $destino, string $nombre, string $codigo): void
    {
        $db = Database::conectar();
        $stmt = $db->prepare(
            'INSERT INTO cliente_verificaciones (email, nombre, codigo_hash, expira_at, intentos)
             VALUES (:email, :nombre, :hash, :expira, 0)'
        );
        $stmt->execute([
            ':email'  => $destino,
            ':nombre' => trim($nombre),
            ':hash'   => password_hash($codigo, PASSWORD_BCRYPT),
            ':expira' => (new DateTime('+15 minutes'))->format('Y-m-d H:i:s'),
        ]);
    }

    public static function validarCodigoRecuperacion(string $destino, string $codigo): array
    {
        $db = Database::conectar();
        $stmt = $db->prepare(
            'SELECT * FROM cliente_verificaciones
             WHERE email = :email AND verificado_at IS NULL
             ORDER BY id DESC LIMIT 1'
        );
        $stmt->execute([':email' => $destino]);
        $row = $stmt->fetch();
        if (!$row) return ['ok' => false, 'error' => 'No hay un código pendiente. Solicita uno nuevo.'];
        if (strtotime((string) $row['expira_at']) < time()) return ['ok' => false, 'error' => 'El código expiró. Solicita uno nuevo.'];
        if ((int) $row['intentos'] >= 5) return ['ok' => false, 'error' => 'Demasiados intentos. Solicita un código nuevo.'];
        if (!password_verify($codigo, (string) $row['codigo_hash'])) {
            $up = $db->prepare('UPDATE cliente_verificaciones SET intentos = intentos + 1 WHERE id = :id');
            $up->execute([':id' => (int) $row['id']]);
            return ['ok' => false, 'error' => 'Código incorrecto.'];
        }
        $up = $db->prepare('UPDATE cliente_verificaciones SET verificado_at = NOW() WHERE id = :id');
        $up->execute([':id' => (int) $row['id']]);
        return ['ok' => true];
    }

    public static function cambiarClaveUsuario(int $usuarioId, string $nuevaClave, ?string $nuevoTelefono = null): void
    {
        $db = Database::conectar();
        $telefono = $nuevoTelefono !== null ? trim($nuevoTelefono) : null;

        if ($telefono !== null && $telefono !== '') {
            $stmt = $db->prepare('UPDATE users SET password_hash = :hash, telefono = :telefono WHERE id = :id');
            $stmt->execute([
                ':hash'     => password_hash($nuevaClave, PASSWORD_BCRYPT),
                ':telefono' => $telefono,
                ':id'       => $usuarioId,
            ]);
            $db->prepare('UPDATE clientes SET telefono = :telefono WHERE usuario_id = :uid')
                ->execute([':telefono' => $telefono, ':uid' => $usuarioId]);
            return;
        }

        $stmt = $db->prepare('UPDATE users SET password_hash = :hash WHERE id = :id');
        $stmt->execute([
            ':hash' => password_hash($nuevaClave, PASSWORD_BCRYPT),
            ':id'   => $usuarioId,
        ]);
    }
}
