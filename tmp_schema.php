<?php
require __DIR__ . '/backend/config/Database.php';
$db = Database::conectar();
foreach (['pedidos', 'deudas_cobros', 'pedidos_pagos_legado', 'pedido_cuotas_legado'] as $t) {
    echo "=== $t ===\n";
    try {
        $cols = $db->query("SHOW COLUMNS FROM `$t`")->fetchAll(PDO::FETCH_ASSOC);
        foreach ($cols as $c) {
            echo $c['Field'] . ' | ' . $c['Type'] . ' | null=' . $c['Null'] . ' | def=' . ($c['Default'] ?? 'NULL') . "\n";
        }
    } catch (Throwable $e) {
        echo "(no existe)\n";
    }
    echo "\n";
}
echo "=== sample pedidos ===\n";
$rows = $db->query("SELECT id,numero_pedido,estado,tipo_pago,num_cuotas FROM pedidos ORDER BY id DESC LIMIT 10")->fetchAll(PDO::FETCH_ASSOC);
foreach ($rows as $r) echo json_encode($r, JSON_UNESCAPED_UNICODE) . "\n";
echo "\n=== sample deudas_cobros ===\n";
$rows = $db->query("SELECT * FROM deudas_cobros ORDER BY id DESC LIMIT 10")->fetchAll(PDO::FETCH_ASSOC);
foreach ($rows as $r) echo json_encode($r, JSON_UNESCAPED_UNICODE) . "\n";
