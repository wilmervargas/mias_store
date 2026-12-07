-- ============================================================
-- Mia's Store - Notificaciones para clientes web
-- Crea la tabla usada para avisar en la tienda cuando el
-- dashboard confirma un pago.
-- Idempotente: puede ejecutarse varias veces.
-- ============================================================

SET NAMES utf8mb4;
USE mias_store;

CREATE TABLE IF NOT EXISTS `notificaciones_cliente` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `usuario_id` int(10) unsigned DEFAULT NULL,
  `cliente_id` int(10) unsigned NOT NULL,
  `pedido_id` int(10) unsigned DEFAULT NULL,
  `tipo` varchar(40) NOT NULL DEFAULT 'pago',
  `titulo` varchar(160) NOT NULL DEFAULT '',
  `mensaje` text NOT NULL,
  `leida` tinyint(1) NOT NULL DEFAULT 0,
  `leida_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_notif_usuario` (`usuario_id`,`leida`),
  KEY `idx_notif_pedido` (`pedido_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
