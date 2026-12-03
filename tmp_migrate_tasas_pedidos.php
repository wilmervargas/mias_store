<?php
require __DIR__ . '/backend/config/Database.php';
$db = Database::conectar();
function hasCol(PDO $db,$t,$c){ $c=str_replace("'","''",$c); return (bool)$db->query("SHOW COLUMNS FROM `$t` LIKE '$c'")->fetch(); }
$alters=[];
if(!hasCol($db,'pedidos','moneda')) $alters[]="ADD COLUMN moneda VARCHAR(10) NOT NULL DEFAULT 'USD' AFTER estado";
if(!hasCol($db,'pedidos','tasa_cambio')) $alters[]="ADD COLUMN tasa_cambio DECIMAL(18,6) NOT NULL DEFAULT 1 AFTER moneda";
if(!hasCol($db,'pedidos','modo_tasa')) $alters[]="ADD COLUMN modo_tasa VARCHAR(20) NOT NULL DEFAULT 'ajuste' AFTER tasa_cambio";
if($alters){ $db->exec("ALTER TABLE pedidos ".implode(', ',$alters)); echo "ALTER OK\n"; } else echo "NO ALTER\n";
