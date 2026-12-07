-- Indices de rendimiento para Mia's Store.
-- Idempotente: se puede ejecutar varias veces (MariaDB >= 10.1).
-- Uso: mysql -u root mias_store -e "source database/migracion_indices_rendimiento.sql"

ALTER TABLE `pedidos`
  ADD INDEX IF NOT EXISTS `idx_pedidos_cliente` (`cliente_id`),
  ADD INDEX IF NOT EXISTS `idx_pedidos_estado` (`estado`),
  ADD INDEX IF NOT EXISTS `idx_pedidos_fecha` (`fecha_pedido`);

ALTER TABLE `deudas_cobros`
  ADD INDEX IF NOT EXISTS `idx_dc_vencimiento` (`fecha_vencimiento`);

ALTER TABLE `clientes`
  ADD INDEX IF NOT EXISTS `idx_clientes_nombre` (`nombre`);
