-- ============================================================
-- Mia's Store - Reseñas, calificaciones y foro por producto
-- Inspirado en TripAdvisor: puntuación de 5 estrellas + discusiones
-- (preguntas/recomendaciones/respuestas) por producto.
-- Idempotente.
-- ============================================================

SET NAMES utf8mb4;
USE mias_store;

CREATE TABLE IF NOT EXISTS `producto_resenas` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `producto_id` int(10) unsigned NOT NULL,
  `cliente_id` int(10) unsigned DEFAULT NULL,
  `usuario_id` int(10) unsigned DEFAULT NULL,
  `nombre_autor` varchar(120) NOT NULL DEFAULT '',
  `calificacion` tinyint(3) unsigned DEFAULT NULL,
  `tipo` varchar(20) NOT NULL DEFAULT 'resena', -- resena | pregunta | recomendacion
  `comentario` text NOT NULL,
  `respuesta` text DEFAULT NULL,
  `respuesta_nombre` varchar(120) DEFAULT NULL,
  `respuesta_at` datetime DEFAULT NULL,
  `idestatus` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_resena_producto` (`producto_id`, `idestatus`),
  KEY `idx_resena_cliente` (`cliente_id`),
  KEY `idx_resena_tipo` (`tipo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Asegurar columna de promedio en productos (estrellas ya existe como varchar).
-- No se altera el tipo para mantener compatibilidad; se usará como promedio texto.
