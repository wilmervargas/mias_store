-- Migración: aprobación de crédito para clientes web + notificaciones de panel
-- Fecha: 2026-12-07

-- 1) Campo para controlar si el cliente puede comprar a crédito.
--    0 = Nuevo (solo contado), 1 = Aprobado para crédito.
ALTER TABLE clientes
  ADD COLUMN IF NOT EXISTS credito_aprobado TINYINT(1) NOT NULL DEFAULT 0 AFTER origen;

ALTER TABLE clientes
  ADD COLUMN IF NOT EXISTS max_cuotas_credito INT NOT NULL DEFAULT 1 AFTER credito_aprobado;

-- Clientes existentes se consideran aprobados para no romper operación previa.
UPDATE clientes
SET credito_aprobado = 1
WHERE (origen IS NULL OR origen <> 'CLIENTEWEB')
  AND (credito_aprobado IS NULL OR credito_aprobado = 0);

-- 2) Notificaciones para el panel (admin/vendedores).
CREATE TABLE IF NOT EXISTS notificaciones_panel (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  tipo VARCHAR(40) NOT NULL DEFAULT 'info',
  titulo VARCHAR(160) NOT NULL DEFAULT '',
  mensaje TEXT NOT NULL,
  data_json TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_np_tipo (tipo),
  KEY idx_np_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS notificaciones_panel_lecturas (
  notificacion_id INT UNSIGNED NOT NULL,
  usuario_id INT UNSIGNED NOT NULL,
  leida_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (notificacion_id, usuario_id),
  KEY idx_npl_usuario (usuario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
