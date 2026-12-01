-- ============================================================
-- Mia's Store - Migración: Compras y Proveedores
-- Ejecutar sobre BD existente. Idempotente en lo posible.
-- ============================================================

SET NAMES utf8mb4;
USE mias_store;
START TRANSACTION;

-- ------------------------------------------------------------
-- 1. Tabla proveedores
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `proveedores` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `codigo` varchar(30) DEFAULT NULL,
  `nombre` varchar(150) NOT NULL,
  `rif` varchar(30) DEFAULT NULL,
  `telefono` varchar(30) DEFAULT NULL,
  `email` varchar(120) DEFAULT NULL,
  `direccion` text DEFAULT NULL,
  `contacto` varchar(120) DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `idestatus` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_proveedor_codigo` (`codigo`),
  KEY `idx_proveedor_nombre` (`nombre`),
  KEY `idx_proveedor_rif` (`rif`),
  KEY `idx_proveedor_estatus` (`idestatus`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- 2. Tabla compras (encabezado)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `compras` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `numero_compra` varchar(30) NOT NULL,
  `proveedor_id` int(11) NOT NULL,
  `factura_numero` varchar(60) DEFAULT NULL,
  `fecha_compra` date NOT NULL,
  `fecha_recepcion` datetime DEFAULT NULL,
  `almacen_id` int(11) NOT NULL,
  `ubicacion_id` int(11) DEFAULT NULL,
  `subtotal` decimal(18,2) NOT NULL DEFAULT 0.00,
  `descuento` decimal(18,2) NOT NULL DEFAULT 0.00,
  `total` decimal(18,2) NOT NULL DEFAULT 0.00,
  `estado` enum('borrador','procesada','anulada') NOT NULL DEFAULT 'borrador',
  `observaciones` text DEFAULT NULL,
  `motivo_anulacion` text DEFAULT NULL,
  `usuario_id` int(10) unsigned DEFAULT NULL,
  `procesado_por` int(10) unsigned DEFAULT NULL,
  `procesado_at` datetime DEFAULT NULL,
  `anulado_por` int(10) unsigned DEFAULT NULL,
  `anulado_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_compra_numero` (`numero_compra`),
  KEY `idx_compra_proveedor` (`proveedor_id`),
  KEY `idx_compra_almacen` (`almacen_id`),
  KEY `idx_compra_ubicacion` (`ubicacion_id`),
  KEY `idx_compra_estado` (`estado`),
  KEY `idx_compra_fecha` (`fecha_compra`),
  KEY `idx_compra_usuario` (`usuario_id`),
  CONSTRAINT `fk_compra_proveedor` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  CONSTRAINT `fk_compra_almacen` FOREIGN KEY (`almacen_id`) REFERENCES `almacenes` (`id`),
  CONSTRAINT `fk_compra_ubicacion` FOREIGN KEY (`ubicacion_id`) REFERENCES `ubicaciones` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_compra_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_compra_procesado_por` FOREIGN KEY (`procesado_por`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_compra_anulado_por` FOREIGN KEY (`anulado_por`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- 3. Tabla compra_detalle (sub-archivo)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `compra_detalle` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `compra_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL,
  `costo_unitario` decimal(18,2) NOT NULL DEFAULT 0.00,
  `descuento` decimal(18,2) NOT NULL DEFAULT 0.00,
  `importe` decimal(18,2) NOT NULL DEFAULT 0.00,
  `lote` varchar(60) DEFAULT NULL,
  `fecha_vencimiento` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_compra_detalle_compra` (`compra_id`),
  KEY `idx_compra_detalle_producto` (`producto_id`),
  CONSTRAINT `fk_compra_detalle_compra` FOREIGN KEY (`compra_id`) REFERENCES `compras` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_compra_detalle_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

ALTER TABLE `compras`
  ADD COLUMN IF NOT EXISTS `iva_tasa` decimal(5,2) NOT NULL DEFAULT 0.00 AFTER `descuento`,
  ADD COLUMN IF NOT EXISTS `iva_monto` decimal(18,2) NOT NULL DEFAULT 0.00 AFTER `iva_tasa`,
  ADD COLUMN IF NOT EXISTS `igtf_tasa` decimal(5,2) NOT NULL DEFAULT 0.00 AFTER `iva_monto`,
  ADD COLUMN IF NOT EXISTS `igtf_monto` decimal(18,2) NOT NULL DEFAULT 0.00 AFTER `igtf_tasa`;

-- ------------------------------------------------------------
-- 4. Trazabilidad en movimientos_inventario
-- ------------------------------------------------------------
ALTER TABLE `movimientos_inventario`
  ADD COLUMN IF NOT EXISTS `origen_tipo` varchar(30) DEFAULT NULL AFTER `usuario_id`,
  ADD COLUMN IF NOT EXISTS `origen_id` int(11) DEFAULT NULL AFTER `origen_tipo`;

-- Índice para origen (ignorar error si ya existe)
SET @idx_exists := (
  SELECT COUNT(*) FROM information_schema.statistics
  WHERE table_schema = DATABASE() AND table_name = 'movimientos_inventario' AND index_name = 'idx_mov_origen'
);
SET @sql := IF(@idx_exists = 0,
  'ALTER TABLE `movimientos_inventario` ADD KEY `idx_mov_origen` (`origen_tipo`, `origen_id`)',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- ------------------------------------------------------------
-- 5. Permisos
-- ------------------------------------------------------------
INSERT IGNORE INTO permissions (code, module, description) VALUES
('proveedores.ver',      'proveedores', 'Ver proveedores'),
('proveedores.crear',    'proveedores', 'Crear proveedores'),
('proveedores.editar',   'proveedores', 'Editar proveedores'),
('proveedores.eliminar', 'proveedores', 'Eliminar o desactivar proveedores'),
('compras.ver',          'compras',     'Ver compras'),
('compras.crear',        'compras',     'Crear compras en borrador'),
('compras.editar',       'compras',     'Editar compras en borrador'),
('compras.eliminar',     'compras',     'Eliminar compras en borrador'),
('compras.procesar',     'compras',     'Procesar compras y afectar inventario'),
('compras.revertir',     'compras',     'Revertir compras en borrador o procesadas');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN (
  'proveedores.ver','proveedores.crear','proveedores.editar','proveedores.eliminar',
  'compras.ver','compras.crear','compras.editar','compras.eliminar','compras.procesar','compras.revertir'
)
WHERE r.name = 'ADMIN';

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN (
  'proveedores.ver','proveedores.crear','proveedores.editar',
  'compras.ver','compras.crear','compras.editar','compras.procesar','compras.revertir'
)
WHERE r.name = 'OPERADOR';

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN ('proveedores.ver','compras.ver')
WHERE r.name IN ('VENTAS','LECTOR');

COMMIT;
