<?php
declare(strict_types=1);
/**
 * Normaliza productos: cabecera en productos, presentaciones/SKUs en producto_detalles.
 * Ejecutar: php database/migracion_normalizar_productos.php
 */
require __DIR__ . '/../backend/config/Database.php';

$db = Database::conectar();
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

echo "== Normalizando productos ==\n";

$db->exec("CREATE TABLE IF NOT EXISTS producto_detalles (
  id int(11) NOT NULL AUTO_INCREMENT,
  producto_id int(11) NOT NULL,
  sku varchar(64) DEFAULT NULL,
  codigo_detalle varchar(64) DEFAULT NULL,
  codigo_barras varchar(64) DEFAULT NULL,
  idcolor int(11) DEFAULT 1,
  idtalla int(11) DEFAULT 1,
  costo decimal(12,2) NOT NULL DEFAULT 0.00,
  precio decimal(12,2) NOT NULL DEFAULT 0.00,
  preciofull decimal(12,2) NOT NULL DEFAULT 0.00,
  stock int(11) NOT NULL DEFAULT 0,
  stock_inicial int(11) NOT NULL DEFAULT 0,
  stock_minimo int(11) NOT NULL DEFAULT 0,
  stock_maximo int(11) DEFAULT NULL,
  idestatus int(11) NOT NULL DEFAULT 1,
  legacy_producto_id int(11) DEFAULT NULL,
  created_at timestamp NOT NULL DEFAULT current_timestamp(),
  updated_at timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (id),
  KEY idx_pd_producto (producto_id),
  KEY idx_pd_sku (sku),
  KEY idx_pd_estatus (idestatus),
  KEY idx_pd_legacy (legacy_producto_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci");

function hasFk(PDO $db, string $table, string $fk): bool {
  $s = $db->prepare("SELECT 1 FROM information_schema.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=:t AND CONSTRAINT_NAME=:fk AND CONSTRAINT_TYPE='FOREIGN KEY'");
  $s->execute([':t'=>$table, ':fk'=>$fk]);
  return (bool)$s->fetchColumn();
}
function dropFkIfExists(PDO $db, string $table, string $fk): void {
  if (hasFk($db, $table, $fk)) { $db->exec("ALTER TABLE `$table` DROP FOREIGN KEY `$fk`"); echo "dropped $fk\n"; }
}
function dropFkToTable(PDO $db, string $table, string $col, string $refTable): void {
  $stmt = $db->prepare("SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=:t AND COLUMN_NAME=:c AND REFERENCED_TABLE_NAME=:r");
  $stmt->execute([':t'=>$table, ':c'=>$col, ':r'=>$refTable]);
  foreach ($stmt->fetchAll(PDO::FETCH_COLUMN) as $fk) { $db->exec("ALTER TABLE `$table` DROP FOREIGN KEY `$fk`"); echo "dropped $fk on $table\n"; }
}

$hasDetalles = (int)$db->query("SELECT COUNT(*) FROM producto_detalles")->fetchColumn() > 0;
$hasHijos = (int)$db->query("SELECT COUNT(*) FROM productos WHERE es_base = 0")->fetchColumn() > 0;

if (!$hasDetalles && $hasHijos) {
  $db->beginTransaction();
  try {
    // 1) Hijos con base: mover a producto_detalles manteniendo el mismo ID
    $db->exec("INSERT INTO producto_detalles
      (id, producto_id, sku, codigo_detalle, codigo_barras, idcolor, idtalla, costo, precio, preciofull, stock, stock_inicial, stock_minimo, stock_maximo, idestatus, legacy_producto_id, created_at, updated_at)
      SELECT p.id, p.producto_base_id, COALESCE(NULLIF(p.sku_base,''), NULLIF(p.codigo_detalle,''), CONCAT('SKU-',p.id)),
             p.codigo_detalle, p.codigo_barras, COALESCE(p.idcolor,1), COALESCE(p.idtalla,1),
             COALESCE(p.costo,0), COALESCE(p.precio,0), COALESCE(p.preciofull,0),
             COALESCE(p.stock,0), COALESCE(p.stock_inicial,0), COALESCE(p.stock_minimo,0), p.stock_maximo,
             COALESCE(p.idestatus,1), p.id, p.created_at, p.updated_at
      FROM productos p
      WHERE p.es_base = 0 AND p.producto_base_id IS NOT NULL AND p.producto_base_id > 0");

    // 2) Standalone (es_base=0 sin base): convertir producto en cabecera y crear detalle con nuevo ID, remapear referencias
    $standalones = $db->query("SELECT * FROM productos WHERE es_base = 0 AND (producto_base_id IS NULL OR producto_base_id = 0)")->fetchAll(PDO::FETCH_ASSOC);
    foreach ($standalones as $p) {
      $db->prepare("UPDATE productos SET es_base=1, producto_base_id=NULL WHERE id=:id")->execute([':id'=>$p['id']]);
      $ins = $db->prepare("INSERT INTO producto_detalles
        (producto_id, sku, codigo_detalle, codigo_barras, idcolor, idtalla, costo, precio, preciofull, stock, stock_inicial, stock_minimo, stock_maximo, idestatus, legacy_producto_id, created_at, updated_at)
        VALUES (:pid,:sku,:cd,:cb,:col,:tal,:costo,:precio,:pf,:stock,:si,:smin,:smax,:est,:leg,:ca,:ua)");
      $ins->execute([
        ':pid'=>$p['id'], ':sku'=>$p['sku_base'] ?: $p['codigo_producto'] ?: ('SKU-'.$p['id']),
        ':cd'=>$p['codigo_detalle'], ':cb'=>$p['codigo_barras'], ':col'=>$p['idcolor'] ?: 1, ':tal'=>$p['idtalla'] ?: 1,
        ':costo'=>$p['costo'] ?: 0, ':precio'=>$p['precio'] ?: 0, ':pf'=>$p['preciofull'] ?: 0,
        ':stock'=>$p['stock'] ?: 0, ':si'=>$p['stock_inicial'] ?: 0, ':smin'=>$p['stock_minimo'] ?: 0, ':smax'=>$p['stock_maximo'],
        ':est'=>$p['idestatus'] ?: 1, ':leg'=>$p['id'], ':ca'=>$p['created_at'], ':ua'=>$p['updated_at']
      ]);
      $newId = (int)$db->lastInsertId();
      // remapear referencias del viejo producto id (que ahora es cabecera) a nuevo detalle id.
      // combo_detalle referencia productos (cabecera), no producto_detalles.
      foreach (['inventario','movimientos_inventario','compra_detalle','producto_almacen'] as $t) {
        $exists = $db->query("SHOW TABLES LIKE '$t'")->fetchColumn();
        if (!$exists) continue;
        $db->prepare("UPDATE `$t` SET producto_id=:new WHERE producto_id=:old")->execute([':new'=>$newId, ':old'=>$p['id']]);
      }
    }

    // 3) Quitar FKs que apuntan a productos desde tablas dependientes (para poder borrar hijos de productos)
    // combo_detalle referencia productos (cabecera) por diseño actual; no debe apuntar a producto_detalles.
    foreach (['inventario','movimientos_inventario','compra_detalle','producto_almacen'] as $t) {
      $exists = $db->query("SHOW TABLES LIKE '$t'")->fetchColumn();
      if (!$exists) continue;
      dropFkToTable($db, $t, 'producto_id', 'productos');
    }

    // 4) Borrar hijos ya migrados de productos (los que tenían base)
    $db->exec("DELETE FROM productos WHERE es_base = 0 AND producto_base_id IS NOT NULL");

    $db->commit();
    echo "Datos migrados.\n";
  } catch (Throwable $e) {
    $db->rollBack();
    throw $e;
  }
}

// 5) Asegurar FKs a producto_detalles
// combo_detalle.producto_id referencia productos (cabecera), no producto_detalles.
foreach ([['inventario','fk_inv_detalle','CASCADE'], ['movimientos_inventario','fk_mov_detalle','RESTRICT'], ['compra_detalle','fk_cdet_detalle','RESTRICT'], ['producto_almacen','fk_pa_detalle','CASCADE']] as [$t,$fk,$del]) {
  $exists = $db->query("SHOW TABLES LIKE '$t'")->fetchColumn();
  if (!$exists) continue;
  dropFkToTable($db, $t, 'producto_id', 'productos');
  if (!hasFk($db, $t, $fk)) {
    // Solo agregar si todos los producto_id existen en producto_detalles o son null
    try {
      $db->exec("ALTER TABLE `$t` ADD CONSTRAINT `$fk` FOREIGN KEY (`producto_id`) REFERENCES `producto_detalles`(`id`) ON DELETE $del");
      echo "added $fk\n";
    } catch (Throwable $e) { echo "warn $fk: {$e->getMessage()}\n"; }
  }
}

// 5b) combo_detalle debe apuntar a productos (cabecera)
if ($db->query("SHOW TABLES LIKE 'combo_detalle'")->fetchColumn()) {
  dropFkToTable($db, 'combo_detalle', 'producto_id', 'producto_detalles');
  if (!hasFk($db, 'combo_detalle', 'fk_combo_detalle_producto')) {
    try {
      $db->exec("ALTER TABLE `combo_detalle` ADD CONSTRAINT `fk_combo_detalle_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos`(`id`) ON DELETE RESTRICT");
      echo "added fk_combo_detalle_producto\n";
    } catch (Throwable $e) { echo "warn fk_combo_detalle_producto: {$e->getMessage()}\n"; }
  }
}

// 6) FK de producto_detalles.producto_id -> productos.id
if (!hasFk($db, 'producto_detalles', 'fk_pd_producto')) {
  try { $db->exec("ALTER TABLE producto_detalles ADD CONSTRAINT fk_pd_producto FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE"); echo "added fk_pd_producto\n"; }
  catch (Throwable $e) { echo "warn fk_pd_producto: {$e->getMessage()}\n"; }
}

echo "OK\n";
