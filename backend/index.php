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
//    Hay tres sesiones independientes para que iniciar/cerrar sesion en
//    una no afecte a las demas:
//      mias_store_sid         -> panel/dashboard (y personal de la tienda
//                                cuando la peticion no viene de la tienda).
//      mias_store_tienda_sid  -> personal de la tienda (vendedor tomando
//                                pedidos desde el frontend de la tienda).
//      mias_store_cliente_sid -> cliente de la tienda.
//    Antes el cliente y el vendedor compartian mias_store_tienda_sid: al
//    entrar un cliente se hacia unset(user_id) + regenerate y el vendedor
//    quedaba deslogueado (sus llamadas a pedidos devolvian 401).
//    La tienda envia X-App: tienda; el dashboard X-App: panel; las rutas de
//    cliente siempre usan la sesion de cliente aunque no venga el encabezado.
//    Una peticion anonima (sin X-App) nunca usa mias_store_sid salvo que ya
//    traiga su cookie: asi no puede emitir una cookie nueva que reemplace la
//    sesion valida del dashboard.
// ==============================================================
require_once __DIR__ . '/core/Auth.php';

$rutaSesion = ltrim((string) $url, '/');
$appSesion = strtolower(trim((string) ($_SERVER['HTTP_X_APP'] ?? '')));
$appTienda = $appSesion === 'tienda';
$appPanel  = $appSesion === 'panel';
$esRutaCliente = (bool) preg_match('#^(?:api/)?(?:cliente-auth|mis-pedidos|notificaciones-cliente)(?:/|$)#', $rutaSesion);

// Las resenas las crea el cliente; las responde el personal del panel.
$esResenaCliente = (bool) preg_match('#^(?:api/)?resenas(?:/|$)#', $rutaSesion)
    && !preg_match('#/responder$#', $rutaSesion);
$esRutaAuthPanel = (bool) preg_match('#^(?:api/)?auth(?:/|$)#', $rutaSesion);

// Importante: NINGUNA peticion sin X-App puede escribir la sesion del panel.
// Antes, una peticion anonima de la tienda (empresa, tasas, productos...) caia
// en mias_store_sid y PHP le respondia con una cookie de sesion nueva, lo que
// reemplazaba la cookie valida del dashboard y lo sacaba del sistema.
//
// El X-App explicito manda siempre. La tienda usa auth/login, auth/me y
// auth/logout para el vendedor: si esas rutas se forzaran al panel, entrar con
// otro usuario desde la tienda reemplazaria la sesion del dashboard (lo saca).
// Por eso X-App: tienda se evalua ANTES que auth/*. Solo un auth/* sin X-App
// (pestaña vieja del dashboard) usa la sesion del panel.
if ($esRutaCliente || $esResenaCliente) {
    $nombreSesion = 'mias_store_cliente_sid';
} elseif ($appTienda) {
    $nombreSesion = 'mias_store_tienda_sid';
} elseif ($appPanel || $esRutaAuthPanel) {
    $nombreSesion = 'mias_store_sid';
} elseif (isset($_COOKIE['mias_store_sid'])) {
    // Compatibilidad con pestañas viejas del dashboard (aun sin X-App: panel).
    $nombreSesion = 'mias_store_sid';
} else {
    $nombreSesion = 'mias_store_tienda_sid';
}

Auth::definirSesion($nombreSesion);

// No crear sesiones para GET anonimos (paginas publicas): evita miles de
// archivos sess_ vacios y, sobre todo, que se emita una cookie que pise la
// sesion de otro modulo.
$cookieSesion = (string) ($_COOKIE[$nombreSesion] ?? '');
$debeIniciarSesion = $cookieSesion !== ''
    || $metodo !== 'GET'
    || $esRutaCliente
    || $esResenaCliente
    || $esRutaAuthPanel
    || $appSesion !== '';

if ($debeIniciarSesion) {
    Auth::iniciar($nombreSesion);
}

// Las lecturas no modifican la sesion: liberar el lock para permitir
// peticiones concurrentes del dashboard (login/logout son POST).
if (session_status() === PHP_SESSION_ACTIVE && $metodo === 'GET') {
    Auth::liberarSesion();
}

// ==============================================================
// 4. ENRUTADOR MODULAR DE LA API
// ==============================================================
require_once __DIR__ . '/routes/api.php';
