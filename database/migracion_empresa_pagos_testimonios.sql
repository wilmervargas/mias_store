-- ============================================================
-- Mia's Store - Formas de pago en empresa + Testimonios (clientes satisfechos)
-- Idempotente (MariaDB).
-- ============================================================

SET NAMES utf8mb4;
USE mias_store;

-- Empresa: formas de pago
ALTER TABLE `empresa`
  ADD COLUMN IF NOT EXISTS `banco_nombre` VARCHAR(120) NULL DEFAULT NULL AFTER `tasa_cobro`,
  ADD COLUMN IF NOT EXISTS `banco_tipo_cuenta` VARCHAR(30) NULL DEFAULT NULL AFTER `banco_nombre`,
  ADD COLUMN IF NOT EXISTS `banco_numero_cuenta` VARCHAR(60) NULL DEFAULT NULL AFTER `banco_tipo_cuenta`,
  ADD COLUMN IF NOT EXISTS `banco_titular` VARCHAR(160) NULL DEFAULT NULL AFTER `banco_numero_cuenta`,
  ADD COLUMN IF NOT EXISTS `banco_rif` VARCHAR(40) NULL DEFAULT NULL AFTER `banco_titular`,
  ADD COLUMN IF NOT EXISTS `pago_movil_banco` VARCHAR(120) NULL DEFAULT NULL AFTER `banco_rif`,
  ADD COLUMN IF NOT EXISTS `pago_movil_telefono` VARCHAR(30) NULL DEFAULT NULL AFTER `pago_movil_banco`,
  ADD COLUMN IF NOT EXISTS `pago_movil_cedula` VARCHAR(40) NULL DEFAULT NULL AFTER `pago_movil_telefono`,
  ADD COLUMN IF NOT EXISTS `zelle` VARCHAR(160) NULL DEFAULT NULL AFTER `pago_movil_cedula`,
  ADD COLUMN IF NOT EXISTS `paypal` VARCHAR(160) NULL DEFAULT NULL AFTER `zelle`,
  ADD COLUMN IF NOT EXISTS `binance` VARCHAR(160) NULL DEFAULT NULL AFTER `paypal`;

-- Testimonios / clientes satisfechos
CREATE TABLE IF NOT EXISTS `testimonios_clientes` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nombre_cliente` varchar(120) NOT NULL DEFAULT '',
  `opinion` text NOT NULL,
  `calificacion` tinyint(3) unsigned DEFAULT NULL,
  `tipo_media` varchar(10) NOT NULL DEFAULT 'imagen', -- imagen | video
  `archivo` varchar(255) DEFAULT NULL,
  `idestatus` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_testimonio_estatus` (`idestatus`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
