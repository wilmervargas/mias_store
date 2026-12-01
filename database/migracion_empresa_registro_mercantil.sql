-- Migración: Registro Mercantil y documentos de empresa
-- Fecha: 2026-11-30

CREATE TABLE IF NOT EXISTS `empresa_registros_mercantiles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `registro_mercantil` varchar(255) NOT NULL DEFAULT '',
  `fecha_auto` date DEFAULT NULL,
  `numero` varchar(100) NOT NULL DEFAULT '',
  `tomo` varchar(100) NOT NULL DEFAULT '',
  `protocolo` varchar(100) NOT NULL DEFAULT '',
  `concepto` varchar(255) NOT NULL DEFAULT '',
  `observaciones` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `empresa_documentos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tipo` enum('registro_mercantil','rif') NOT NULL DEFAULT 'registro_mercantil',
  `registro_id` int(11) DEFAULT NULL,
  `nombre_original` varchar(255) NOT NULL DEFAULT '',
  `archivo` varchar(255) NOT NULL DEFAULT '',
  `mime` varchar(120) NOT NULL DEFAULT '',
  `tamano` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_empresa_documentos_tipo` (`tipo`),
  KEY `idx_empresa_documentos_registro` (`registro_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
