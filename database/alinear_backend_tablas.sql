-- ============================================================
-- Mia's Store - Alineacion de tablas del backend (idempotente)
-- Base de datos: mias_store
--
-- Objetivo:
--   Alinear el esquema de la BD con lo que espera el backend actual
--   (productos base/SKU, codigo_producto/codigo_detalle, unidades,
--   y tablas de autenticacion/autorizacion).
--
-- Seguro para ejecutar varias veces: usa INFORMATION_SCHEMA y
-- CREATE TABLE IF NOT EXISTS / INSERT IGNORE donde aplica.
--
-- Uso:
--   mysql -u root -D mias_store < database/alinear_backend_tablas.sql
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
USE mias_store;

START TRANSACTION;

-- ------------------------------------------------------------
-- 1. Tabla unidades (catalogo requerido por productos/catalogos)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS unidades (
  id          INT          NOT NULL AUTO_INCREMENT,
  nombre      VARCHAR(60)  NOT NULL,
  abreviatura VARCHAR(20)  NOT NULL,
  idestatus   INT          NOT NULL DEFAULT 1,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_unidades_nombre (nombre),
  UNIQUE KEY uq_unidades_abreviatura (abreviatura),
  KEY idx_unidades_estatus (idestatus)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO unidades (id, nombre, abreviatura, idestatus) VALUES
  (1,  'Unidad',    'UND', 1),
  (2,  'Pieza',     'PZA', 1),
  (3,  'Docena',    'DOC', 1),
  (4,  'Paquete',   'PAQ', 1),
  (5,  'Caja',      'CAJ', 1),
  (6,  'Kilogramo', 'KG',  1),
  (7,  'Gramo',     'G',   1),
  (8,  'Litro',     'L',   1),
  (9,  'Mililitro', 'ML',  1),
  (10, 'Metro',     'M',   1);

-- ------------------------------------------------------------
-- 2. Columnas de productos esperadas por el backend actual
-- ------------------------------------------------------------

-- 2.1 es_base (v3)
SET @col_exists := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND COLUMN_NAME = 'es_base'
);
SET @sql := IF(@col_exists = 0,
  'ALTER TABLE productos ADD COLUMN es_base TINYINT(1) NOT NULL DEFAULT 0 AFTER producto_base_id',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2.2 codigo_producto (v4)
SET @col_exists := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND COLUMN_NAME = 'codigo_producto'
);
SET @sql := IF(@col_exists = 0,
  'ALTER TABLE productos ADD COLUMN codigo_producto VARCHAR(64) NULL AFTER sku_base',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2.3 codigo_detalle (v4)
SET @col_exists := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND COLUMN_NAME = 'codigo_detalle'
);
SET @sql := IF(@col_exists = 0,
  'ALTER TABLE productos ADD COLUMN codigo_detalle VARCHAR(64) NULL AFTER codigo_producto',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2.4 idunidad (migracion_unidades)
SET @col_exists := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND COLUMN_NAME = 'idunidad'
);
SET @sql := IF(@col_exists = 0,
  'ALTER TABLE productos ADD COLUMN idunidad INT NOT NULL DEFAULT 1 AFTER idtalla',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- ------------------------------------------------------------
-- 3. Normalizacion de datos para columnas nuevas
-- ------------------------------------------------------------

-- 3.1 es_base por defecto en 0
UPDATE productos SET es_base = 0 WHERE es_base IS NULL;

-- 3.2 codigo_producto / codigo_detalle
UPDATE productos p
LEFT JOIN productos pb ON pb.id = p.producto_base_id
SET
  p.codigo_producto = CASE
    WHEN p.codigo_producto IS NOT NULL AND p.codigo_producto <> '' THEN p.codigo_producto
    WHEN p.es_base = 1 THEN p.sku_base
    WHEN p.producto_base_id IS NOT NULL THEN COALESCE(pb.sku_base, pb.codigo_producto, p.sku_base)
    ELSE p.sku_base
  END
WHERE p.codigo_producto IS NULL OR p.codigo_producto = '';

UPDATE productos p
LEFT JOIN productos pb ON pb.id = p.producto_base_id
SET
  p.codigo_detalle = CASE
    WHEN p.es_base = 1 THEN NULL
    WHEN p.codigo_detalle IS NOT NULL AND p.codigo_detalle <> '' THEN p.codigo_detalle
    WHEN p.producto_base_id IS NOT NULL THEN CONCAT(COALESCE(pb.codigo_producto, pb.sku_base, p.sku_base), '-D', LPAD(p.id, 2, '0'))
    ELSE CONCAT(COALESCE(p.codigo_producto, p.sku_base), '-D', LPAD(p.id, 2, '0'))
  END
WHERE p.es_base = 0 AND (p.codigo_detalle IS NULL OR p.codigo_detalle = '');

UPDATE productos SET codigo_producto = sku_base WHERE codigo_producto IS NULL OR codigo_producto = '';

-- 3.3 idunidad desde unidad_medida (crea unidades ad-hoc si hace falta)
INSERT INTO unidades (nombre, abreviatura, idestatus)
SELECT DISTINCT TRIM(p.unidad_medida), UPPER(TRIM(p.unidad_medida)), 1
FROM productos p
LEFT JOIN unidades u ON UPPER(u.abreviatura) = UPPER(TRIM(p.unidad_medida))
WHERE p.unidad_medida IS NOT NULL AND TRIM(p.unidad_medida) <> '' AND u.id IS NULL;

UPDATE productos p
JOIN unidades u ON UPPER(u.abreviatura) = UPPER(TRIM(p.unidad_medida))
SET p.idunidad = u.id
WHERE p.unidad_medida IS NOT NULL AND TRIM(p.unidad_medida) <> '';

UPDATE productos SET idunidad = 1 WHERE idunidad IS NULL OR idunidad = 0;

-- ------------------------------------------------------------
-- 4. Indices / constraints de productos
-- ------------------------------------------------------------

-- 4.1 idx_producto_es_base
SET @idx_exists := (
  SELECT COUNT(*) FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND INDEX_NAME = 'idx_producto_es_base'
);
SET @sql := IF(@idx_exists = 0,
  'CREATE INDEX idx_producto_es_base ON productos (es_base)',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 4.2 idx_producto_codigo_producto
SET @idx_exists := (
  SELECT COUNT(*) FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND INDEX_NAME = 'idx_producto_codigo_producto'
);
SET @sql := IF(@idx_exists = 0,
  'CREATE INDEX idx_producto_codigo_producto ON productos (codigo_producto)',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 4.3 uq_producto_codigo_detalle (permite varios NULL para es_base=1)
SET @idx_exists := (
  SELECT COUNT(*) FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND INDEX_NAME = 'uq_producto_codigo_detalle'
);
SET @sql := IF(@idx_exists = 0,
  'ALTER TABLE productos ADD UNIQUE KEY uq_producto_codigo_detalle (codigo_detalle)',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 4.4 idx_productos_idunidad
SET @idx_exists := (
  SELECT COUNT(*) FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos' AND INDEX_NAME = 'idx_productos_idunidad'
);
SET @sql := IF(@idx_exists = 0,
  'ALTER TABLE productos ADD KEY idx_productos_idunidad (idunidad)',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 4.5 fk_productos_unidad
SET @fk_exists := (
  SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos'
    AND CONSTRAINT_NAME = 'fk_productos_unidad' AND CONSTRAINT_TYPE = 'FOREIGN KEY'
);
SET @sql := IF(@fk_exists = 0,
  'ALTER TABLE productos ADD CONSTRAINT fk_productos_unidad FOREIGN KEY (idunidad) REFERENCES unidades(id) ON UPDATE CASCADE ON DELETE RESTRICT',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 4.6 chk_producto_precio: backend permite base con precio 0, hijos > 0 por validacion app
SET @chk_name := (
  SELECT CONSTRAINT_NAME
  FROM information_schema.TABLE_CONSTRAINTS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos'
    AND CONSTRAINT_TYPE = 'CHECK' AND CONSTRAINT_NAME = 'chk_producto_precio'
  LIMIT 1
);
SET @sql := IF(@chk_name IS NOT NULL,
  CONCAT('ALTER TABLE productos DROP CHECK ', @chk_name),
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @chk_exists := (
  SELECT COUNT(*)
  FROM information_schema.TABLE_CONSTRAINTS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos'
    AND CONSTRAINT_TYPE = 'CHECK' AND CONSTRAINT_NAME = 'chk_producto_precio'
);
SET @sql := IF(@chk_exists = 0,
  'ALTER TABLE productos ADD CONSTRAINT chk_producto_precio CHECK (precio >= 0)',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- ------------------------------------------------------------
-- 5. Tablas de autenticacion/autorizacion (backend Auth/Authz)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
    full_name     VARCHAR(150) NOT NULL,
    email         VARCHAR(190) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_active     TINYINT(1)   NOT NULL DEFAULT 1,
    is_staff      TINYINT(1)   NOT NULL DEFAULT 0,
    is_superuser  TINYINT(1)   NOT NULL DEFAULT 0,
    last_login    DATETIME     NULL DEFAULT NULL,
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    KEY idx_users_active (is_active),
    KEY idx_users_superuser (is_superuser)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS roles (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name        VARCHAR(60)  NOT NULL,
    description VARCHAR(255) NOT NULL DEFAULT '',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_roles_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS permissions (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    code        VARCHAR(80)  NOT NULL,
    module      VARCHAR(50)  NOT NULL,
    description VARCHAR(255) NOT NULL DEFAULT '',
    PRIMARY KEY (id),
    UNIQUE KEY uq_permissions_code (code),
    KEY idx_permissions_module (module)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_roles (
    user_id INT UNSIGNED NOT NULL,
    role_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (user_id, role_id),
    KEY idx_user_roles_role (role_id),
    CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS role_permissions (
    role_id       INT UNSIGNED NOT NULL,
    permission_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    KEY idx_role_permissions_permission (permission_id),
    CONSTRAINT fk_role_permissions_role FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE,
    CONSTRAINT fk_role_permissions_permission FOREIGN KEY (permission_id) REFERENCES permissions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_permissions (
    user_id       INT UNSIGNED NOT NULL,
    permission_id INT UNSIGNED NOT NULL,
    allowed       TINYINT(1)   NOT NULL DEFAULT 1,
    PRIMARY KEY (user_id, permission_id),
    KEY idx_user_permissions_permission (permission_id),
    CONSTRAINT fk_user_permissions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_user_permissions_permission FOREIGN KEY (permission_id) REFERENCES permissions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 6. Permisos minimos para unidades (si se usa modulo unidades)
-- ------------------------------------------------------------
INSERT IGNORE INTO permissions (code, module, description) VALUES
  ('unidades.ver',      'unidades', 'Ver unidades de medida'),
  ('unidades.crear',    'unidades', 'Crear unidades de medida'),
  ('unidades.editar',   'unidades', 'Editar unidades de medida'),
  ('unidades.eliminar', 'unidades', 'Eliminar o desactivar unidades de medida');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT rp.role_id, p2.id
FROM role_permissions rp
JOIN permissions p1 ON p1.id = rp.permission_id AND p1.module = 'catalogos'
JOIN permissions p2 ON p2.module = 'unidades' AND p2.code = REPLACE(p1.code, 'catalogos.', 'unidades.');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'ADMIN' AND p.module = 'unidades';

COMMIT;
SET FOREIGN_KEY_CHECKS = 1;

-- ------------------------------------------------------------
-- Verificacion rapida
-- ------------------------------------------------------------
SELECT 'productos.columnas' AS verificacion,
  SUM(COLUMN_NAME='es_base') AS es_base,
  SUM(COLUMN_NAME='codigo_producto') AS codigo_producto,
  SUM(COLUMN_NAME='codigo_detalle') AS codigo_detalle,
  SUM(COLUMN_NAME='idunidad') AS idunidad
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'productos';

SELECT 'unidades' AS tabla, COUNT(*) AS total FROM unidades;
SELECT 'users' AS tabla, COUNT(*) AS total FROM users;
SELECT 'roles' AS tabla, COUNT(*) AS total FROM roles;
SELECT 'permissions' AS tabla, COUNT(*) AS total FROM permissions;