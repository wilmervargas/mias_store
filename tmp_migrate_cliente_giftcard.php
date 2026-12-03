<?php
require __DIR__ . '/backend/config/Database.php';
$db = Database::conectar();
function hc($db,$t,$c){ $s=$db->prepare("SHOW COLUMNS FROM `$t` LIKE ?"); $s->execute([$c]); return (bool)$s->fetch(); }
$a=[];
if(!hc($db,'clientes','tiene_giftcard')) $a[]="ADD COLUMN tiene_giftcard TINYINT(1) NOT NULL DEFAULT 0 AFTER limite_credito";
if(!hc($db,'clientes','descuento_giftcard')) $a[]="ADD COLUMN descuento_giftcard DECIMAL(5,2) NOT NULL DEFAULT 0 AFTER tiene_giftcard";
if($a){ $db->exec('ALTER TABLE clientes '.implode(', ',$a)); echo "OK\n"; } else echo "NO\n";