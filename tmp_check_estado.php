<?php
require __DIR__ . '/backend/config/Database.php';
$db = Database::conectar();
$r = $db->query("SHOW COLUMNS FROM pedidos LIKE 'estado'")->fetch(PDO::FETCH_ASSOC);
print_r($r);