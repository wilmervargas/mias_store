<?php
declare(strict_types=1);

/**
 * Migracion del modulo de deudas y cobros.
 *
 * Deja en `pedidos` solamente el encabezado del pedido (cliente, fechas,
 * montos, impuestos, moneda, tasa, estado y condiciones de pago) y mueve
 * todos los datos de pagos/cobros a `deudas_cobros`:
 *
 *  - forma de pago, banco, cedula, titular, referencia, fecha de pago, notas
 *  - estado de pago de cada cuota / pago de contado
 *  - programacion de cuotas
 *
 * La migracion es idempotente: se puede ejecutar en cada arranque sin perder
 * informacion. Antes de eliminar columnas de `pedidos` guarda una copia en
 * `pedidos_pagos_legado`. La antigua tabla `pedido_cuotas` se archiva como
 * `pedido_cuotas_legado`.
 */
class MigracionDeudasCobros
{
    private static bool $ejecutada = false;

    private const COLUMNAS_PAGO_PEDIDOS = [
        'forma_pago',
        'pago_estado',
        'pago_detalle',
        'metodo_pago',
        'numero_referencia',
    ];

    public static function ejecutar(PDO $db): void
    {
        if (self::$ejecutada) return;
        self::$ejecutada = true;

        try {
            self::asegurarTabla($db);

            if (self::existeTabla($db, 'pedidos')) {
                self::respaldarPagosPedidos($db);
                self::migrarCuotasPedido($db);
                self::migrarPagosPedidos($db);
                self::normalizarEstadosPedidos($db);
                self::quitarColumnasPagoPedidos($db);
            }

            self::archivarPedidoCuotas($db);
        } catch (Throwable $e) {
            error_log('[MigracionDeudasCobros] ' . $e->getMessage());
        }
    }

    public static function asegurarTabla(PDO $db): void
    {
        $db->exec("CREATE TABLE IF NOT EXISTS `deudas_cobros` (
            `id` INT(11) NOT NULL AUTO_INCREMENT,
            `pedido_id` INT(11) NOT NULL,
            `cliente_id` INT(11) NOT NULL,
            `tipo_pago` VARCHAR(20) NOT NULL DEFAULT 'credito',
            `cuota_id` INT(11) NULL DEFAULT NULL,
            `numero_cuota` INT(11) NULL DEFAULT NULL,
            `monto` DECIMAL(18,2) NOT NULL DEFAULT 0.00,
            `monto_pagado` DECIMAL(18,2) NOT NULL DEFAULT 0.00,
            `fecha_vencimiento` DATE NULL DEFAULT NULL,
            `fecha_pago` DATE NULL DEFAULT NULL,
            `estado` VARCHAR(20) NOT NULL DEFAULT 'pendiente',
            `forma_pago` VARCHAR(50) NULL DEFAULT NULL,
            `banco` VARCHAR(100) NULL DEFAULT NULL,
            `cedula` VARCHAR(30) NULL DEFAULT NULL,
            `titular` VARCHAR(150) NULL DEFAULT NULL,
            `correo` VARCHAR(150) NULL DEFAULT NULL,
            `referencia` VARCHAR(100) NULL DEFAULT NULL,
            `notas` TEXT NULL DEFAULT NULL,
            `moneda` VARCHAR(10) NOT NULL DEFAULT 'USD',
            `tasa_cambio` DECIMAL(18,6) NOT NULL DEFAULT 1.000000,
            `registrado_por` INT(11) NULL DEFAULT NULL,
            `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            KEY `idx_dc_pedido` (`pedido_id`),
            KEY `idx_dc_cliente` (`cliente_id`),
            KEY `idx_dc_estado` (`estado`),
            KEY `idx_dc_tipo` (`tipo_pago`),
            KEY `idx_dc_vencimiento` (`fecha_vencimiento`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");

        $columnas = [
            'monto_pagado' => "ALTER TABLE `deudas_cobros` ADD COLUMN `monto_pagado` DECIMAL(18,2) NOT NULL DEFAULT 0.00 AFTER `monto`",
            'banco' => "ALTER TABLE `deudas_cobros` ADD COLUMN `banco` VARCHAR(100) NULL DEFAULT NULL AFTER `forma_pago`",
            'cedula' => "ALTER TABLE `deudas_cobros` ADD COLUMN `cedula` VARCHAR(30) NULL DEFAULT NULL AFTER `banco`",
            'titular' => "ALTER TABLE `deudas_cobros` ADD COLUMN `titular` VARCHAR(150) NULL DEFAULT NULL AFTER `cedula`",
            'correo' => "ALTER TABLE `deudas_cobros` ADD COLUMN `correo` VARCHAR(150) NULL DEFAULT NULL AFTER `titular`",
            'moneda' => "ALTER TABLE `deudas_cobros` ADD COLUMN `moneda` VARCHAR(10) NOT NULL DEFAULT 'USD' AFTER `notas`",
            'tasa_cambio' => "ALTER TABLE `deudas_cobros` ADD COLUMN `tasa_cambio` DECIMAL(18,6) NOT NULL DEFAULT 1.000000 AFTER `moneda`",
            'registrado_por' => "ALTER TABLE `deudas_cobros` ADD COLUMN `registrado_por` INT(11) NULL DEFAULT NULL AFTER `tasa_cambio`",
        ];

        foreach ($columnas as $columna => $sql) {
            if (!self::existeColumna($db, 'deudas_cobros', $columna)) {
                try { $db->exec($sql); } catch (Throwable $e) { error_log('[MigracionDeudasCobros] ' . $e->getMessage()); }
            }
        }
    }

    private static function respaldarPagosPedidos(PDO $db): void
    {
        $presentes = [];
        foreach (self::COLUMNAS_PAGO_PEDIDOS as $col) {
            if (self::existeColumna($db, 'pedidos', $col)) $presentes[] = $col;
        }
        if (!$presentes) return;

        $db->exec("CREATE TABLE IF NOT EXISTS `pedidos_pagos_legado` (
            `id` INT(11) NOT NULL AUTO_INCREMENT,
            `pedido_id` INT(11) NOT NULL,
            `forma_pago` VARCHAR(50) NULL DEFAULT NULL,
            `pago_estado` VARCHAR(20) NULL DEFAULT NULL,
            `pago_detalle` TEXT NULL DEFAULT NULL,
            `metodo_pago` VARCHAR(50) NULL DEFAULT NULL,
            `numero_referencia` VARCHAR(100) NULL DEFAULT NULL,
            `respaldado_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            UNIQUE KEY `uq_ppl_pedido` (`pedido_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");

        foreach ($presentes as $col) {
            if (!self::existeColumna($db, 'pedidos_pagos_legado', $col)) {
                try { $db->exec("ALTER TABLE `pedidos_pagos_legado` ADD COLUMN `{$col}` " . self::definicionColumnaLegado($col)); } catch (Throwable $e) {}
            }
        }

        $cols = implode(',', array_map(static fn (string $c): string => "`{$c}`", $presentes));
        $sql = "INSERT IGNORE INTO `pedidos_pagos_legado` (`pedido_id`, {$cols})
                SELECT `id`, {$cols} FROM `pedidos` WHERE `id` IS NOT NULL";
        $db->exec($sql);
    }

    private static function definicionColumnaLegado(string $col): string
    {
        return match ($col) {
            'forma_pago' => "VARCHAR(50) NULL DEFAULT NULL",
            'pago_estado' => "VARCHAR(20) NULL DEFAULT NULL",
            'pago_detalle' => "TEXT NULL DEFAULT NULL",
            'metodo_pago' => "VARCHAR(50) NULL DEFAULT NULL",
            'numero_referencia' => "VARCHAR(100) NULL DEFAULT NULL",
            default => "VARCHAR(255) NULL DEFAULT NULL",
        };
    }

    private static function migrarCuotasPedido(PDO $db): void
    {
        if (!self::existeTabla($db, 'pedido_cuotas')) return;

        $stmt = $db->query("SELECT * FROM `pedido_cuotas` ORDER BY `pedido_id` ASC, `numero_cuota` ASC, `id` ASC");
        $cuotas = $stmt->fetchAll();
        if (!$cuotas) return;

        $cliStmt = $db->prepare("SELECT `cliente_id` FROM `pedidos` WHERE `id` = :id LIMIT 1");
        $buscar = $db->prepare("SELECT * FROM `deudas_cobros` WHERE `cuota_id` = :cid LIMIT 1");

        foreach ($cuotas as $c) {
            $pedidoId = (int) ($c['pedido_id'] ?? 0);
            if ($pedidoId <= 0) continue;

            $cliStmt->execute([':id' => $pedidoId]);
            $clienteId = (int) $cliStmt->fetchColumn();
            if ($clienteId <= 0) continue;

            $buscar->execute([':cid' => (int) $c['id']]);
            $actual = $buscar->fetch() ?: null;

            $estadoLegado = ($c['estado'] ?? 'pendiente') === 'pagado' ? 'pagado' : 'pendiente';
            $monto = (float) ($c['monto'] ?? 0);
            $montoPagado = $estadoLegado === 'pagado' ? $monto : 0.0;

            $datos = [
                ':pedido_id' => $pedidoId,
                ':cliente_id' => $clienteId,
                ':tipo_pago' => 'credito',
                ':cuota_id' => (int) $c['id'],
                ':numero_cuota' => (int) ($c['numero_cuota'] ?? 1),
                ':monto' => $monto,
                ':monto_pagado' => $montoPagado,
                ':fecha_vencimiento' => self::fechaValida($c['fecha_vencimiento'] ?? null),
                ':fecha_pago' => self::fechaValida($c['fecha_pago'] ?? null),
                ':estado' => $estadoLegado,
                ':forma_pago' => self::textoOVacio($c['forma_pago'] ?? null),
                ':referencia' => self::textoOVacio($c['referencia'] ?? null),
                ':notas' => self::textoOVacio($c['notas'] ?? null),
            ];

            if ($actual) {
                $upd = $datos;
                unset($upd[':cuota_id']);
                $upd[':id'] = (int) $actual['id'];
                $db->prepare("UPDATE `deudas_cobros` SET
                        `pedido_id` = :pedido_id,
                        `cliente_id` = :cliente_id,
                        `tipo_pago` = :tipo_pago,
                        `numero_cuota` = :numero_cuota,
                        `monto` = :monto,
                        `monto_pagado` = GREATEST(`monto_pagado`, :monto_pagado),
                        `fecha_vencimiento` = :fecha_vencimiento,
                        `fecha_pago` = COALESCE(`fecha_pago`, :fecha_pago),
                        `estado` = CASE WHEN `estado` = 'pagado' THEN 'pagado' ELSE :estado END,
                        `forma_pago` = COALESCE(NULLIF(`forma_pago`, ''), :forma_pago),
                        `referencia` = COALESCE(NULLIF(`referencia`, ''), :referencia),
                        `notas` = COALESCE(NULLIF(`notas`, ''), :notas)
                    WHERE `id` = :id")
                    ->execute($upd);
            } else {
                $db->prepare("INSERT INTO `deudas_cobros`
                        (`pedido_id`, `cliente_id`, `tipo_pago`, `cuota_id`, `numero_cuota`, `monto`, `monto_pagado`,
                         `fecha_vencimiento`, `fecha_pago`, `estado`, `forma_pago`, `referencia`, `notas`)
                    VALUES
                        (:pedido_id, :cliente_id, :tipo_pago, :cuota_id, :numero_cuota, :monto, :monto_pagado,
                         :fecha_vencimiento, :fecha_pago, :estado, :forma_pago, :referencia, :notas)")
                    ->execute($datos);
            }
        }
    }

    private static function migrarPagosPedidos(PDO $db): void
    {
        $presentes = [];
        foreach (self::COLUMNAS_PAGO_PEDIDOS as $col) {
            if (self::existeColumna($db, 'pedidos', $col)) $presentes[] = $col;
        }
        if (!$presentes) return;

        $seleccion = ['`id`', '`cliente_id`', '`tipo_pago`', '`total`', '`estado`', '`fecha_pedido`', '`moneda`', '`tasa_cambio`', '`num_cuotas`', '`periodo_dias`'];
        foreach ($presentes as $col) $seleccion[] = "`{$col}`";
        $pedidos = $db->query("SELECT " . implode(',', $seleccion) . " FROM `pedidos` ORDER BY `id` ASC")->fetchAll();

        $buscarContado = $db->prepare("SELECT * FROM `deudas_cobros` WHERE `pedido_id` = :pid AND `tipo_pago` = 'contado' ORDER BY `id` ASC LIMIT 1");

        foreach ($pedidos as $p) {
            $pedidoId = (int) $p['id'];
            $tipo = ($p['tipo_pago'] ?? 'contado') === 'credito' ? 'credito' : 'contado';

            if ($tipo !== 'contado') continue;

            $estadoPedido = strtolower((string) ($p['estado'] ?? ''));
            $detalle = self::jsonDetalle($p['pago_detalle'] ?? null);

            if (in_array($estadoPedido, ['borrador'], true)) {
                $db->prepare("DELETE FROM `deudas_cobros` WHERE `pedido_id` = :pid AND `tipo_pago` = 'contado'")
                    ->execute([':pid' => $pedidoId]);
                continue;
            }

            if ($estadoPedido === 'anulada') {
                $db->prepare("DELETE FROM `deudas_cobros` WHERE `pedido_id` = :pid AND `tipo_pago` = 'contado' AND `estado` <> 'pagado'")
                    ->execute([':pid' => $pedidoId]);
                continue;
            }

            $formaPago = self::textoOVacio($p['forma_pago'] ?? null)
                ?? self::textoOVacio($p['metodo_pago'] ?? null)
                ?? self::textoOVacio($detalle['forma_pago'] ?? null);
            $referencia = self::textoOVacio($p['numero_referencia'] ?? null)
                ?? self::textoOVacio($detalle['referencia'] ?? null);
            $banco = self::textoOVacio($detalle['banco'] ?? null);
            $cedula = self::textoOVacio($detalle['cedula'] ?? null);
            $titular = self::textoOVacio($detalle['titular'] ?? null);
            $nota = self::textoOVacio($detalle['nota'] ?? null) ?? self::textoOVacio($detalle['notas'] ?? null);
            $fechaPago = self::fechaValida($detalle['fecha_pago'] ?? null);

            $pagoEstado = strtolower((string) ($p['pago_estado'] ?? ''));
            $pagado = $pagoEstado === 'pagado'
                || ($pagoEstado === '' && in_array($estadoPedido, ['cancelado', 'pagado', 'entregado', 'enviado'], true) && ($formaPago !== null || $detalle));

            $buscarContado->execute([':pid' => $pedidoId]);
            $actual = $buscarContado->fetch() ?: null;

            $params = [
                ':pedido_id' => $pedidoId,
                ':cliente_id' => (int) ($p['cliente_id'] ?? 0),
                ':tipo_pago' => 'contado',
                ':numero_cuota' => 1,
                ':monto' => (float) ($p['total'] ?? 0),
                ':monto_pagado' => $pagado ? (float) ($p['total'] ?? 0) : 0.0,
                ':fecha_vencimiento' => self::fechaValida($p['fecha_pedido'] ?? null) ?? date('Y-m-d'),
                ':fecha_pago' => $fechaPago,
                ':estado' => $pagado ? 'pagado' : 'pendiente',
                ':forma_pago' => $formaPago,
                ':banco' => $banco,
                ':cedula' => $cedula,
                ':titular' => $titular,
                ':referencia' => $referencia,
                ':notas' => $nota,
                ':moneda' => self::textoOVacio($p['moneda'] ?? null) ?? 'USD',
                ':tasa_cambio' => (float) ($p['tasa_cambio'] ?? 1),
            ];

            if ($actual) {
                $db->prepare("UPDATE `deudas_cobros` SET
                        `cliente_id` = :cliente_id,
                        `monto` = :monto,
                        `monto_pagado` = CASE WHEN `estado` = 'pagado' THEN `monto` ELSE GREATEST(`monto_pagado`, :monto_pagado) END,
                        `fecha_vencimiento` = COALESCE(`fecha_vencimiento`, :fecha_vencimiento),
                        `fecha_pago` = COALESCE(`fecha_pago`, :fecha_pago),
                        `estado` = CASE WHEN :estado_nuevo = 'pagado' THEN 'pagado' ELSE `estado` END,
                        `forma_pago` = COALESCE(NULLIF(`forma_pago`, ''), :forma_pago),
                        `banco` = COALESCE(NULLIF(`banco`, ''), :banco),
                        `cedula` = COALESCE(NULLIF(`cedula`, ''), :cedula),
                        `titular` = COALESCE(NULLIF(`titular`, ''), :titular),
                        `referencia` = COALESCE(NULLIF(`referencia`, ''), :referencia),
                        `notas` = COALESCE(NULLIF(`notas`, ''), :notas),
                        `moneda` = :moneda,
                        `tasa_cambio` = :tasa_cambio
                    WHERE `id` = :id")
                    ->execute([
                        ':cliente_id' => $params[':cliente_id'],
                        ':monto' => $params[':monto'],
                        ':monto_pagado' => $params[':monto_pagado'],
                        ':fecha_vencimiento' => $params[':fecha_vencimiento'],
                        ':fecha_pago' => $params[':fecha_pago'],
                        ':estado_nuevo' => $params[':estado'],
                        ':forma_pago' => $params[':forma_pago'],
                        ':banco' => $params[':banco'],
                        ':cedula' => $params[':cedula'],
                        ':titular' => $params[':titular'],
                        ':referencia' => $params[':referencia'],
                        ':notas' => $params[':notas'],
                        ':moneda' => $params[':moneda'],
                        ':tasa_cambio' => $params[':tasa_cambio'],
                        ':id' => (int) $actual['id'],
                    ]);
            } elseif (in_array($estadoPedido, ['procesada', 'cancelado', 'pagado', 'enviado', 'entregado'], true) || $pagado) {
                $db->prepare("INSERT INTO `deudas_cobros`
                        (`pedido_id`, `cliente_id`, `tipo_pago`, `numero_cuota`, `monto`, `monto_pagado`,
                         `fecha_vencimiento`, `fecha_pago`, `estado`, `forma_pago`, `banco`, `cedula`, `titular`,
                         `referencia`, `notas`, `moneda`, `tasa_cambio`)
                    VALUES
                        (:pedido_id, :cliente_id, :tipo_pago, :numero_cuota, :monto, :monto_pagado,
                         :fecha_vencimiento, :fecha_pago, :estado, :forma_pago, :banco, :cedula, :titular,
                         :referencia, :notas, :moneda, :tasa_cambio)")
                    ->execute($params);
            }
        }
    }

    private static function normalizarEstadosPedidos(PDO $db): void
    {
        try {
            $db->exec("UPDATE `pedidos`
                SET `entregado_at` = COALESCE(`entregado_at`, `fecha_despacho`, NOW())
                WHERE `estado` = 'entregado' AND `entregado_at` IS NULL");
        } catch (Throwable $e) {
            try { $db->exec("UPDATE `pedidos` SET `entregado_at` = COALESCE(`entregado_at`, NOW()) WHERE `estado` = 'entregado' AND `entregado_at` IS NULL"); } catch (Throwable $e2) {}
        }

        try {
            $db->exec("UPDATE `pedidos`
                SET `estado` = 'procesada'
                WHERE `estado` IN ('cancelado', 'pagado', 'enviado', 'entregado')");
        } catch (Throwable $e) {
            error_log('[MigracionDeudasCobros] normalizar estados: ' . $e->getMessage());
        }

        // El estado del pedido ya no representa el pago: solo su ciclo de vida.
        try {
            $stmt = $db->query("SELECT COLUMN_TYPE FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'pedidos' AND COLUMN_NAME = 'estado'");
            $tipo = strtolower((string) $stmt->fetchColumn());
            if ($tipo !== '' && str_contains($tipo, 'cancelado')) {
                $db->exec("ALTER TABLE `pedidos`
                    MODIFY COLUMN `estado` ENUM('borrador','procesada','anulada') NOT NULL DEFAULT 'borrador'");
            }
        } catch (Throwable $e) {
            error_log('[MigracionDeudasCobros] ajustar enum estado: ' . $e->getMessage());
        }
    }

    private static function quitarColumnasPagoPedidos(PDO $db): void
    {
        foreach (self::COLUMNAS_PAGO_PEDIDOS as $col) {
            if (!self::existeColumna($db, 'pedidos', $col)) continue;
            try {
                $db->exec("ALTER TABLE `pedidos` DROP COLUMN `{$col}`");
            } catch (Throwable $e) {
                error_log('[MigracionDeudasCobros] no se pudo quitar pedidos.' . $col . ': ' . $e->getMessage());
            }
        }
    }

    private static function archivarPedidoCuotas(PDO $db): void
    {
        if (!self::existeTabla($db, 'pedido_cuotas')) return;

        try {
            if (!self::existeTabla($db, 'pedido_cuotas_legado')) {
                $db->exec("RENAME TABLE `pedido_cuotas` TO `pedido_cuotas_legado`");
                return;
            }

            $db->exec("CREATE TABLE IF NOT EXISTS `pedido_cuotas_legado` LIKE `pedido_cuotas`");
            $db->exec("INSERT IGNORE INTO `pedido_cuotas_legado` SELECT * FROM `pedido_cuotas`");
            $db->exec("DROP TABLE `pedido_cuotas`");
        } catch (Throwable $e) {
            error_log('[MigracionDeudasCobros] archivar pedido_cuotas: ' . $e->getMessage());
        }
    }

    private static function jsonDetalle($valor): array
    {
        if (is_array($valor)) return $valor;
        $texto = trim((string) ($valor ?? ''));
        if ($texto === '') return [];
        $data = json_decode($texto, true);
        return is_array($data) ? $data : [];
    }

    private static function textoOVacio($valor): ?string
    {
        if (is_array($valor)) return null;
        $texto = trim((string) ($valor ?? ''));
        return $texto === '' ? null : $texto;
    }

    private static function fechaValida($valor): ?string
    {
        $texto = substr(trim((string) ($valor ?? '')), 0, 10);
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $texto)) return null;
        return $texto === '0000-00-00' ? null : $texto;
    }

    private static function existeTabla(PDO $db, string $tabla): bool
    {
        $stmt = $db->prepare("SELECT COUNT(*) FROM information_schema.TABLES
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :t");
        $stmt->execute([':t' => $tabla]);
        return (int) $stmt->fetchColumn() > 0;
    }

    private static function existeColumna(PDO $db, string $tabla, string $columna): bool
    {
        $stmt = $db->prepare("SELECT COUNT(*) FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :t AND COLUMN_NAME = :c");
        $stmt->execute([':t' => $tabla, ':c' => $columna]);
        return (int) $stmt->fetchColumn() > 0;
    }
}
