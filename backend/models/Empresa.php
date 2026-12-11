<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';

class Empresa
{
    private const ID = 1;

    public static function obtener(): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->prepare('SELECT * FROM empresa WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => self::ID]);
        $fila = $stmt->fetch();

        if (!$fila) {
            return self::defaults();
        }

        return self::normalizarFila($fila);
    }

    public static function guardar(array $datos): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);

        $actual = self::obtener();
        $entrada = array_merge($actual, $datos);

        $razon = trim((string) ($entrada['razon_social'] ?? ''));
        $nombreComercial = trim((string) ($entrada['nombre_comercial'] ?? ''));
        $rif = trim((string) ($entrada['rif'] ?? ''));
        $representante = trim((string) ($entrada['representante'] ?? ''));
        $direccion = trim((string) ($entrada['direccion'] ?? ''));
        $email = trim((string) ($entrada['email'] ?? ''));
        $eslogan = trim((string) ($entrada['eslogan'] ?? ''));
        $logo = trim((string) ($entrada['logo'] ?? $actual['logo'] ?? ''));
        $monedaBase = strtoupper(trim((string) ($entrada['moneda_base'] ?? 'USD')));
        $tasaCobro = self::normalizarTasaCobro($entrada['tasa_cobro'] ?? $actual['tasa_cobro'] ?? 'EUR');
        $iva = self::decimal($entrada['iva_rate'] ?? 16.00);
        $igtf = self::decimal($entrada['igtf_rate'] ?? 0.00);

        if ($razon === '') {
            throw new InvalidArgumentException('La razón social es obligatoria.');
        }
        if ($monedaBase === '' || !preg_match('/^[A-Z]{3}$/', $monedaBase)) {
            throw new InvalidArgumentException('La moneda base debe ser un código ISO de 3 letras (ej. USD).');
        }
        if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException('El correo de la empresa no tiene un formato válido.');
        }
        if ($iva < 0 || $iva > 100) {
            throw new InvalidArgumentException('El IVA debe estar entre 0 y 100.');
        }
        if ($igtf < 0 || $igtf > 100) {
            throw new InvalidArgumentException('El IGTF debe estar entre 0 y 100.');
        }

                $telefonos = self::normalizarTelefonos($entrada['telefonos'] ?? $actual['telefonos'] ?? []);
        // Se capturan hasta 2 telefonos de contacto de la empresa.
        $telefonos = array_slice(array_values($telefonos), 0, 2);
        $telefonoPrincipal = $telefonos[0] ?? '';

        $bancoNombre = trim((string) ($entrada['banco_nombre'] ?? ''));
        $bancoTipoCuenta = trim((string) ($entrada['banco_tipo_cuenta'] ?? ''));
        $bancoNumeroCuenta = trim((string) ($entrada['banco_numero_cuenta'] ?? ''));
        $bancoTitular = trim((string) ($entrada['banco_titular'] ?? ''));
        $bancoRif = trim((string) ($entrada['banco_rif'] ?? ''));
        $pagoMovilBanco = trim((string) ($entrada['pago_movil_banco'] ?? ''));
        $pagoMovilTelefono = self::normalizarTelefonoOpcional((string) ($entrada['pago_movil_telefono'] ?? ''));
        $pagoMovilCedula = trim((string) ($entrada['pago_movil_cedula'] ?? ''));
        $zelle = trim((string) ($entrada['zelle'] ?? ''));
        $paypal = trim((string) ($entrada['paypal'] ?? ''));
        $binance = trim((string) ($entrada['binance'] ?? ''));

        $sql = "INSERT INTO empresa
            (id, razon_social, nombre_comercial, rif, representante, direccion, telefono, telefonos, email, eslogan, logo, moneda_base, tasa_cobro,
             banco_nombre, banco_tipo_cuenta, banco_numero_cuenta, banco_titular, banco_rif,
             pago_movil_banco, pago_movil_telefono, pago_movil_cedula,
             zelle, paypal, binance,
             iva_rate, igtf_rate)
            VALUES
            (:id, :razon_social, :nombre_comercial, :rif, :representante, :direccion, :telefono, :telefonos, :email, :eslogan, :logo, :moneda_base, :tasa_cobro,
             :banco_nombre, :banco_tipo_cuenta, :banco_numero_cuenta, :banco_titular, :banco_rif,
             :pago_movil_banco, :pago_movil_telefono, :pago_movil_cedula,
             :zelle, :paypal, :binance,
             :iva_rate, :igtf_rate)
            ON DUPLICATE KEY UPDATE
            razon_social = VALUES(razon_social),
            nombre_comercial = VALUES(nombre_comercial),
            rif = VALUES(rif),
            representante = VALUES(representante),
            direccion = VALUES(direccion),
            telefono = VALUES(telefono),
            telefonos = VALUES(telefonos),
            email = VALUES(email),
            eslogan = VALUES(eslogan),
            logo = VALUES(logo),
            moneda_base = VALUES(moneda_base),
            tasa_cobro = VALUES(tasa_cobro),
            banco_nombre = VALUES(banco_nombre),
            banco_tipo_cuenta = VALUES(banco_tipo_cuenta),
            banco_numero_cuenta = VALUES(banco_numero_cuenta),
            banco_titular = VALUES(banco_titular),
            banco_rif = VALUES(banco_rif),
            pago_movil_banco = VALUES(pago_movil_banco),
            pago_movil_telefono = VALUES(pago_movil_telefono),
            pago_movil_cedula = VALUES(pago_movil_cedula),
            zelle = VALUES(zelle),
            paypal = VALUES(paypal),
            binance = VALUES(binance),
            iva_rate = VALUES(iva_rate),
            igtf_rate = VALUES(igtf_rate)";

        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':id' => self::ID,
            ':razon_social' => $razon,
            ':nombre_comercial' => $nombreComercial,
            ':rif' => $rif,
            ':representante' => $representante,
            ':direccion' => $direccion,
            ':telefono' => $telefonoPrincipal,
            ':telefonos' => json_encode(array_values($telefonos), JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE),
            ':email' => $email,
            ':eslogan' => $eslogan,
            ':logo' => $logo,
            ':moneda_base' => $monedaBase,
            ':tasa_cobro' => $tasaCobro,
            ':banco_nombre' => $bancoNombre,
            ':banco_tipo_cuenta' => $bancoTipoCuenta,
            ':banco_numero_cuenta' => $bancoNumeroCuenta,
            ':banco_titular' => $bancoTitular,
            ':banco_rif' => $bancoRif,
            ':pago_movil_banco' => $pagoMovilBanco,
            ':pago_movil_telefono' => $pagoMovilTelefono,
            ':pago_movil_cedula' => $pagoMovilCedula,
            ':zelle' => $zelle,
            ':paypal' => $paypal,
            ':binance' => $binance,
            ':iva_rate' => $iva,
            ':igtf_rate' => $igtf,
        ]);

return self::obtener();
    }

    public static function obtenerWhatsappDefault(): string
    {
        $empresa = self::obtener();
        $telefonos = $empresa['telefonos'] ?? [];
        if (is_array($telefonos) && !empty($telefonos[0])) {
            return (string) $telefonos[0];
        }
        return (string) ($empresa['telefono'] ?? '');
    }

    private static function defaults(): array
    {
        return self::normalizarFila([
            'id' => self::ID,
            'razon_social' => '',
            'nombre_comercial' => '',
            'rif' => '',
            'representante' => '',
            'direccion' => '',
            'telefono' => '',
            'telefonos' => '[]',
            'email' => '',
            'eslogan' => '',
            'logo' => '',
            'moneda_base' => 'USD',
            'tasa_cobro' => 'EUR',
            'banco_nombre' => '',
            'banco_tipo_cuenta' => '',
            'banco_numero_cuenta' => '',
            'banco_titular' => '',
            'banco_rif' => '',
            'pago_movil_banco' => '',
            'pago_movil_telefono' => '',
            'pago_movil_cedula' => '',
            'zelle' => '',
            'paypal' => '',
            'binance' => '',
            'iva_rate' => '16.00',
            'igtf_rate' => '0.00',
            'created_at' => null,
            'updated_at' => null,
        ]);
    }

    private static function normalizarFila(array $fila): array
    {
        $telefonos = self::decodificarTelefonos($fila['telefonos'] ?? null);
        if (!$telefonos && !empty($fila['telefono'])) {
            $tel = self::normalizarTelefono((string) $fila['telefono']);
            if ($tel !== '') $telefonos = [$tel];
        }

        $fila['id'] = (int) ($fila['id'] ?? self::ID);
        $fila['telefonos'] = array_values($telefonos);
        $fila['telefono'] = $fila['telefonos'][0] ?? '';
        $fila['whatsapp'] = $fila['telefono']; // primer teléfono = WhatsApp por defecto
        $fila['iva_rate'] = number_format((float) ($fila['iva_rate'] ?? 16), 2, '.', '');
        $fila['igtf_rate'] = number_format((float) ($fila['igtf_rate'] ?? 0), 2, '.', '');
        $fila['moneda_base'] = strtoupper(trim((string) ($fila['moneda_base'] ?? 'USD'))) ?: 'USD';
        $fila['tasa_cobro'] = self::normalizarTasaCobro($fila['tasa_cobro'] ?? 'EUR');
        foreach (['banco_nombre','banco_tipo_cuenta','banco_numero_cuenta','banco_titular','banco_rif','pago_movil_banco','pago_movil_telefono','pago_movil_cedula','zelle','paypal','binance'] as $k) {
            $fila[$k] = trim((string) ($fila[$k] ?? ''));
        }
        return $fila;
    }

    private static function normalizarTelefonos(mixed $valor): array
    {
        $items = [];
        if (is_string($valor)) {
            $dec = json_decode($valor, true);
            if (is_array($dec)) $items = $dec;
            elseif (trim($valor) !== '') $items = preg_split('/[\n,;]+/', $valor) ?: [];
        } elseif (is_array($valor)) {
            $items = $valor;
        }

        $limpios = [];
        $vistos = [];
        foreach ($items as $item) {
            $tel = self::normalizarTelefono(is_scalar($item) ? (string) $item : '');
            if ($tel === '') continue;
            if (isset($vistos[$tel])) continue;
            $vistos[$tel] = true;
            $limpios[] = $tel;
        }

        if (!empty($items) && empty($limpios)) {
            throw new InvalidArgumentException('Debes indicar teléfonos válidos con nomenclatura 58XXXXXXXXXX (ej. 584244032682).');
        }

        foreach ($limpios as $tel) {
            if (!self::esTelefonoValido($tel)) {
                throw new InvalidArgumentException("El teléfono {$tel} no cumple la nomenclatura 58XXXXXXXXXX (ej. 584244032682).");
            }
        }

        return $limpios;
    }

    private static function decodificarTelefonos(mixed $valor): array
    {
        if (is_array($valor)) return self::sanearListaTelefonos($valor);
        if (!is_string($valor) || trim($valor) === '') return [];
        $dec = json_decode($valor, true);
        if (is_array($dec)) return self::sanearListaTelefonos($dec);
        return [];
    }

    private static function sanearListaTelefonos(array $items): array
    {
        $out = [];
        foreach ($items as $item) {
            $tel = self::normalizarTelefono(is_scalar($item) ? (string) $item : '');
            if ($tel !== '' && self::esTelefonoValido($tel)) $out[] = $tel;
        }
        return array_values(array_unique($out));
    }

    private static function normalizarTelefono(string $tel): string
    {
        $tel = trim($tel);
        if ($tel === '') return '';
        // Permitir +, espacios, guiones, paréntesis en entrada; guardar solo dígitos.
        $d = preg_replace('/\D+/', '', $tel) ?? '';
        if ($d === '') return '';

        // Nomenclatura normal: 04244032682 / 0424 4032682 -> 584244032682
        if (preg_match('/^0\d{10}$/', $d)) {
            return '58' . substr($d, 1);
        }
        // Ya viene en formato internacional venezolano: 584244032682
        if (preg_match('/^58\d{10}$/', $d)) {
            return $d;
        }
        // 10 dígitos locales (4244032682) -> anteponer 58
        if (preg_match('/^\d{10}$/', $d)) {
            return '58' . $d;
        }
        return $d;
    }


    private static function normalizarTelefonoOpcional(string $tel): string
    {
        $tel = trim($tel);
        if ($tel === '') return '';
        $d = preg_replace('/\D+/', '', $tel) ?? '';
        if ($d === '') return '';
        if (preg_match('/^0\d{10}$/', $d)) return '58' . substr($d, 1);
        if (preg_match('/^58\d{10}$/', $d)) return $d;
        if (preg_match('/^\d{10}$/', $d)) return '58' . $d;
        return $d;
    }
    private static function esTelefonoValido(string $tel): bool
    {
        // Nomenclatura remitente/WhatsApp: 58 + 10 dígitos (ej. 584244032682)
        return (bool) preg_match('/^58\d{10}$/', $tel);
    }

    private static function decimal(mixed $valor): string
    {
        $n = is_numeric($valor) ? (float) $valor : 0.0;
        return number_format($n, 2, '.', '');
    }

    public static function obtenerTasaCobro(): string
    {
        $empresa = self::obtener();
        return self::normalizarTasaCobro($empresa['tasa_cobro'] ?? 'EUR');
    }

    private static function normalizarTasaCobro(mixed $valor): string
    {
        $v = strtoupper(trim((string) $valor));
        $permitidas = ['USD', 'EUR', 'USDT', 'AJU'];
        return in_array($v, $permitidas, true) ? $v : 'EUR';
    }

    private static function asegurarTabla(PDO $db): void
    {
        $db->exec(
            "CREATE TABLE IF NOT EXISTS empresa (
                id int(11) NOT NULL DEFAULT 1,
                razon_social varchar(200) NOT NULL DEFAULT '',
                nombre_comercial varchar(200) NOT NULL DEFAULT '',
                rif varchar(30) NOT NULL DEFAULT '',
                representante varchar(150) NOT NULL DEFAULT '',
                direccion text DEFAULT NULL,
                telefono varchar(30) NOT NULL DEFAULT '',
                telefonos text DEFAULT NULL,
                email varchar(190) NOT NULL DEFAULT '',
                eslogan varchar(200) NOT NULL DEFAULT '',
                logo varchar(255) NOT NULL DEFAULT '',
                moneda_base varchar(3) NOT NULL DEFAULT 'USD',
                tasa_cobro varchar(10) NOT NULL DEFAULT 'EUR',
                iva_rate decimal(5,2) NOT NULL DEFAULT 16.00,
                igtf_rate decimal(5,2) NOT NULL DEFAULT 0.00,
                created_at timestamp NOT NULL DEFAULT current_timestamp(),
                updated_at timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
                PRIMARY KEY (id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci"
        );
        self::asegurarColumnas($db);
        self::asegurarTablasDocumentos($db);
    }

    private static function asegurarColumnas(PDO $db): void
    {
        $stmt = $db->query("SHOW COLUMNS FROM empresa LIKE 'tasa_cobro'");
        $existe = $stmt && $stmt->fetch();
        if (!$existe) {
            $db->exec("ALTER TABLE empresa ADD COLUMN tasa_cobro VARCHAR(10) NOT NULL DEFAULT 'EUR' AFTER moneda_base");
        }

        $cols = [
            'banco_nombre' => "ALTER TABLE empresa ADD COLUMN banco_nombre VARCHAR(120) NULL DEFAULT NULL AFTER tasa_cobro",
            'banco_tipo_cuenta' => "ALTER TABLE empresa ADD COLUMN banco_tipo_cuenta VARCHAR(30) NULL DEFAULT NULL AFTER banco_nombre",
            'banco_numero_cuenta' => "ALTER TABLE empresa ADD COLUMN banco_numero_cuenta VARCHAR(60) NULL DEFAULT NULL AFTER banco_tipo_cuenta",
            'banco_titular' => "ALTER TABLE empresa ADD COLUMN banco_titular VARCHAR(160) NULL DEFAULT NULL AFTER banco_numero_cuenta",
            'banco_rif' => "ALTER TABLE empresa ADD COLUMN banco_rif VARCHAR(40) NULL DEFAULT NULL AFTER banco_titular",
            'pago_movil_banco' => "ALTER TABLE empresa ADD COLUMN pago_movil_banco VARCHAR(120) NULL DEFAULT NULL AFTER banco_rif",
            'pago_movil_telefono' => "ALTER TABLE empresa ADD COLUMN pago_movil_telefono VARCHAR(30) NULL DEFAULT NULL AFTER pago_movil_banco",
            'pago_movil_cedula' => "ALTER TABLE empresa ADD COLUMN pago_movil_cedula VARCHAR(40) NULL DEFAULT NULL AFTER pago_movil_telefono",
            'zelle' => "ALTER TABLE empresa ADD COLUMN zelle VARCHAR(160) NULL DEFAULT NULL AFTER pago_movil_cedula",
            'paypal' => "ALTER TABLE empresa ADD COLUMN paypal VARCHAR(160) NULL DEFAULT NULL AFTER zelle",
            'binance' => "ALTER TABLE empresa ADD COLUMN binance VARCHAR(160) NULL DEFAULT NULL AFTER paypal",
        ];
        foreach ($cols as $col => $sql) {
            $st = $db->query("SHOW COLUMNS FROM empresa LIKE " . $db->quote($col));
            if (!$st || !$st->fetch()) {
                $db->exec($sql);
            }
        }
    }

    private static function asegurarTablasDocumentos(PDO $db): void
    {
        $db->exec(
            "CREATE TABLE IF NOT EXISTS empresa_registros_mercantiles (
                id int(11) NOT NULL AUTO_INCREMENT,
                registro_mercantil varchar(255) NOT NULL DEFAULT '',
                fecha_auto date DEFAULT NULL,
                numero varchar(100) NOT NULL DEFAULT '',
                tomo varchar(100) NOT NULL DEFAULT '',
                protocolo varchar(100) NOT NULL DEFAULT '',
                concepto varchar(255) NOT NULL DEFAULT '',
                observaciones text DEFAULT NULL,
                created_at timestamp NOT NULL DEFAULT current_timestamp(),
                updated_at timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
                PRIMARY KEY (id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci"
        );
        $db->exec(
            "CREATE TABLE IF NOT EXISTS empresa_documentos (
                id int(11) NOT NULL AUTO_INCREMENT,
                tipo enum('registro_mercantil','rif') NOT NULL DEFAULT 'registro_mercantil',
                registro_id int(11) DEFAULT NULL,
                nombre_original varchar(255) NOT NULL DEFAULT '',
                archivo varchar(255) NOT NULL DEFAULT '',
                mime varchar(120) NOT NULL DEFAULT '',
                tamano int(11) NOT NULL DEFAULT 0,
                created_at timestamp NOT NULL DEFAULT current_timestamp(),
                PRIMARY KEY (id),
                KEY idx_empresa_documentos_tipo (tipo),
                KEY idx_empresa_documentos_registro (registro_id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci"
        );
    }

    public static function listarRegistrosMercantiles(): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->query('SELECT * FROM empresa_registros_mercantiles ORDER BY fecha_auto DESC, id DESC');
        $rows = $stmt->fetchAll() ?: [];
        foreach ($rows as &$r) {
            $r['id'] = (int) $r['id'];
            $r['archivos'] = self::listarDocumentos('registro_mercantil', (int) $r['id']);
        }
        unset($r);
        return $rows;
    }

    public static function obtenerRegistroMercantil(int $id): ?array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->prepare('SELECT * FROM empresa_registros_mercantiles WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $id]);
        $r = $stmt->fetch();
        if (!$r) return null;
        $r['id'] = (int) $r['id'];
        $r['archivos'] = self::listarDocumentos('registro_mercantil', $id);
        return $r;
    }

    public static function guardarRegistroMercantil(array $datos, ?int $id = null): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);

        $registro = trim((string) ($datos['registro_mercantil'] ?? ''));
        $fechaAuto = trim((string) ($datos['fecha_auto'] ?? ''));
        $numero = trim((string) ($datos['numero'] ?? ''));
        $tomo = trim((string) ($datos['tomo'] ?? ''));
        $protocolo = trim((string) ($datos['protocolo'] ?? ''));
        $concepto = trim((string) ($datos['concepto'] ?? ''));
        $observaciones = trim((string) ($datos['observaciones'] ?? ''));

        if ($registro === '' && $numero === '' && $concepto === '') {
            throw new InvalidArgumentException('Indica al menos el registro mercantil, número o concepto.');
        }
        if ($fechaAuto !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $fechaAuto)) {
            throw new InvalidArgumentException('La fecha del auto no es válida.');
        }

        $params = [
            ':registro_mercantil' => $registro,
            ':fecha_auto' => $fechaAuto !== '' ? $fechaAuto : null,
            ':numero' => $numero,
            ':tomo' => $tomo,
            ':protocolo' => $protocolo,
            ':concepto' => $concepto,
            ':observaciones' => $observaciones !== '' ? $observaciones : null,
        ];

        if ($id) {
            $stmt = $db->prepare('UPDATE empresa_registros_mercantiles SET registro_mercantil=:registro_mercantil, fecha_auto=:fecha_auto, numero=:numero, tomo=:tomo, protocolo=:protocolo, concepto=:concepto, observaciones=:observaciones WHERE id=:id');
            $params[':id'] = $id;
            $stmt->execute($params);
        } else {
            $stmt = $db->prepare('INSERT INTO empresa_registros_mercantiles (registro_mercantil, fecha_auto, numero, tomo, protocolo, concepto, observaciones) VALUES (:registro_mercantil, :fecha_auto, :numero, :tomo, :protocolo, :concepto, :observaciones)');
            $stmt->execute($params);
            $id = (int) $db->lastInsertId();
        }

        return self::obtenerRegistroMercantil((int) $id);
    }

    public static function eliminarRegistroMercantil(int $id): void
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $docs = self::listarDocumentos('registro_mercantil', $id);
        foreach ($docs as $doc) {
            self::eliminarArchivoDocumento((string) ($doc['archivo'] ?? ''));
        }
        $stmt = $db->prepare('DELETE FROM empresa_documentos WHERE tipo = :tipo AND registro_id = :id');
        $stmt->execute([':tipo' => 'registro_mercantil', ':id' => $id]);
        $stmt = $db->prepare('DELETE FROM empresa_registros_mercantiles WHERE id = :id');
        $stmt->execute([':id' => $id]);
    }

    public static function listarDocumentos(string $tipo, ?int $registroId = null): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        if ($tipo === 'rif') {
            $stmt = $db->prepare('SELECT * FROM empresa_documentos WHERE tipo = :tipo ORDER BY id DESC');
            $stmt->execute([':tipo' => 'rif']);
        } else {
            $stmt = $db->prepare('SELECT * FROM empresa_documentos WHERE tipo = :tipo AND registro_id = :rid ORDER BY id DESC');
            $stmt->execute([':tipo' => $tipo, ':rid' => $registroId]);
        }
        $rows = $stmt->fetchAll() ?: [];
        foreach ($rows as &$r) {
            $r['id'] = (int) $r['id'];
            $r['registro_id'] = $r['registro_id'] !== null ? (int) $r['registro_id'] : null;
            $r['tamano'] = (int) ($r['tamano'] ?? 0);
            $r['url'] = self::documentoUrl((string) ($r['archivo'] ?? ''));
        }
        unset($r);
        return $rows;
    }

    public static function guardarDocumento(string $tipo, ?int $registroId, array $meta): array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->prepare('INSERT INTO empresa_documentos (tipo, registro_id, nombre_original, archivo, mime, tamano) VALUES (:tipo, :registro_id, :nombre_original, :archivo, :mime, :tamano)');
        $stmt->execute([
            ':tipo' => $tipo,
            ':registro_id' => $registroId,
            ':nombre_original' => $meta['nombre_original'] ?? '',
            ':archivo' => $meta['archivo'] ?? '',
            ':mime' => $meta['mime'] ?? '',
            ':tamano' => (int) ($meta['tamano'] ?? 0),
        ]);
        $id = (int) $db->lastInsertId();
        $stmt = $db->prepare('SELECT * FROM empresa_documentos WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $id]);
        $r = $stmt->fetch() ?: [];
        $r['id'] = $id;
        $r['registro_id'] = $r['registro_id'] !== null ? (int) $r['registro_id'] : null;
        $r['tamano'] = (int) ($r['tamano'] ?? 0);
        $r['url'] = self::documentoUrl((string) ($r['archivo'] ?? ''));
        return $r;
    }

    public static function obtenerDocumento(int $id): ?array
    {
        $db = Database::conectar();
        self::asegurarTabla($db);
        $stmt = $db->prepare('SELECT * FROM empresa_documentos WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $id]);
        $r = $stmt->fetch();
        if (!$r) return null;
        $r['id'] = (int) $r['id'];
        $r['registro_id'] = $r['registro_id'] !== null ? (int) $r['registro_id'] : null;
        $r['tamano'] = (int) ($r['tamano'] ?? 0);
        $r['url'] = self::documentoUrl((string) ($r['archivo'] ?? ''));
        return $r;
    }

    public static function eliminarDocumento(int $id): void
    {
        $doc = self::obtenerDocumento($id);
        if (!$doc) return;
        $db = Database::conectar();
        $stmt = $db->prepare('DELETE FROM empresa_documentos WHERE id = :id');
        $stmt->execute([':id' => $id]);
        self::eliminarArchivoDocumento((string) ($doc['archivo'] ?? ''));
    }

    private static function documentoUrl(string $archivo): ?string
    {
        $archivo = trim($archivo);
        if ($archivo === '') return null;
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost:8000';
        $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        return $scheme . '://' . $host . '/imagenes/' . rawurlencode($archivo);
    }

    private static function eliminarArchivoDocumento(string $archivo): void
    {
        $archivo = trim($archivo);
        if ($archivo === '') return;
        if (!preg_match('/^empresa_doc_[a-zA-Z0-9_.-]+$/', $archivo)) return;
        $ruta = __DIR__ . '/../imagenes/' . $archivo;
        if (is_file($ruta)) {
            @unlink($ruta);
        }
    }
}
