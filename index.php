<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$dsn = 'mysql:host=127.0.0.1;dbname=mias_store;charset=utf8mb4';
$usuario = 'root';
$clave = '';

try {
    $pdo = new PDO($dsn, $usuario, $clave, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    $categoriasRaw = $_GET['categorias'] ?? '';
    $categorias = is_string($categoriasRaw) ? trim($categoriasRaw) : '';

    if (mb_strlen($categorias, 'UTF-8') > 60) {
        http_response_code(400);
        echo json_encode([
            'ok' => false,
            'error' => 'El parámetro categorias excede la longitud permitida',
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $columnasPermitidas = [
        'id' => 'id',
        'nombre' => 'nombre',
        'descripcion' => 'descripcion',
        'idestatus' => 'idestatus',
    ];
    $direccionesPermitidas = [
        'asc' => 'ASC',
        'desc' => 'DESC',
    ];

    $ordenParam = is_string($_GET['orden'] ?? null) ? strtolower(trim($_GET['orden'])) : 'id';
    $dirParam = is_string($_GET['dir'] ?? null) ? strtolower(trim($_GET['dir'])) : 'asc';

    $columnaOrden = $columnasPermitidas[$ordenParam] ?? 'id';
    $direccionOrden = $direccionesPermitidas[$dirParam] ?? 'ASC';

    // Ajusta "nombre" o "categorias" según el nombre real de tu columna en la tabla categorias
    if ($categorias !== '') {
        $sql = "SELECT id, nombre, descripcion, idestatus
                FROM categorias
                WHERE nombre = :categorias
                ORDER BY {$columnaOrden} {$direccionOrden}";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([':categorias' => $categorias]);
    } else {
        $sql = "SELECT id, nombre, descripcion, idestatus
                FROM categorias
                ORDER BY {$columnaOrden} {$direccionOrden}";
        $stmt = $pdo->query($sql);
    }

    $filas = $stmt->fetchAll();

    echo json_encode([
        'ok' => true,
        'total' => count($filas),
        'data' => $filas,
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);

} catch (Throwable $e) {
    error_log($e->getMessage());

    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'Error interno del servidor',
    ], JSON_UNESCAPED_UNICODE);
}