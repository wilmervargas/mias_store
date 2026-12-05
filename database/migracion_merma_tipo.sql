-- Agrega el tipo 'merma' al enum de movimientos_inventario
ALTER TABLE movimientos_inventario
  MODIFY COLUMN tipo enum('entrada','salida','ajuste','transferencia','devolucion','venta','compra','migracion','merma') NOT NULL;
