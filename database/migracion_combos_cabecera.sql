-- Migración: combos usan producto cabecera (productos.id), no producto_detalles.id
-- Error observado: fk_cbdet_detalle -> producto_detalles(id)
-- Ejecutar en BD existentes. Hacer backup antes.

-- 1) Quitar FK vieja (usa el nombre real si es distinto; el error mostró fk_cbdet_detalle)
ALTER TABLE combo_detalle DROP FOREIGN KEY fk_cbdet_detalle;

-- 2) Convertir IDs de detalle -> IDs de producto cabecera.
--    Si un combo tenía varios detalles del mismo producto cabecera, se conserva una fila
--    y se suman las cantidades.
CREATE TEMPORARY TABLE tmp_combo_detalle_cabecera AS
SELECT
  cd.combo_id,
  pd.producto_id AS producto_cabecera_id,
  SUM(cd.cantidad) AS cantidad
FROM combo_detalle cd
JOIN producto_detalles pd ON pd.id = cd.producto_id
GROUP BY cd.combo_id, pd.producto_id;

DELETE FROM combo_detalle;

INSERT INTO combo_detalle (combo_id, producto_id, cantidad)
SELECT combo_id, producto_cabecera_id, cantidad
FROM tmp_combo_detalle_cabecera;

DROP TEMPORARY TABLE tmp_combo_detalle_cabecera;

-- 3) Nueva FK a productos (cabecera)
ALTER TABLE combo_detalle
  ADD CONSTRAINT fk_combo_detalle_producto
  FOREIGN KEY (producto_id) REFERENCES productos(id);
