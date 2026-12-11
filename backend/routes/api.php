<?php
// routes/api.php  ->  Router central de la API Mia's Store
// Recibe $url y $metodo definidos en index.php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../controllers/ProductoController.php';
require_once __DIR__ . '/../controllers/CategoriaController.php';
require_once __DIR__ . '/../controllers/SubcategoriaController.php';
require_once __DIR__ . '/../controllers/MarcaController.php';
require_once __DIR__ . '/../controllers/ReporteController.php';
require_once __DIR__ . '/../controllers/AlmacenController.php';
require_once __DIR__ . '/../controllers/UbicacionController.php';
require_once __DIR__ . '/../controllers/CatalogoController.php';
require_once __DIR__ . '/../controllers/InventarioController.php';
require_once __DIR__ . '/../controllers/WhatsAppController.php';
require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../core/Authz.php';
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/UsuarioController.php';
require_once __DIR__ . '/../controllers/RolController.php';
require_once __DIR__ . '/../controllers/PermisoController.php';
require_once __DIR__ . '/../controllers/SeguridadController.php';
require_once __DIR__ . '/../controllers/TasaCambioController.php';
require_once __DIR__ . '/../controllers/EmpresaController.php';
require_once __DIR__ . '/../controllers/ComboController.php';
require_once __DIR__ . '/../controllers/ProveedorController.php';
require_once __DIR__ . '/../controllers/ClienteController.php';
require_once __DIR__ . '/../controllers/CompraController.php';
require_once __DIR__ . '/../controllers/PedidoController.php';
require_once __DIR__ . '/../controllers/DeudaCobroController.php';
require_once __DIR__ . '/../controllers/ClienteAuthController.php';
require_once __DIR__ . '/../controllers/ClientePedidoController.php';
require_once __DIR__ . '/../controllers/NotificacionClienteController.php';
require_once __DIR__ . '/../controllers/NotificacionPanelController.php';
require_once __DIR__ . '/../controllers/ResenaProductoController.php';
require_once __DIR__ . '/../controllers/TestimonioClienteController.php';

$ctrlProd  = new ProductoController();
$ctrlCat   = new CategoriaController();
$ctrlSub   = new SubcategoriaController();
$ctrlMarca = new MarcaController();
$ctrlRepo  = new ReporteController();
$ctrlAlm   = new AlmacenController();
$ctrlUbi   = new UbicacionController();
$ctrlCatal = new CatalogoController();
$ctrlInv   = new InventarioController();
$ctrlWa    = new WhatsAppController();
$ctrlAuth  = new AuthController();
$ctrlUser  = new UsuarioController();
$ctrlRol   = new RolController();
$ctrlPerm  = new PermisoController();
$ctrlSeg   = new SeguridadController();
$ctrlTasa  = new TasaCambioController();
$ctrlEmp   = new EmpresaController();
$ctrlCombo = new ComboController();
$ctrlProv  = new ProveedorController();
$ctrlCli   = new ClienteController();
$ctrlComp  = new CompraController();
$ctrlPed   = new PedidoController();
$ctrlDeuda = new DeudaCobroController();
$ctrlClienteAuth = new ClienteAuthController();
$ctrlClientePedido = new ClientePedidoController();
$ctrlNotifCliente = new NotificacionClienteController();
$ctrlNotifPanel = new NotificacionPanelController();
$ctrlResena = new ResenaProductoController();
$ctrlTestimonio = new TestimonioClienteController();

// ==============================================================
// 0. AUTENTICACION Y CONTROL DE ACCESOS
// ==============================================================
if ($metodo === 'POST' && ($url === 'auth/login' || $url === 'api/auth/login')) {
    $ctrlAuth->login();
    exit;
}
if ($metodo === 'GET' && ($url === 'auth/me' || $url === 'api/auth/me')) {
    $ctrlAuth->me();
    exit;
}
if ($metodo === 'POST' && ($url === 'auth/logout' || $url === 'api/auth/logout')) {
    $ctrlAuth->logout();
    exit;
}

// Auth de clientes (tienda / portal)
if ($metodo === 'POST' && ($url === 'cliente-auth/registrar' || $url === 'api/cliente-auth/registrar')) {
    $ctrlClienteAuth->registrar();
    exit;
}
if ($metodo === 'POST' && ($url === 'cliente-auth/login' || $url === 'api/cliente-auth/login')) {
    $ctrlClienteAuth->login();
    exit;
}
if ($metodo === 'GET' && ($url === 'cliente-auth/me' || $url === 'api/cliente-auth/me')) {
    $ctrlClienteAuth->me();
    exit;
}
if ($metodo === 'POST' && ($url === 'cliente-auth/logout' || $url === 'api/cliente-auth/logout')) {
    $ctrlClienteAuth->logout();
    exit;
}
if ($metodo === 'POST' && ($url === 'cliente-auth/pregunta-seguridad' || $url === 'api/cliente-auth/pregunta-seguridad')) {
    $ctrlClienteAuth->preguntaSeguridad();
    exit;
}
if ($metodo === 'POST' && ($url === 'cliente-auth/recuperar-clave' || $url === 'api/cliente-auth/recuperar-clave')) {
    $ctrlClienteAuth->recuperarClave();
    exit;
}
if ($metodo === 'POST' && ($url === 'cliente-auth/recuperar-telefono' || $url === 'api/cliente-auth/recuperar-telefono')) {
    $ctrlClienteAuth->solicitarCodigoTelefono();
    exit;
}
if ($metodo === 'POST' && ($url === 'cliente-auth/confirmar-recuperacion-telefono' || $url === 'api/cliente-auth/confirmar-recuperacion-telefono')) {
    $ctrlClienteAuth->confirmarRecuperacionTelefono();
    exit;
}

// Usuarios y cuentas
if ($metodo === 'GET' && preg_match('#^(?:api/)?usuarios/([0-9]+)$#', $url, $m)) {
    $ctrlUser->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'usuarios' || $url === 'api/usuarios')) {
    $ctrlUser->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'usuarios' || $url === 'api/usuarios')) {
    $ctrlUser->crear();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?usuarios/([0-9]+)$#', $url, $m)) {
    $ctrlUser->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?usuarios/([0-9]+)$#', $url, $m)) {
    $ctrlUser->eliminar((int) $m[1]);
    exit;
}

// Roles y permisos
if ($metodo === 'GET' && preg_match('#^(?:api/)?roles/([0-9]+)$#', $url, $m)) {
    $ctrlRol->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'roles' || $url === 'api/roles')) {
    $ctrlRol->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'roles' || $url === 'api/roles')) {
    $ctrlRol->crear();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?roles/([0-9]+)$#', $url, $m)) {
    $ctrlRol->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?roles/([0-9]+)$#', $url, $m)) {
    $ctrlRol->eliminar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'permisos' || $url === 'api/permisos')) {
    $ctrlPerm->listar();
    exit;
}

// Centro de claves y seguridad
if ($metodo === 'POST' && ($url === 'seguridad/cambiar-password' || $url === 'api/seguridad/cambiar-password')) {
    $ctrlSeg->cambiarPassword();
    exit;
}
if ($metodo === 'POST' && ($url === 'seguridad/restablecer-password' || $url === 'api/seguridad/restablecer-password')) {
    $ctrlSeg->restablecerPassword();
    exit;
}
if ($metodo === 'POST' && ($url === 'seguridad/limpiar-datos' || $url === 'api/seguridad/limpiar-datos')) {
    $ctrlSeg->limpiarDatos();
    exit;
}

// ==============================================================
// RESEÑAS / CALIFICACIONES / FORO DE PRODUCTO (estilo TripAdvisor)
// ==============================================================
if ($metodo === 'GET' && ($url === 'resenas' || $url === 'api/resenas')) {
    $ctrlResena->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'resenas' || $url === 'api/resenas')) {
    $ctrlResena->crear();
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?resenas/([0-9]+)/responder$#', $url, $m)) {
    $ctrlResena->responderResena((int) $m[1]);
    exit;
}
// ==============================================================
// TESTIMONIOS / CLIENTES SATISFECHOS
// ==============================================================
if ($metodo === 'GET' && ($url === 'testimonios' || $url === 'api/testimonios')) {
    $ctrlTestimonio->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'testimonios' || $url === 'api/testimonios')) {
    $ctrlTestimonio->crear();
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?testimonios/([0-9]+)$#', $url, $m)) {
    $ctrlTestimonio->eliminar((int) $m[1]);
    exit;
}
// ==============================================================
// 1. COMBOS
// ==============================================================
if ($metodo === 'GET' && ($url === 'combos/productos-disponibles' || $url === 'api/combos/productos-disponibles')) {
    $ctrlCombo->productosDisponibles();
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?combos/([0-9]+)/imagen$#', $url, $m)) {
    $ctrlCombo->subirImagen((int) $m[1]);
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?combos/([0-9]+)/vender$#', $url, $m)) {
    $ctrlCombo->vender((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && preg_match('#^(?:api/)?combos/([0-9]+)$#', $url, $m)) {
    $ctrlCombo->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'combos' || $url === 'api/combos')) {
    $ctrlCombo->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'combos' || $url === 'api/combos')) {
    $ctrlCombo->crear();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?combos/([0-9]+)$#', $url, $m)) {
    $ctrlCombo->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?combos/([0-9]+)$#', $url, $m)) {
    $ctrlCombo->eliminar((int) $m[1]);
    exit;
}

// ==============================================================
// 2. PRODUCTOS
// ==============================================================

// Imágenes de producto -> van ANTES de /productos/{id}
if ($metodo === 'GET' && preg_match('#^(?:api/)?productos/([0-9]+)/imagenes$#', $url, $m)) {
    $ctrlProd->listarImagenes((int) $m[1]);
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?productos/([0-9]+)/imagenes$#', $url, $m)) {
    $ctrlProd->subirImagenes((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?productos/imagenes/([0-9]+)$#', $url, $m)) {
    $ctrlProd->eliminarImagenProducto((int) $m[1]);
    exit;
}
// Subida de imagen (legacy, una sola) -> va ANTES de /productos/{id}
if ($metodo === 'POST' && preg_match('#^(?:api/)?productos/([0-9]+)/imagen$#', $url, $m)) {
    $ctrlProd->subirImagen((int) $m[1]);
    exit;
}
// Edicion de una presentacion/SKU y su stock en un almacen
if ($metodo === 'PUT' && preg_match('#^(?:api/)?productos/([0-9]+)/presentacion$#', $url, $m)) {
    $ctrlProd->actualizarPresentacion((int) $m[1]);
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?productos/([0-9]+)/stock-inicial$#', $url, $m)) {
    $ctrlProd->actualizarStockInicial((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && preg_match('#^(?:api/)?productos/([0-9]+)$#', $url, $m)) {
    $ctrlProd->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'productos' || $url === 'api/productos')) {
    $ctrlProd->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'productos' || $url === 'api/productos')) {
    $ctrlProd->crear();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?productos/([0-9]+)$#', $url, $m)) {
    $ctrlProd->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?productos/([0-9]+)$#', $url, $m)) {
    $ctrlProd->eliminar((int) $m[1]);
    exit;
}

// ==============================================================
// 2. CATEGORIAS
// ==============================================================
if ($metodo === 'GET' && preg_match('#^(?:api/)?categorias/([0-9]+)$#', $url, $m)) {
    $ctrlCat->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'categorias' || $url === 'api/categorias')) {
    $ctrlCat->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'categorias' || $url === 'api/categorias')) {
    $ctrlCat->crear();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?categorias/([0-9]+)$#', $url, $m)) {
    $ctrlCat->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?categorias/([0-9]+)$#', $url, $m)) {
    $ctrlCat->eliminar((int) $m[1]);
    exit;
}

// ==============================================================
// 3. SUBCATEGORIAS (vinculadas a categorias)
// ==============================================================
if ($metodo === 'GET' && preg_match('#^(?:api/)?subcategorias/([0-9]+)$#', $url, $m)) {
    $ctrlSub->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'subcategorias' || $url === 'api/subcategorias')) {
    $ctrlSub->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'subcategorias' || $url === 'api/subcategorias')) {
    $ctrlSub->crear();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?subcategorias/([0-9]+)$#', $url, $m)) {
    $ctrlSub->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?subcategorias/([0-9]+)$#', $url, $m)) {
    $ctrlSub->eliminar((int) $m[1]);
    exit;
}

// ==============================================================
// 4. MARCAS
// ==============================================================
if ($metodo === 'GET' && preg_match('#^(?:api/)?marcas/([0-9]+)$#', $url, $m)) {
    $ctrlMarca->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'marcas' || $url === 'api/marcas')) {
    $ctrlMarca->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'marcas' || $url === 'api/marcas')) {
    $ctrlMarca->crear();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?marcas/([0-9]+)$#', $url, $m)) {
    $ctrlMarca->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?marcas/([0-9]+)$#', $url, $m)) {
    $ctrlMarca->eliminar((int) $m[1]);
    exit;
}

// ==============================================================
// 4. ALMACENES
// ==============================================================
if ($metodo === 'GET' && preg_match('#^(?:api/)?almacenes/([0-9]+)$#', $url, $m)) {
    $ctrlAlm->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'almacenes' || $url === 'api/almacenes')) {
    $ctrlAlm->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'almacenes' || $url === 'api/almacenes')) {
    $ctrlAlm->crear();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?almacenes/([0-9]+)$#', $url, $m)) {
    $ctrlAlm->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?almacenes/([0-9]+)$#', $url, $m)) {
    $ctrlAlm->eliminar((int) $m[1]);
    exit;
}

// ==============================================================
// 5. UBICACIONES
// ==============================================================
if ($metodo === 'GET' && ($url === 'ubicaciones/tipos' || $url === 'api/ubicaciones/tipos')) {
    $ctrlUbi->tipos();
    exit;
}
if ($metodo === 'GET' && ($url === 'ubicaciones/sugerir' || $url === 'api/ubicaciones/sugerir')) {
    $ctrlUbi->sugerir();
    exit;
}
if ($metodo === 'GET' && preg_match('#^(?:api/)?ubicaciones/([0-9]+)$#', $url, $m)) {
    $ctrlUbi->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'ubicaciones' || $url === 'api/ubicaciones')) {
    $ctrlUbi->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'ubicaciones' || $url === 'api/ubicaciones')) {
    $ctrlUbi->crear();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?ubicaciones/([0-9]+)$#', $url, $m)) {
    $ctrlUbi->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?ubicaciones/([0-9]+)$#', $url, $m)) {
    $ctrlUbi->eliminar((int) $m[1]);
    exit;
}

// ==============================================================
// 6. CATALOGOS (modelos, colores, tallas, unidades)
// ==============================================================
foreach (['modelos', 'colores', 'tallas', 'unidades'] as $catalogo) {
    if ($metodo === 'GET' && preg_match('#^(?:api/)?' . $catalogo . '/([0-9]+)$#', $url, $m)) {
        $ctrlCatal->mostrar($catalogo, (int) $m[1]);
        exit;
    }
    if ($metodo === 'GET' && ($url === $catalogo || $url === 'api/' . $catalogo)) {
        $ctrlCatal->listar($catalogo);
        exit;
    }
    if ($metodo === 'POST' && ($url === $catalogo || $url === 'api/' . $catalogo)) {
        $ctrlCatal->crear($catalogo);
        exit;
    }
    if ($metodo === 'PUT' && preg_match('#^(?:api/)?' . $catalogo . '/([0-9]+)$#', $url, $m)) {
        $ctrlCatal->actualizar($catalogo, (int) $m[1]);
        exit;
    }
    if ($metodo === 'DELETE' && preg_match('#^(?:api/)?' . $catalogo . '/([0-9]+)$#', $url, $m)) {
        $ctrlCatal->eliminar($catalogo, (int) $m[1]);
        exit;
    }
}

// ==============================================================
// 7. INVENTARIO Y MOVIMIENTOS
// ==============================================================
if ($metodo === 'GET' && ($url === 'inventario/listado' || $url === 'api/inventario/listado')) {
    $ctrlInv->listado();
    exit;
}
if ($metodo === 'GET' && preg_match('#^(?:api/)?inventario/producto/([0-9]+)$#', $url, $m)) {
    $ctrlInv->stockProducto((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'inventario/movimientos' || $url === 'api/inventario/movimientos')) {
    $ctrlInv->movimientos();
    exit;
}
if ($metodo === 'POST' && ($url === 'inventario/movimientos' || $url === 'api/inventario/movimientos')) {
    $ctrlInv->registrar();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?inventario/([0-9]+)$#', $url, $m)) {
    $ctrlInv->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?inventario/([0-9]+)$#', $url, $m)) {
    $ctrlInv->eliminar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'inventario' || $url === 'api/inventario')) {
    $ctrlInv->listar();
    exit;
}

// ==============================================================
// 8. REPORTES
// ==============================================================
if ($metodo === 'GET' && ($url === 'reportes/resumen' || $url === 'api/reportes/resumen')) {
    $ctrlRepo->resumen();
    exit;
}
if ($metodo === 'GET' && ($url === 'reportes/stock-critico' || $url === 'api/reportes/stock-critico')) {
    $ctrlRepo->stockCritico();
    exit;
}
if ($metodo === 'GET' && ($url === 'reportes/stock-por-almacen' || $url === 'api/reportes/stock-por-almacen')) {
    $ctrlRepo->stockPorAlmacen();
    exit;
}
if ($metodo === 'GET' && ($url === 'reportes/stock-por-ubicacion' || $url === 'api/reportes/stock-por-ubicacion')) {
    $ctrlRepo->stockPorUbicacion();
    exit;
}
if ($metodo === 'GET' && ($url === 'reportes/valor-inventario' || $url === 'api/reportes/valor-inventario')) {
    $ctrlRepo->valorInventario();
    exit;
}
if ($metodo === 'GET' && ($url === 'reportes/kardex' || $url === 'api/reportes/kardex')) {
    $ctrlRepo->kardex();
    exit;
}

// ==============================================================
// 9. WHATSAPP WEB (proxy al servicio ws/server)
// ==============================================================
if ($metodo === 'GET' && ($url === 'whatsapp/estado' || $url === 'api/whatsapp/estado')) {
    $ctrlWa->estado();
    exit;
}
if ($metodo === 'POST' && ($url === 'whatsapp/enviar' || $url === 'api/whatsapp/enviar')) {
    $ctrlWa->enviar();
    exit;
}
if ($metodo === 'POST' && ($url === 'whatsapp/reiniciar' || $url === 'api/whatsapp/reiniciar' || $url === 'whatsapp/restart' || $url === 'api/whatsapp/restart')) {
    $ctrlWa->reiniciar();
    exit;
}
if ($metodo === 'POST' && ($url === 'whatsapp/logout' || $url === 'api/whatsapp/logout' || $url === 'whatsapp/cerrar' || $url === 'api/whatsapp/cerrar')) {
    $ctrlWa->cerrarSesion();
    exit;
}

// ==============================================================
// 11. TASAS DE CAMBIO / DIVISAS
// ==============================================================
if ($metodo === 'GET' && ($url === 'tasas-cambio/resumen' || $url === 'api/tasas-cambio/resumen')) {
    $ctrlTasa->resumen();
    exit;
}
if ($metodo === 'POST' && ($url === 'tasas-cambio/sincronizar' || $url === 'api/tasas-cambio/sincronizar')) {
    $ctrlTasa->sincronizar();
    exit;
}
if ($metodo === 'GET' && preg_match('#^(?:api/)?tasas-cambio/([0-9]+)$#', $url, $m)) {
    $ctrlTasa->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'tasas-cambio' || $url === 'api/tasas-cambio')) {
    $ctrlTasa->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'tasas-cambio' || $url === 'api/tasas-cambio')) {
    $ctrlTasa->crear();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?tasas-cambio/([0-9]+)$#', $url, $m)) {
    $ctrlTasa->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?tasas-cambio/([0-9]+)$#', $url, $m)) {
    $ctrlTasa->eliminar((int) $m[1]);
    exit;
}

// ==============================================================
// 12. EMPRESA / CONFIGURACION
// ==============================================================
if ($metodo === 'GET' && ($url === 'empresa' || $url === 'api/empresa')) {
    $ctrlEmp->mostrar();
    exit;
}
if (($metodo === 'PUT' || $metodo === 'POST') && ($url === 'empresa' || $url === 'api/empresa')) {
    $ctrlEmp->guardar();
    exit;
}
if (($metodo === 'PUT' || $metodo === 'POST') && ($url === 'empresa/tasa-cobro' || $url === 'api/empresa/tasa-cobro')) {
    $ctrlEmp->guardarTasaCobro();
    exit;
}
if ($metodo === 'POST' && ($url === 'empresa/logo' || $url === 'api/empresa/logo')) {
    $ctrlEmp->subirLogo();
    exit;
}
if ($metodo === 'DELETE' && ($url === 'empresa/logo' || $url === 'api/empresa/logo')) {
    $ctrlEmp->eliminarLogo();
    exit;
}
if ($metodo === 'GET' && ($url === 'empresa/registros-mercantiles' || $url === 'api/empresa/registros-mercantiles')) {
    $ctrlEmp->listarRegistrosMercantiles();
    exit;
}
if ($metodo === 'POST' && ($url === 'empresa/registros-mercantiles' || $url === 'api/empresa/registros-mercantiles')) {
    $ctrlEmp->guardarRegistroMercantil();
    exit;
}
if (($metodo === 'PUT' || $metodo === 'POST') && preg_match('#^(?:api/)?empresa/registros-mercantiles/([0-9]+)$#', $url, $m)) {
    $ctrlEmp->actualizarRegistroMercantil((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?empresa/registros-mercantiles/([0-9]+)$#', $url, $m)) {
    $ctrlEmp->eliminarRegistroMercantil((int) $m[1]);
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?empresa/registros-mercantiles/([0-9]+)/archivos$#', $url, $m)) {
    $ctrlEmp->subirArchivoRegistro((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'empresa/documentos-rif' || $url === 'api/empresa/documentos-rif')) {
    $ctrlEmp->listarDocumentosRif();
    exit;
}
if ($metodo === 'POST' && ($url === 'empresa/documentos-rif' || $url === 'api/empresa/documentos-rif')) {
    $ctrlEmp->subirDocumentoRif();
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?empresa/documentos/([0-9]+)$#', $url, $m)) {
    $ctrlEmp->eliminarDocumento((int) $m[1]);
    exit;
}

// ==============================================================
// 13. PROVEEDORES
// ==============================================================
if ($metodo === 'GET' && preg_match('#^(?:api/)?proveedores/([0-9]+)$#', $url, $m)) {
    $ctrlProv->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'proveedores' || $url === 'api/proveedores')) {
    $ctrlProv->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'proveedores' || $url === 'api/proveedores')) {
    $ctrlProv->crear();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?proveedores/([0-9]+)$#', $url, $m)) {
    $ctrlProv->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?proveedores/([0-9]+)$#', $url, $m)) {
    $ctrlProv->eliminar((int) $m[1]);
    exit;
}

// ==============================================================
 // 13b. CLIENTES
 // ==============================================================
 if ($metodo === 'GET' && preg_match('#^(?:api/)?clientes/([0-9]+)$#', $url, $m)) {
     $ctrlCli->mostrar((int) $m[1]);
     exit;
 }
 if ($metodo === 'GET' && ($url === 'clientes' || $url === 'api/clientes')) {
     $ctrlCli->listar();
     exit;
 }
 if ($metodo === 'POST' && ($url === 'clientes' || $url === 'api/clientes')) {
     $ctrlCli->crear();
     exit;
 }
 if ($metodo === 'PUT' && preg_match('#^(?:api/)?clientes/([0-9]+)$#', $url, $m)) {
     $ctrlCli->actualizar((int) $m[1]);
     exit;
 }
 if ($metodo === 'DELETE' && preg_match('#^(?:api/)?clientes/([0-9]+)$#', $url, $m)) {
     $ctrlCli->eliminar((int) $m[1]);
     exit;
 }

// ==============================================================
// 14. COMPRAS
// ==============================================================
if ($metodo === 'POST' && preg_match('#^(?:api/)?compras/([0-9]+)/procesar$#', $url, $m)) {
    $ctrlComp->procesar((int) $m[1]);
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?compras/([0-9]+)/revertir$#', $url, $m)) {
    $ctrlComp->revertir((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && preg_match('#^(?:api/)?compras/([0-9]+)$#', $url, $m)) {
    $ctrlComp->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && ($url === 'compras' || $url === 'api/compras')) {
    $ctrlComp->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'compras' || $url === 'api/compras')) {
    $ctrlComp->crear();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?compras/([0-9]+)$#', $url, $m)) {
    $ctrlComp->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?compras/([0-9]+)$#', $url, $m)) {
    $ctrlComp->eliminar((int) $m[1]);
    exit;
}

// ==============================================================
// 14b. PEDIDOS
// ==============================================================
if ($metodo === 'POST' && preg_match('#^(?:api/)?pedidos/([0-9]+)/procesar$#', $url, $m)) {
    $ctrlPed->procesar((int) $m[1]);
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?pedidos/([0-9]+)/revertir$#', $url, $m)) {
    $ctrlPed->revertir((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && preg_match('#^(?:api/)?pedidos/([0-9]+)/cuotas$#', $url, $m)) {
    $ctrlPed->cuotas((int) $m[1]);
    exit;
}
if (($metodo === 'PUT' || $metodo === 'POST') && preg_match('#^(?:api/)?pedidos/([0-9]+)/cuotas$#', $url, $m)) {
    $ctrlPed->guardarCuotas((int) $m[1]);
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?pedidos/([0-9]+)/cuotas/([0-9]+)/pagar$#', $url, $m)) {
    $ctrlPed->pagarCuota((int) $m[1], (int) $m[2]);
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?pedidos/([0-9]+)/pago$#', $url, $m)) {
    $ctrlPed->registrarPago((int) $m[1]);
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?pedidos/([0-9]+)/entregar$#', $url, $m)) {
    $ctrlPed->entregar((int) $m[1]);
    exit;
}
if ($metodo === 'GET' && preg_match('#^(?:api/)?pedidos/([0-9]+)$#', $url, $m)) {
    $ctrlPed->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'POST' && ($url === 'pedidos/cotizar' || $url === 'api/pedidos/cotizar')) {
    $ctrlPed->cotizar();
    exit;
}
if ($metodo === 'POST' && ($url === 'pedidos/checkout' || $url === 'api/pedidos/checkout')) {
    $ctrlPed->checkoutStaff();
    exit;
}
if ($metodo === 'GET' && ($url === 'pedidos' || $url === 'api/pedidos')) {
    $ctrlPed->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'pedidos' || $url === 'api/pedidos')) {
    $ctrlPed->crear();
    exit;
}
if ($metodo === 'PUT' && preg_match('#^(?:api/)?pedidos/([0-9]+)$#', $url, $m)) {
    $ctrlPed->actualizar((int) $m[1]);
    exit;
}
if ($metodo === 'DELETE' && preg_match('#^(?:api/)?pedidos/([0-9]+)$#', $url, $m)) {
    $ctrlPed->eliminar((int) $m[1]);
    exit;
}

// ==============================================================
// 9.x DEUDAS Y COBROS
// ==============================================================
if ($metodo === 'GET' && ($url === 'deudas-cobros' || $url === 'api/deudas-cobros')) {
    $ctrlDeuda->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'deudas-cobros/sincronizar' || $url === 'api/deudas-cobros/sincronizar')) {
    $ctrlDeuda->sincronizar();
    exit;
}
if ($metodo === 'GET' && preg_match('#^(?:api/)?deudas-cobros/pedido/([0-9]+)/cuotas$#', $url, $m)) {
    $ctrlDeuda->cuotas((int) $m[1]);
    exit;
}
if (($metodo === 'PUT' || $metodo === 'POST') && preg_match('#^(?:api/)?deudas-cobros/pedido/([0-9]+)/cuotas$#', $url, $m)) {
    $ctrlDeuda->guardarCuotas((int) $m[1]);
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?deudas-cobros/([0-9]+)/pago$#', $url, $m)) {
    $ctrlDeuda->registrarPago((int) $m[1]);
    exit;
}

// ==============================================================
// 9.y PORTAL CLIENTE (mis pedidos / pagos)
// ==============================================================
if ($metodo === 'GET' && ($url === 'mis-pedidos' || $url === 'api/mis-pedidos')) {
    $ctrlClientePedido->listar();
    exit;
}
if ($metodo === 'GET' && preg_match('#^(?:api/)?mis-pedidos/([0-9]+)$#', $url, $m)) {
    $ctrlClientePedido->mostrar((int) $m[1]);
    exit;
}
if ($metodo === 'POST' && ($url === 'mis-pedidos/cotizar' || $url === 'api/mis-pedidos/cotizar')) {
    $ctrlClientePedido->cotizar();
    exit;
}
if ($metodo === 'POST' && ($url === 'mis-pedidos/aviso-carrito' || $url === 'api/mis-pedidos/aviso-carrito')) {
    $ctrlClientePedido->avisoCarrito();
    exit;
}
if ($metodo === 'POST' && ($url === 'mis-pedidos/aviso-cliente-nuevo' || $url === 'api/mis-pedidos/aviso-cliente-nuevo')) {
    $ctrlClientePedido->avisoClienteNuevo();
    exit;
}
if ($metodo === 'POST' && ($url === 'mis-pedidos/checkout' || $url === 'api/mis-pedidos/checkout')) {
    $ctrlClientePedido->checkout();
    exit;
}
if ($metodo === 'POST' && ($url === 'mis-pedidos/pago' || $url === 'api/mis-pedidos/pago')) {
    $ctrlClientePedido->registrarPago();
    exit;
}

if ($metodo === 'POST' && ($url === 'mis-pedidos/cuota-pago' || $url === 'api/mis-pedidos/cuota-pago')) {
    $ctrlClientePedido->registrarPagoCuota();
    exit;
}

// ==============================================================
// 9.z NOTIFICACIONES DEL PANEL (admin/vendedores)
// ==============================================================
if ($metodo === 'GET' && ($url === 'notificaciones-panel' || $url === 'api/notificaciones-panel')) {
    $ctrlNotifPanel->listar();
    exit;
}
if ($metodo === 'GET' && ($url === 'notificaciones-panel/historial' || $url === 'api/notificaciones-panel/historial')) {
    $ctrlNotifPanel->historial();
    exit;
}
if ($metodo === 'GET' && ($url === 'notificaciones-panel/pendientes-por-pedido' || $url === 'api/notificaciones-panel/pendientes-por-pedido')) {
    $ctrlNotifPanel->pendientesPorPedido();
    exit;
}
if ($metodo === 'GET' && preg_match('#^(?:api/)?notificaciones-panel/pedido/([0-9]+)$#', $url, $m)) {
    $ctrlNotifPanel->porPedido((int) $m[1]);
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?notificaciones-panel/pedido/([0-9]+)/leer$#', $url, $m)) {
    $ctrlNotifPanel->leerPedido((int) $m[1]);
    exit;
}
if ($metodo === 'POST' && ($url === 'notificaciones-panel/leer-todas' || $url === 'api/notificaciones-panel/leer-todas')) {
    $ctrlNotifPanel->leerTodas();
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?notificaciones-panel/([0-9]+)/leer$#', $url, $m)) {
    $ctrlNotifPanel->leer((int) $m[1]);
    exit;
}

// ==============================================================
// 9.z NOTIFICACIONES DEL CLIENTE (tienda)
// ==============================================================
if ($metodo === 'GET' && ($url === 'notificaciones-cliente' || $url === 'api/notificaciones-cliente')) {
    $ctrlNotifCliente->listar();
    exit;
}
if ($metodo === 'POST' && ($url === 'notificaciones-cliente/leer-todas' || $url === 'api/notificaciones-cliente/leer-todas')) {
    $ctrlNotifCliente->leerTodas();
    exit;
}
if ($metodo === 'POST' && preg_match('#^(?:api/)?notificaciones-cliente/([0-9]+)/leer$#', $url, $m)) {
    $ctrlNotifCliente->leer((int) $m[1]);
    exit;
}

// ==============================================================
// 10. RUTA NO ENCONTRADA (404)
// ==============================================================
responder(false, "Ruta no encontrada: [{$metodo}] {$url}", 404);
