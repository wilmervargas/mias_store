<?php
// index.php  ->  Front Controller de la API Mia's Store
declare(strict_types=1);

// ==============================================================
// 1. CABECERAS CORS CON CREDENCIALES
//    El dashboard corre en otro puerto (Vite :5173), por lo que
//    se refleja el Origin local y se permite el envio de cookies.
// ==============================================================
$origen = $_SERVER['HTTP_ORIGIN'] ?? '';
$origenPermitido = false;

if ($origen !== '') {
    $partes = parse_url($origen);
    $host = strtolower((string) ($partes['host'] ?? ''));
    $esquema = strtolower((string) ($partes['scheme'] ?? ''));

    $esLocal = in_array($host, ['localhost', '127.0.0.1', '::1', '[::1]'], true);
    $esPrivada = (bool) preg_match('/^(10\\.|192\\.168\\.|172\\.(1[6-9]|2\\d|3[0-1])\\.|169\\.254\\.)/', $host)
        || str_ends_with($host, '.local');

    if (in_array($esquema, ['http', 'https'], true) && ($esLocal || $esPrivada)) {
        $origenPermitido = true;
    }
}

if ($origenPermitido) {
    header('Access-Control-Allow-Origin: ' . $origen);
    header('Vary: Origin');
}
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-App');
header('Access-Control-Max-Age: 86400');
header('X-Content-Type-Options: nosniff');

// Preflight OPTIONS: el navegador lo envia ANTES de un POST/PUT/DELETE
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Content-Type: application/json; charset=utf-8');
    http_response_code(200);
    exit;
}

// Parametros de peticion
$url    = $_GET['url'] ?? '';
$metodo = $_SERVER['REQUEST_METHOD'];

// ==============================================================
// 2. LANDING DE BIENVENIDA (Raiz: http://localhost:8000/)
// ==============================================================
if ($url === '' && $metodo === 'GET') {
    if (file_exists(__DIR__ . '/index.html')) {
        header('Content-Type: text/html; charset=utf-8');
        readfile(__DIR__ . '/index.html');
        exit;
    }
}

// ==============================================================
// 3. SESION PHP (cookie HttpOnly / SameSite=Lax)
//    La tienda y el dashboard usan cookies de sesion distintas. Si
//    compartieran la misma, iniciar/cerrar sesion en la tienda borraria
//    la sesion del panel (unset user_id + session_regenerate_id) y el
//    dashboard pediria la clave de nuevo.
//    La tienda envia el encabezado X-App: tienda; las rutas de cliente
//    tambien usan esa sesion aunque no venga el encabezado.
// ==============================================================
require_once __DIR__ . '/core/Auth.php';

$rutaSesion = ltrim((string) $url, '/');
$appTienda = strtolower(trim((string) ($_SERVER['HTTP_X_APP'] ?? ''))) === 'tienda';
$esRutaCliente = (bool) preg_match('#^(?:api/)?(?:cliente-auth|mis-pedidos|notificaciones-cliente)(?:/|$)#', $rutaSesion);

Auth::iniciar(($appTienda || $esRutaCliente) ? 'mias_store_tienda_sid' : 'mias_store_sid');

// Las lecturas no modifican la sesion: liberar el lock para permitir
// peticiones concurrentes del dashboard (login/logout son POST).
if ($metodo === 'GET') {
    Auth::liberarSesion();
}

// ==============================================================
// 4. ENRUTADOR MODULAR DE LA API
// ==============================================================
require_once __DIR__ . '/routes/api.php';
