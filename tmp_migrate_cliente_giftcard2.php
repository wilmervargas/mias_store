<?php
require __DIR__ . '/backend/config/Database.php';
$db = Database::conectar();
try { $db->exec("ALTER TABLE clientes ADD COLUMN tiene_giftcard TINYINT(1) NOT NULL DEFAULT 0 AFTER limite_credito"); echo "A\n"; } catch (Throwable $e) { echo "a:".$e->getMessage()."\n"; }
try { $db->exec("ALTER TABLE clientes ADD COLUMN descuento_giftcard DECIMAL(5,2) NOT NULL DEFAULT 0 AFTER tiene_giftcard"); echo "B\n"; } catch (Throwable $e) { echo "b:".$e->getMessage()."\n"; }