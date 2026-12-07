-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 07-12-2026 a las 02:20:44
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `mias_store`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `almacenes`
--

CREATE TABLE `almacenes` (
  `id` int(11) NOT NULL,
  `codigo` varchar(20) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `telefono` varchar(30) DEFAULT NULL,
  `idestatus` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `almacenes`
--

INSERT INTO `almacenes` (`id`, `codigo`, `nombre`, `direccion`, `telefono`, `idestatus`, `created_at`, `updated_at`) VALUES
(1, 'ALM01', 'Almacen Principal', 'Sede principal', '', 1, '2026-10-29 22:22:09', '2026-11-12 00:01:19'),
(34, 'UNK', 'UNIKO', 'UNIKO', '', 1, '2026-12-07 00:07:49', '2026-12-07 00:07:49');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `backup_items_carrito_v1`
--

CREATE TABLE `backup_items_carrito_v1` (
  `id` int(11) NOT NULL DEFAULT 0,
  `carrito_id` int(11) DEFAULT NULL,
  `cliente_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `variante_id` int(11) DEFAULT NULL,
  `cantidad` int(11) NOT NULL DEFAULT 1,
  `added_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `carritos`
--

CREATE TABLE `carritos` (
  `id` int(11) NOT NULL,
  `cliente_id` int(11) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categorias`
--

CREATE TABLE `categorias` (
  `id` int(11) NOT NULL,
  `idestatus` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `categorias`
--

INSERT INTO `categorias` (`id`, `idestatus`, `nombre`, `descripcion`) VALUES
(8, 1, 'Blusas Damas', 'Blusas con mucho estilo para Damas'),
(9, 1, 'Ropa para Damas', 'Ropa para Damas'),
(10, 1, 'Cal-Cab', 'Calzado Caballeros');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `clientes`
--

CREATE TABLE `clientes` (
  `id` int(11) NOT NULL,
  `codigo` varchar(30) DEFAULT NULL,
  `nombre` varchar(100) NOT NULL,
  `rif` varchar(30) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `direccion` mediumtext DEFAULT NULL,
  `contacto` varchar(120) DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `limite_credito` decimal(18,2) NOT NULL DEFAULT 0.00,
  `tiene_giftcard` tinyint(1) NOT NULL DEFAULT 0,
  `descuento_giftcard` decimal(5,2) NOT NULL DEFAULT 0.00,
  `idestatus` tinyint(1) NOT NULL DEFAULT 1,
  `password_hash` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `clientes`
--

INSERT INTO `clientes` (`id`, `codigo`, `nombre`, `rif`, `email`, `telefono`, `direccion`, `contacto`, `observaciones`, `limite_credito`, `tiene_giftcard`, `descuento_giftcard`, `idestatus`, `password_hash`, `created_at`) VALUES
(10, 'CLI-001', 'MABELLE VARGAS', NULL, NULL, '584144979139', NULL, NULL, NULL, 0.00, 1, 5.00, 1, NULL, '2026-12-04 18:02:40');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `colores`
--

CREATE TABLE `colores` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `codigo_hex` char(7) DEFAULT NULL,
  `idestatus` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `colores`
--

INSERT INTO `colores` (`id`, `nombre`, `codigo_hex`, `idestatus`, `created_at`) VALUES
(1, 'Sin color', NULL, 1, '2026-10-29 22:22:07'),
(2, 'Negro', '#000000', 1, '2026-10-29 22:22:07'),
(3, 'Blanco', '#FFFFFF', 1, '2026-10-29 22:22:07'),
(4, 'Azul', '#1E40AF', 1, '2026-10-29 22:22:07'),
(5, 'Verde', '#16A34A', 1, '2026-10-29 22:22:07'),
(6, 'Gris', '#6B7280', 1, '2026-10-29 22:22:07'),
(7, 'Plateado', '#C0C0C0', 1, '2026-10-29 22:22:07'),
(8, 'Dorado', '#D4AF37', 1, '2026-10-29 22:22:07'),
(9, 'Rosado', '#F472B6', 1, '2026-10-29 22:22:07'),
(10, 'Purpura', '#7E22CE', 1, '2026-10-29 22:22:07'),
(11, 'Morado', '#6B21A8', 1, '2026-10-29 22:22:07'),
(12, 'Celeste', '#38BDF8', 1, '2026-10-29 22:22:07'),
(13, 'Amarillo', '#FACC15', 1, '2026-10-29 22:22:07'),
(14, 'Marron', '#78350F', 1, '2026-10-29 22:22:07'),
(15, 'Beige', '#D6C7A1', 1, '2026-10-29 22:22:07'),
(16, 'Rojo', '#DC2626', 1, '2026-10-29 22:22:07'),
(17, 'Naranja', '#F97316', 1, '2026-10-29 22:22:07'),
(18, 'Transparente', NULL, 1, '2026-10-29 22:22:07'),
(19, 'Titanio', '#8A8D8F', 1, '2026-10-29 22:22:07'),
(20, 'Verde Claro', '#86EFAC', 1, '2026-10-29 22:22:07'),
(21, 'Azul Oscuro', '#1E3A8A', 1, '2026-10-29 22:22:07'),
(22, 'Rosa', '#FB7185', 1, '2026-10-29 22:22:07'),
(23, 'Crema', '#F5F0DC', 1, '2026-10-29 22:22:07'),
(24, 'Vinotinto', '#7F1D1D', 1, '2026-10-29 22:22:07'),
(25, 'Turquesa', '#14B8A6', 1, '2026-10-29 22:22:07');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `combos`
--

CREATE TABLE `combos` (
  `id` int(11) NOT NULL,
  `idestatus` int(11) NOT NULL DEFAULT 1,
  `sku` varchar(64) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `precio` decimal(12,2) NOT NULL DEFAULT 0.00,
  `imagen` varchar(150) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `combos`
--

INSERT INTO `combos` (`id`, `idestatus`, `sku`, `nombre`, `precio`, `imagen`, `created_at`, `updated_at`) VALUES
(27, 1, 'COMBO-00001', 'COMBO ESPECIAL DAMAS', 11.00, NULL, '2026-12-04 18:06:20', '2026-12-04 18:06:20'),
(28, 1, 'COMBO-00002', 'prod 2', 5.00, 'combo_28_6c7812ea.jpg', '2026-12-06 14:12:25', '2026-12-06 14:12:25');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `combo_detalle`
--

CREATE TABLE `combo_detalle` (
  `id` int(11) NOT NULL,
  `combo_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad` decimal(12,3) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `combo_detalle`
--

INSERT INTO `combo_detalle` (`id`, `combo_id`, `producto_id`, `cantidad`, `created_at`, `updated_at`) VALUES
(52, 27, 495, 2.000, '2026-12-04 18:06:20', '2026-12-04 18:06:20'),
(53, 28, 495, 2.000, '2026-12-06 14:12:25', '2026-12-06 14:12:25');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `compras`
--

CREATE TABLE `compras` (
  `id` int(11) NOT NULL,
  `numero_compra` varchar(30) NOT NULL,
  `proveedor_id` int(11) NOT NULL,
  `factura_numero` varchar(60) DEFAULT NULL,
  `fecha_compra` date NOT NULL,
  `fecha_recepcion` datetime DEFAULT NULL,
  `almacen_id` int(11) DEFAULT NULL,
  `ubicacion_id` int(11) DEFAULT NULL,
  `subtotal` decimal(18,2) NOT NULL DEFAULT 0.00,
  `descuento` decimal(18,2) NOT NULL DEFAULT 0.00,
  `iva_tasa` decimal(5,2) NOT NULL DEFAULT 0.00,
  `iva_monto` decimal(18,2) NOT NULL DEFAULT 0.00,
  `igtf_tasa` decimal(5,2) NOT NULL DEFAULT 0.00,
  `igtf_monto` decimal(18,2) NOT NULL DEFAULT 0.00,
  `total` decimal(18,2) NOT NULL DEFAULT 0.00,
  `estado` enum('borrador','procesada','anulada') NOT NULL DEFAULT 'borrador',
  `observaciones` text DEFAULT NULL,
  `motivo_anulacion` text DEFAULT NULL,
  `usuario_id` int(10) UNSIGNED DEFAULT NULL,
  `procesado_por` int(10) UNSIGNED DEFAULT NULL,
  `procesado_at` datetime DEFAULT NULL,
  `anulado_por` int(10) UNSIGNED DEFAULT NULL,
  `anulado_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `compras`
--

INSERT INTO `compras` (`id`, `numero_compra`, `proveedor_id`, `factura_numero`, `fecha_compra`, `fecha_recepcion`, `almacen_id`, `ubicacion_id`, `subtotal`, `descuento`, `iva_tasa`, `iva_monto`, `igtf_tasa`, `igtf_monto`, `total`, `estado`, `observaciones`, `motivo_anulacion`, `usuario_id`, `procesado_por`, `procesado_at`, `anulado_por`, `anulado_at`, `created_at`, `updated_at`) VALUES
(35, 'COM-000001', 10004, '123', '2026-12-04', '2026-12-04 14:05:36', NULL, NULL, 240.00, 0.00, 0.00, 0.00, 0.00, 0.00, 240.00, 'procesada', 'CCSDFSDFSDF', NULL, 1, 1, '2026-12-04 14:05:36', NULL, NULL, '2026-12-04 18:05:36', '2026-12-04 18:05:36'),
(36, 'COM-000036', 10004, NULL, '2026-12-07', '2026-12-06 20:44:00', NULL, NULL, 102.00, 0.00, 16.00, 16.32, 0.00, 0.00, 118.32, 'procesada', NULL, NULL, 1, 1, '2026-12-06 20:44:00', NULL, NULL, '2026-12-07 00:43:55', '2026-12-07 00:44:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `compra_detalle`
--

CREATE TABLE `compra_detalle` (
  `id` int(11) NOT NULL,
  `compra_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `almacen_id` int(11) DEFAULT NULL,
  `ubicacion_id` int(11) DEFAULT NULL,
  `cantidad` int(11) NOT NULL,
  `costo_unitario` decimal(18,2) NOT NULL DEFAULT 0.00,
  `precio` decimal(18,2) DEFAULT NULL,
  `descuento` decimal(18,2) NOT NULL DEFAULT 0.00,
  `importe` decimal(18,2) NOT NULL DEFAULT 0.00,
  `lote` varchar(60) DEFAULT NULL,
  `fecha_vencimiento` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `compra_detalle`
--

INSERT INTO `compra_detalle` (`id`, `compra_id`, `producto_id`, `almacen_id`, `ubicacion_id`, `cantidad`, `costo_unitario`, `precio`, `descuento`, `importe`, `lote`, `fecha_vencimiento`, `created_at`, `updated_at`) VALUES
(45, 35, 502, 1, 109, 40, 6.00, 12.00, 0.00, 240.00, NULL, NULL, '2026-12-04 18:05:36', '2026-12-04 18:05:36'),
(46, 36, 502, 1, 109, 5, 6.00, 12.00, 0.00, 30.00, NULL, NULL, '2026-12-07 00:43:55', '2026-12-07 00:43:55'),
(47, 36, 503, 1, 1, 5, 6.00, 12.00, 0.00, 30.00, NULL, NULL, '2026-12-07 00:43:55', '2026-12-07 00:43:55'),
(48, 36, 504, 1, 1, 7, 6.00, 12.00, 0.00, 42.00, NULL, NULL, '2026-12-07 00:43:55', '2026-12-07 00:43:55');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `deudas_cobros`
--

CREATE TABLE `deudas_cobros` (
  `id` int(11) NOT NULL,
  `pedido_id` int(11) NOT NULL,
  `cliente_id` int(11) NOT NULL,
  `tipo_pago` varchar(20) NOT NULL DEFAULT 'credito',
  `cuota_id` int(11) DEFAULT NULL,
  `numero_cuota` int(11) DEFAULT NULL,
  `monto` decimal(12,2) NOT NULL DEFAULT 0.00,
  `monto_pagado` decimal(18,2) NOT NULL DEFAULT 0.00,
  `fecha_vencimiento` date DEFAULT NULL,
  `fecha_pago` date DEFAULT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'pendiente',
  `forma_pago` varchar(50) DEFAULT NULL,
  `banco` varchar(100) DEFAULT NULL,
  `cedula` varchar(30) DEFAULT NULL,
  `titular` varchar(150) DEFAULT NULL,
  `correo` varchar(150) DEFAULT NULL,
  `referencia` varchar(100) DEFAULT NULL,
  `notas` text DEFAULT NULL,
  `comprobante` varchar(255) DEFAULT NULL,
  `moneda` varchar(10) NOT NULL DEFAULT 'USD',
  `tasa_cambio` decimal(18,6) NOT NULL DEFAULT 1.000000,
  `registrado_por` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `deudas_cobros`
--

INSERT INTO `deudas_cobros` (`id`, `pedido_id`, `cliente_id`, `tipo_pago`, `cuota_id`, `numero_cuota`, `monto`, `monto_pagado`, `fecha_vencimiento`, `fecha_pago`, `estado`, `forma_pago`, `banco`, `cedula`, `titular`, `correo`, `referencia`, `notas`, `comprobante`, `moneda`, `tasa_cambio`, `registrado_por`, `created_at`, `updated_at`) VALUES
(28, 144, 10, 'contado', NULL, 1, 34.00, 34.00, '2026-12-04', '2026-12-04', 'pagado', 'efectivo', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1085.000000, 1, '2026-12-04 18:07:38', '2026-12-04 18:07:54'),
(29, 145, 10, 'contado', NULL, 1, 12.00, 12.00, '2026-12-04', '2026-12-04', 'pagado', 'pago_movil', '0172 - Bancaribe', '7144090', 'WILMER VARGAS', 'wilmere.vargas@gmail.com', '12345', 'pagado', NULL, 'USD', 935.480000, 1, '2026-12-04 18:19:21', '2026-12-04 18:25:44'),
(30, 146, 10, 'contado', NULL, 1, 22.80, 22.80, '2026-12-04', '2026-12-04', 'pagado', 'efectivo', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USD', 935.480000, 1, '2026-12-04 18:28:29', '2026-12-04 18:30:04'),
(31, 147, 10, 'credito', NULL, 1, 16.63, 16.63, '2026-12-01', '2026-12-04', 'pagado', 'Efectivo', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1085.000000, 1, '2026-12-04 18:50:11', '2026-12-04 19:11:28'),
(32, 147, 10, 'credito', NULL, 2, 16.62, 16.62, '2026-12-30', '2026-12-04', 'pagado', 'Efectivo', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1085.000000, 1, '2026-12-04 18:50:11', '2026-12-04 19:11:52'),
(33, 148, 10, 'contado', NULL, 1, 11.40, 11.40, '2026-12-04', '2026-12-04', 'pagado', 'efectivo', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USD', 935.480000, 1, '2026-12-04 18:53:39', '2026-12-04 18:55:26'),
(34, 149, 10, 'contado', NULL, 1, 10.45, 10.45, '2026-12-04', '2026-12-04', 'pagado', 'Transferencia', '0137 - Banco Sofitasa', NULL, NULL, 'wilmere.vargas@gmail.com', NULL, NULL, NULL, 'USD', 935.480000, 1, '2026-12-04 19:03:44', '2026-12-04 19:07:16'),
(35, 150, 10, 'credito', NULL, 1, 10.93, 10.93, '2026-12-15', '2026-12-06', 'pagado', 'Efectivo', '0137 - Banco Sofitasa', '34324', 'ffdgdsf', 'wilmere.vargas@gmail.com', '432432', 'bbbb', NULL, 'USD', 935.480000, 1, '2026-12-04 20:16:03', '2026-12-06 04:39:44'),
(36, 150, 10, 'credito', NULL, 2, 10.92, 10.92, '2026-12-30', '2026-12-06', 'pagado', 'Efectivo', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USD', 935.480000, 1, '2026-12-04 20:16:03', '2026-12-06 14:41:08'),
(37, 151, 10, 'contado', NULL, 1, 10.45, 10.45, '2026-12-05', '2026-12-05', 'pagado', 'pago_movil', '0108 - BBVA Provincial', '212121212', 'djhfakdj fkjadshfksdfjk hadj', 'wilmere.vargas@gmail.com', '123', 'kjdhf kjadshfkjshdj fahdjf h', NULL, 'EUR', 1013.250000, 1, '2026-12-05 11:33:38', '2026-12-05 11:34:13'),
(38, 152, 10, 'contado', NULL, 1, 11.40, 11.40, '2026-12-06', '2026-12-06', 'pagado', 'transferencia', '0105 - Banco Mercantil', '4234234', '423423', 'wilmere.vargas@gmail.com', '234234234', 'fdsfdsfsdf', NULL, 'EUR', 1013.250000, 1, '2026-12-06 12:45:13', '2026-12-06 13:49:25'),
(39, 153, 10, 'credito', NULL, 1, 7.28, 7.28, '2026-12-15', '2026-12-06', 'pagado', 'Pago Móvil', '0114 - Bancaribe', '4534543', 'weretewrtewrter', 'wilmere.vargas@gmail.com', 'ttr34534534', 'fgdgdfgdfgdfgdf', NULL, 'USDT', 1093.000000, 1, '2026-12-06 13:08:53', '2026-12-06 13:38:47'),
(40, 153, 10, 'credito', NULL, 2, 7.28, 7.28, '2026-12-30', '2026-12-06', 'pagado', 'Efectivo', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1093.000000, 1, '2026-12-06 13:08:53', '2026-12-06 13:45:02'),
(41, 153, 10, 'credito', NULL, 3, 7.28, 0.00, '2027-01-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1093.000000, NULL, '2026-12-06 13:08:53', '2026-12-06 13:12:56'),
(42, 153, 10, 'credito', NULL, 4, 7.28, 0.00, '2027-01-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1093.000000, NULL, '2026-12-06 13:08:53', '2026-12-06 13:12:56'),
(43, 153, 10, 'credito', NULL, 5, 7.28, 0.00, '2027-02-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1093.000000, NULL, '2026-12-06 13:08:53', '2026-12-06 13:12:56'),
(44, 153, 10, 'credito', NULL, 6, 7.30, 0.00, '2027-02-28', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1093.000000, NULL, '2026-12-06 13:08:53', '2026-12-06 13:08:53'),
(45, 154, 10, 'credito', NULL, 1, 5.23, 5.23, '2026-12-15', '2026-12-07', 'pagado', 'Pago Móvil', '0156 - 100% Banco', NULL, NULL, NULL, NULL, 'Monto Bs: 4.897,11 (Tasa: 936,35)', NULL, 'USD', 936.350000, 1, '2026-12-06 14:35:51', '2026-12-07 01:01:11'),
(46, 154, 10, 'credito', NULL, 2, 5.22, 5.22, '2026-12-30', '2026-12-07', 'pagado', 'Pago Móvil', '0151 - BFC Banco Fondo Común', '34234', '3423432', 'wilmere.vargas@gmail.com', '24234234', 'Monto Bs: 5.293,08 (Tasa personalizada: 1.014,00)', NULL, 'USD', 1014.000000, 1, '2026-12-06 14:35:51', '2026-12-07 01:16:36'),
(59, 155, 10, 'credito', NULL, 1, 11.04, 0.00, '2026-12-06', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1013.250000, NULL, '2026-12-07 00:32:36', '2026-12-07 00:51:42'),
(60, 155, 10, 'credito', NULL, 2, 11.04, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1013.250000, NULL, '2026-12-07 00:32:36', '2026-12-07 00:32:36'),
(61, 155, 10, 'credito', NULL, 3, 11.04, 0.00, '2027-01-14', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1013.250000, NULL, '2026-12-07 00:32:36', '2026-12-07 00:32:36'),
(62, 155, 10, 'credito', NULL, 4, 11.04, 0.00, '2027-01-29', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1013.250000, NULL, '2026-12-07 00:32:36', '2026-12-07 00:32:36'),
(63, 155, 10, 'credito', NULL, 5, 11.04, 0.00, '2027-02-13', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1013.250000, NULL, '2026-12-07 00:32:36', '2026-12-07 00:32:36'),
(64, 155, 10, 'credito', NULL, 6, 11.04, 0.00, '2027-02-28', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1013.250000, NULL, '2026-12-07 00:32:36', '2026-12-07 00:32:36'),
(65, 155, 10, 'credito', NULL, 7, 11.01, 0.00, '2027-03-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1013.250000, NULL, '2026-12-07 00:32:36', '2026-12-07 00:32:36'),
(66, 156, 10, 'contado', NULL, 1, 47.10, 47.10, '2026-12-07', '2026-12-07', 'pagado', 'transferencia', '0151 - Banco Fondo Comun (BFC)', '232323', 'wwwwww', 'wilmere.vargas@gmail.com', '123123123', 'e213213123 | Monto Bs: 47.759,40 (Tasa: 1.014,00)', NULL, 'EUR', 1014.000000, 1, '2026-12-07 01:05:30', '2026-12-07 01:06:08'),
(67, 157, 10, 'contado', NULL, 1, 10.45, 10.45, '2026-12-07', '2026-12-07', 'pagado', 'transferencia', '0171 - Banco Activo', '312312312', '21312312', 'wilmere.vargas@gmail.com', '213123', '333333 | Monto Bs: 10.596,30 (Tasa personalizada: 1.014,00)', NULL, 'USDT', 1014.000000, 1, '2026-12-07 01:07:38', '2026-12-07 01:15:20');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `dolar`
--

CREATE TABLE `dolar` (
  `id` int(11) NOT NULL,
  `fecha` date DEFAULT NULL,
  `monto` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `dolar`
--

INSERT INTO `dolar` (`id`, `fecha`, `monto`) VALUES
(1, '2025-11-26', 243.57),
(2, '2023-03-19', 607.39),
(3, '2026-07-02', 639.00);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `empresa`
--

CREATE TABLE `empresa` (
  `id` int(11) NOT NULL DEFAULT 1,
  `razon_social` varchar(200) NOT NULL DEFAULT '',
  `nombre_comercial` varchar(200) NOT NULL DEFAULT '',
  `rif` varchar(30) NOT NULL DEFAULT '',
  `representante` varchar(150) NOT NULL DEFAULT '',
  `direccion` text DEFAULT NULL,
  `telefono` varchar(30) NOT NULL DEFAULT '',
  `telefonos` text DEFAULT NULL,
  `email` varchar(190) NOT NULL DEFAULT '',
  `eslogan` varchar(200) NOT NULL DEFAULT '',
  `logo` varchar(255) NOT NULL DEFAULT '',
  `moneda_base` varchar(3) NOT NULL DEFAULT 'USD',
  `iva_rate` decimal(5,2) NOT NULL DEFAULT 16.00,
  `igtf_rate` decimal(5,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `empresa`
--

INSERT INTO `empresa` (`id`, `razon_social`, `nombre_comercial`, `rif`, `representante`, `direccion`, `telefono`, `telefonos`, `email`, `eslogan`, `logo`, `moneda_base`, `iva_rate`, `igtf_rate`, `created_at`, `updated_at`) VALUES
(1, 'Mia\'s Store', 'Mia\'s Store', 'V-07144090-3', 'MICHELLE VARGAS', 'CR ALIANZA GARDENS', '584144979139', '[\"584144979139\",\"584244032682\"]', 'wilmere.vargas@gmail.com', 'TU TIENDA', 'empresa_logo_dcd475aafff5.jpg', 'USD', 16.00, 0.00, '2026-11-27 12:45:19', '2026-11-27 14:45:07');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `empresa_documentos`
--

CREATE TABLE `empresa_documentos` (
  `id` int(11) NOT NULL,
  `tipo` enum('registro_mercantil','rif') NOT NULL DEFAULT 'registro_mercantil',
  `registro_id` int(11) DEFAULT NULL,
  `nombre_original` varchar(255) NOT NULL DEFAULT '',
  `archivo` varchar(255) NOT NULL DEFAULT '',
  `mime` varchar(120) NOT NULL DEFAULT '',
  `tamano` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `empresa_documentos`
--

INSERT INTO `empresa_documentos` (`id`, `tipo`, `registro_id`, `nombre_original`, `archivo`, `mime`, `tamano`, `created_at`) VALUES
(2, 'registro_mercantil', 1, 'UBICACION CAMARAS OCTUBRE 2026.pdf', 'empresa_doc_db8df21b93d8807a.pdf', 'application/pdf', 664873, '2026-11-30 14:46:15'),
(3, 'registro_mercantil', 1, 'GESTION DIARIA REAL agosto 2026.pdf', 'empresa_doc_2772144ac42bf953.pdf', 'application/pdf', 297948, '2026-11-30 14:48:20'),
(4, 'rif', NULL, 'GESTION DIARIA REAL 01 al 04 sep.pdf', 'empresa_doc_47632ac735d7f015.pdf', 'application/pdf', 190077, '2026-11-30 14:48:47'),
(5, 'rif', NULL, 'd450d88bea21cb9f4d45c86e7910e338.jpg', 'empresa_doc_0ba08955b021f9b1.jpg', 'image/jpeg', 23094, '2026-12-04 14:29:08');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `empresa_registros_mercantiles`
--

CREATE TABLE `empresa_registros_mercantiles` (
  `id` int(11) NOT NULL,
  `registro_mercantil` varchar(255) NOT NULL DEFAULT '',
  `fecha_auto` date DEFAULT NULL,
  `numero` varchar(100) NOT NULL DEFAULT '',
  `tomo` varchar(100) NOT NULL DEFAULT '',
  `protocolo` varchar(100) NOT NULL DEFAULT '',
  `concepto` varchar(255) NOT NULL DEFAULT '',
  `observaciones` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `empresa_registros_mercantiles`
--

INSERT INTO `empresa_registros_mercantiles` (`id`, `registro_mercantil`, `fecha_auto`, `numero`, `tomo`, `protocolo`, `concepto`, `observaciones`, `created_at`, `updated_at`) VALUES
(1, 'REGISTRO MERCACNTIL PRIMERO C.J. EDO CARABOBO', '2026-01-30', '25', '4', '1ERO', 'CREACION', 'CREACION DE EMRESA', '2026-11-30 14:45:14', '2026-11-30 14:45:14'),
(2, 'REG MERCANTIL PRIMERO EDO CARABOBO', '2026-08-25', '12', '32', '3ERO', 'MODIFICACION JUNTA DIRECTIVA', 'SE MODIFICO JUNTA DIRECTIVA Y SE AUMENTO CAPITAL', '2026-11-30 14:47:23', '2026-11-30 14:47:23');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `estatus`
--

CREATE TABLE `estatus` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `estatus`
--

INSERT INTO `estatus` (`id`, `nombre`) VALUES
(1, 'Activo'),
(2, 'Inactivo');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `inventario`
--

CREATE TABLE `inventario` (
  `id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `ubicacion_id` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL DEFAULT 0,
  `lote` varchar(50) DEFAULT NULL,
  `fecha_vencimiento` date DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `inventario`
--

INSERT INTO `inventario` (`id`, `producto_id`, `ubicacion_id`, `cantidad`, `lote`, `fecha_vencimiento`, `updated_at`) VALUES
(609, 502, 1, 0, NULL, NULL, '2026-12-04 18:01:37'),
(610, 502, 109, 23, NULL, NULL, '2026-12-07 01:07:38'),
(611, 503, 1, 14, NULL, NULL, '2026-12-07 00:44:00'),
(612, 504, 1, 17, NULL, NULL, '2026-12-07 00:44:00'),
(613, 555, 1, 54, NULL, NULL, '2026-12-07 00:32:37'),
(614, 556, 1, 18, NULL, NULL, '2026-12-07 00:32:37'),
(615, 557, 112, 21, NULL, NULL, '2026-12-07 01:05:30');

--
-- Disparadores `inventario`
--
DELIMITER $$
CREATE TRIGGER `trg_inventario_ad` AFTER DELETE ON `inventario` FOR EACH ROW BEGIN
  UPDATE productos
  SET stock = (SELECT COALESCE(SUM(cantidad), 0) FROM inventario WHERE producto_id = OLD.producto_id)
  WHERE id = OLD.producto_id;
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `trg_inventario_ai` AFTER INSERT ON `inventario` FOR EACH ROW BEGIN
  UPDATE productos
  SET stock = (SELECT COALESCE(SUM(cantidad), 0) FROM inventario WHERE producto_id = NEW.producto_id)
  WHERE id = NEW.producto_id;
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `trg_inventario_au` AFTER UPDATE ON `inventario` FOR EACH ROW BEGIN
  UPDATE productos
  SET stock = (SELECT COALESCE(SUM(cantidad), 0) FROM inventario WHERE producto_id = OLD.producto_id)
  WHERE id = OLD.producto_id;

  IF NEW.producto_id <> OLD.producto_id THEN
    UPDATE productos
    SET stock = (SELECT COALESCE(SUM(cantidad), 0) FROM inventario WHERE producto_id = NEW.producto_id)
    WHERE id = NEW.producto_id;
  END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `items_carrito`
--

CREATE TABLE `items_carrito` (
  `id` int(11) NOT NULL,
  `carrito_id` int(11) DEFAULT NULL,
  `cliente_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL DEFAULT 1,
  `added_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `items_pedido`
--

CREATE TABLE `items_pedido` (
  `id` int(11) NOT NULL,
  `pedido_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL,
  `precio_unitario` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `marcas`
--

CREATE TABLE `marcas` (
  `id` int(11) NOT NULL,
  `idestatus` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `marcas`
--

INSERT INTO `marcas` (`id`, `idestatus`, `nombre`) VALUES
(1, 1, 'Variadas Mia\'s Store'),
(66, 1, 'Nike'),
(68, 1, 'Coach'),
(69, 1, 'Lacoste'),
(70, 1, 'Adidas');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `modelos`
--

CREATE TABLE `modelos` (
  `id` int(11) NOT NULL,
  `idmarca` int(11) DEFAULT NULL,
  `nombre` varchar(100) NOT NULL,
  `idestatus` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `modelos`
--

INSERT INTO `modelos` (`id`, `idmarca`, `nombre`, `idestatus`, `created_at`) VALUES
(2, 69, 'Blusas con Mangas', 1, '2026-11-12 01:12:01');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `movimientos_inventario`
--

CREATE TABLE `movimientos_inventario` (
  `id` bigint(20) NOT NULL,
  `tipo` enum('entrada','salida','ajuste','transferencia','devolucion','venta','compra','migracion') NOT NULL,
  `producto_id` int(11) NOT NULL,
  `almacen_origen_id` int(11) DEFAULT NULL,
  `almacen_destino_id` int(11) DEFAULT NULL,
  `ubicacion_origen_id` int(11) DEFAULT NULL,
  `ubicacion_destino_id` int(11) DEFAULT NULL,
  `cantidad` int(11) NOT NULL,
  `costo_unitario` decimal(12,2) DEFAULT NULL,
  `referencia` varchar(100) DEFAULT NULL,
  `motivo` varchar(255) DEFAULT NULL,
  `concepto` varchar(50) DEFAULT NULL,
  `usuario_id` int(10) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `origen_tipo` varchar(30) DEFAULT NULL,
  `origen_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `movimientos_inventario`
--

INSERT INTO `movimientos_inventario` (`id`, `tipo`, `producto_id`, `almacen_origen_id`, `almacen_destino_id`, `ubicacion_origen_id`, `ubicacion_destino_id`, `cantidad`, `costo_unitario`, `referencia`, `motivo`, `concepto`, `usuario_id`, `created_at`, `origen_tipo`, `origen_id`) VALUES
(749, 'entrada', 502, NULL, 1, NULL, 1, 10, 6.00, 'Stock inicial', 'Registro de producto', NULL, NULL, '2026-12-04 17:56:50', NULL, NULL),
(750, 'compra', 502, NULL, 1, NULL, 109, 40, 6.00, 'COM-000001 / FAC 123', 'Procesamiento de compra', 'compra', 1, '2026-12-04 18:05:36', 'compra', 35),
(751, 'venta', 502, 1, NULL, 109, NULL, 1, 6.00, 'PED-000001 / FAC 123', 'Procesamiento de pedido', 'pedido', 1, '2026-12-04 18:07:38', 'pedido', 144),
(752, 'venta', 502, 1, NULL, 109, NULL, 4, 12.00, 'PED-000001 / FAC 123', 'Procesamiento de pedido (combo COMBO ESPECIAL DAMAS)', 'pedido_combo', 1, '2026-12-04 18:07:38', 'pedido_combo', 144),
(753, 'venta', 502, 1, NULL, 109, NULL, 1, 6.00, 'PED-000145', 'Procesamiento de pedido', 'pedido', 1, '2026-12-04 18:19:20', 'pedido', 145),
(754, 'venta', 502, 1, NULL, 109, NULL, 2, 6.00, 'PED-000146', 'Procesamiento de pedido', 'pedido', 1, '2026-12-04 18:28:29', 'pedido', 146),
(755, 'venta', 502, 1, NULL, 109, NULL, 2, 12.00, 'PED-000147', 'Procesamiento de pedido (combo COMBO ESPECIAL DAMAS)', 'pedido_combo', 1, '2026-12-04 18:51:22', 'pedido_combo', 147),
(756, 'venta', 502, 1, NULL, 109, NULL, 2, 6.00, 'PED-000147', 'Procesamiento de pedido', 'pedido', 1, '2026-12-04 18:51:22', 'pedido', 147),
(757, 'venta', 502, 1, NULL, 109, NULL, 1, 6.00, 'PED-000148', 'Procesamiento de pedido', 'pedido', 1, '2026-12-04 18:53:39', 'pedido', 148),
(758, 'venta', 502, 1, NULL, 109, NULL, 2, 12.00, 'PED-000149', 'Procesamiento de pedido (combo COMBO ESPECIAL DAMAS)', 'pedido_combo', 1, '2026-12-04 19:03:44', 'pedido_combo', 149),
(759, 'venta', 502, 1, NULL, 109, NULL, 1, 6.00, 'PED-000150', 'Procesamiento de pedido', 'pedido', 1, '2026-12-04 20:16:11', 'pedido', 150),
(760, 'venta', 502, 1, NULL, 109, NULL, 2, 12.00, 'PED-000150', 'Procesamiento de pedido (combo COMBO ESPECIAL DAMAS)', 'pedido_combo', 1, '2026-12-04 20:16:11', 'pedido_combo', 150),
(761, 'entrada', 503, NULL, 1, NULL, 1, 10, 6.00, 'Stock inicial', 'Registro de producto', NULL, NULL, '2026-12-04 20:46:56', NULL, NULL),
(762, 'entrada', 504, NULL, 1, NULL, 1, 10, 6.00, 'Stock inicial', 'Registro de producto', NULL, NULL, '2026-12-04 20:47:48', NULL, NULL),
(763, 'venta', 502, 1, NULL, 109, NULL, 2, 12.00, 'PED-000151', 'Procesamiento de pedido (combo COMBO ESPECIAL DAMAS)', 'pedido_combo', 1, '2026-12-05 11:33:37', 'pedido_combo', 151),
(764, 'venta', 502, 1, NULL, 109, NULL, 1, 6.00, 'PED-000152', 'Procesamiento de pedido', 'pedido', 1, '2026-12-06 12:45:12', 'pedido', 152),
(765, 'venta', 502, 1, NULL, 109, NULL, 1, 6.00, 'PED-000153', 'Procesamiento de pedido', 'pedido', 1, '2026-12-06 13:10:24', 'pedido', 153),
(766, 'venta', 503, 1, NULL, 1, NULL, 1, 6.00, 'PED-000153', 'Procesamiento de pedido', 'pedido', 1, '2026-12-06 13:10:24', 'pedido', 153),
(767, 'venta', 502, 1, NULL, 109, NULL, 4, 12.00, 'PED-000153', 'Procesamiento de pedido (combo COMBO ESPECIAL DAMAS)', 'pedido_combo', 1, '2026-12-06 13:10:24', 'pedido_combo', 153),
(768, 'venta', 502, 1, NULL, 109, NULL, 2, 12.00, 'PED-000154', 'Procesamiento de pedido (combo COMBO ESPECIAL DAMAS)', 'pedido_combo', 1, '2026-12-06 14:35:55', 'pedido_combo', 154),
(769, 'entrada', 555, NULL, 1, NULL, 1, 55, NULL, 'Ajuste manual', 'kjhkjhkjhkjhkjhkjh', 'compra', NULL, '2026-12-07 00:05:04', NULL, NULL),
(770, 'entrada', 556, NULL, 1, NULL, 1, 20, 10.99, 'Stock inicial', 'Registro de producto', NULL, NULL, '2026-12-07 00:05:32', NULL, NULL),
(771, 'entrada', 556, NULL, 1, NULL, 1, 1, NULL, 'Ajuste manual', 'compra', 'compra', NULL, '2026-12-07 00:06:26', NULL, NULL),
(772, 'entrada', 557, NULL, 34, NULL, 112, 22, NULL, 'Ajuste manual', 'compra', 'compra', NULL, '2026-12-07 00:11:56', NULL, NULL),
(773, 'venta', 555, 1, NULL, 1, NULL, 1, 10.99, 'PED-000155 / FAC 123456', 'Procesamiento de pedido', 'pedido', 1, '2026-12-07 00:32:37', 'pedido', 155),
(774, 'venta', 556, 1, NULL, 1, NULL, 3, 10.99, 'PED-000155 / FAC 123456', 'Procesamiento de pedido', 'pedido', 1, '2026-12-07 00:32:37', 'pedido', 155),
(775, 'venta', 502, 1, NULL, 109, NULL, 2, 12.00, 'PED-000155 / FAC 123456', 'Procesamiento de pedido (combo COMBO ESPECIAL DAMAS)', 'pedido_combo', 1, '2026-12-07 00:32:37', 'pedido_combo', 155),
(776, 'compra', 502, NULL, 1, NULL, 109, 5, 6.00, 'COM-000036', 'Procesamiento de compra', 'compra', 1, '2026-12-07 00:44:00', 'compra', 36),
(777, 'compra', 503, NULL, 1, NULL, 1, 5, 6.00, 'COM-000036', 'Procesamiento de compra', 'compra', 1, '2026-12-07 00:44:00', 'compra', 36),
(778, 'compra', 504, NULL, 1, NULL, 1, 7, 6.00, 'COM-000036', 'Procesamiento de compra', 'compra', 1, '2026-12-07 00:44:00', 'compra', 36),
(779, 'venta', 557, 34, NULL, 112, NULL, 1, 30.99, 'PED-000156', 'Procesamiento de pedido', 'pedido', 1, '2026-12-07 01:05:30', 'pedido', 156),
(780, 'venta', 502, 1, NULL, 109, NULL, 2, 12.00, 'PED-000157', 'Procesamiento de pedido (combo COMBO ESPECIAL DAMAS)', 'pedido_combo', 1, '2026-12-07 01:07:38', 'pedido_combo', 157);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pedidos`
--

CREATE TABLE `pedidos` (
  `id` int(11) NOT NULL,
  `numero_pedido` varchar(30) DEFAULT NULL,
  `cliente_id` int(11) NOT NULL,
  `factura_numero` varchar(60) DEFAULT NULL,
  `fecha_factura` date DEFAULT NULL,
  `fecha_pedido` timestamp NULL DEFAULT current_timestamp(),
  `almacen_id` int(11) DEFAULT NULL,
  `ubicacion_id` int(11) DEFAULT NULL,
  `subtotal` decimal(18,2) NOT NULL DEFAULT 0.00,
  `descuento` decimal(18,2) NOT NULL DEFAULT 0.00,
  `descuento_giftcard` decimal(5,2) NOT NULL DEFAULT 0.00,
  `iva_tasa` decimal(8,2) NOT NULL DEFAULT 0.00,
  `iva_monto` decimal(18,2) NOT NULL DEFAULT 0.00,
  `igtf_tasa` decimal(8,2) NOT NULL DEFAULT 0.00,
  `igtf_monto` decimal(18,2) NOT NULL DEFAULT 0.00,
  `total` decimal(12,2) NOT NULL,
  `observaciones` text DEFAULT NULL,
  `usuario_id` int(11) DEFAULT NULL,
  `procesado_por` int(11) DEFAULT NULL,
  `procesado_at` datetime DEFAULT NULL,
  `entregado_at` datetime DEFAULT NULL,
  `entregado_por` int(11) DEFAULT NULL,
  `fecha_despacho` datetime DEFAULT NULL,
  `es_delivery` tinyint(1) NOT NULL DEFAULT 0,
  `tipo_entrega` varchar(30) NOT NULL DEFAULT 'Local',
  `motivo_anulacion` text DEFAULT NULL,
  `anulado_por` int(11) DEFAULT NULL,
  `anulado_at` datetime DEFAULT NULL,
  `estado` enum('borrador','procesada','anulada') NOT NULL DEFAULT 'borrador',
  `moneda` varchar(10) NOT NULL DEFAULT 'USD',
  `tasa_cambio` decimal(18,6) NOT NULL DEFAULT 1.000000,
  `modo_tasa` varchar(20) NOT NULL DEFAULT 'ajuste',
  `tipo_pago` enum('contado','credito') NOT NULL DEFAULT 'contado',
  `num_cuotas` int(11) DEFAULT NULL,
  `periodo_dias` int(11) DEFAULT NULL,
  `direccion_envio` mediumtext DEFAULT NULL,
  `tasa_dolar_usada` decimal(10,4) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `pedidos`
--

INSERT INTO `pedidos` (`id`, `numero_pedido`, `cliente_id`, `factura_numero`, `fecha_factura`, `fecha_pedido`, `almacen_id`, `ubicacion_id`, `subtotal`, `descuento`, `descuento_giftcard`, `iva_tasa`, `iva_monto`, `igtf_tasa`, `igtf_monto`, `total`, `observaciones`, `usuario_id`, `procesado_por`, `procesado_at`, `entregado_at`, `entregado_por`, `fecha_despacho`, `es_delivery`, `tipo_entrega`, `motivo_anulacion`, `anulado_por`, `anulado_at`, `estado`, `moneda`, `tasa_cambio`, `modo_tasa`, `tipo_pago`, `num_cuotas`, `periodo_dias`, `direccion_envio`, `tasa_dolar_usada`) VALUES
(144, 'PED-000001', 10, '123', '2026-12-04', '2026-12-04 04:00:00', NULL, NULL, 34.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 34.00, NULL, 1, 1, '2026-12-04 14:07:38', '2026-12-04 14:08:04', 1, '2026-12-04 14:07:38', 1, 'Otro', NULL, NULL, NULL, 'procesada', 'USDT', 1085.000000, 'usdt', 'contado', NULL, NULL, NULL, NULL),
(145, 'PED-000145', 10, NULL, '2026-12-04', '2026-12-04 04:00:00', NULL, NULL, 12.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 12.00, NULL, 1, 1, '2026-12-04 14:19:20', '2026-12-04 14:33:09', 1, '2026-12-04 14:19:20', 1, 'Punto de Encuentro', NULL, NULL, NULL, 'procesada', 'USD', 935.480000, 'usd_bcv', 'contado', NULL, NULL, NULL, NULL),
(146, 'PED-000146', 10, NULL, '2026-12-04', '2026-12-04 04:00:00', NULL, NULL, 24.00, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 22.80, NULL, 1, 1, '2026-12-04 14:28:29', '2026-12-04 14:30:14', 1, '2026-12-04 14:28:29', 1, 'Encomienda', NULL, NULL, NULL, 'procesada', 'USD', 935.480000, 'usd_bcv', 'contado', NULL, NULL, NULL, NULL),
(147, 'PED-000147', 10, NULL, '2026-12-04', '2026-12-04 04:00:00', NULL, NULL, 35.00, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 33.25, 'esta es una prueba de creditos', 1, 1, '2026-12-04 14:51:22', '2026-12-04 14:54:38', 1, '2026-12-04 14:51:22', 1, 'Delivery Gratis', NULL, NULL, NULL, 'procesada', 'USDT', 1085.000000, 'usdt', 'credito', 2, 15, NULL, NULL),
(148, 'PED-000148', 10, NULL, '2026-12-04', '2026-12-04 04:00:00', NULL, NULL, 12.00, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 11.40, NULL, 1, 1, '2026-12-04 14:53:39', '2026-12-04 14:55:32', 1, '2026-12-04 14:53:39', 0, 'Local', NULL, NULL, NULL, 'procesada', 'USD', 935.480000, 'usd_bcv', 'contado', NULL, NULL, NULL, NULL),
(149, 'PED-000149', 10, NULL, '2026-12-04', '2026-12-04 04:00:00', NULL, NULL, 11.00, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 10.45, NULL, 1, 1, '2026-12-04 15:03:44', '2026-12-04 15:07:58', 1, '2026-12-04 15:03:44', 0, 'Local', NULL, NULL, NULL, 'procesada', 'USD', 935.480000, 'usd_bcv', 'contado', NULL, NULL, NULL, NULL),
(150, 'PED-000150', 10, NULL, '2026-12-04', '2026-12-04 04:00:00', NULL, NULL, 23.00, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 21.85, NULL, 1, 1, '2026-12-04 16:16:11', '2026-12-05 04:09:48', 1, '2026-12-04 16:16:11', 1, 'Encomienda', NULL, NULL, NULL, 'procesada', 'USD', 935.480000, 'usd_bcv', 'credito', 2, 15, NULL, NULL),
(151, 'PED-000151', 10, NULL, '2026-12-05', '2026-12-05 04:00:00', NULL, NULL, 11.00, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 10.45, NULL, 1, 1, '2026-12-05 07:33:37', '2026-12-06 08:35:30', 1, '2026-12-05 07:33:37', 1, 'Delivery Gratis', NULL, NULL, NULL, 'procesada', 'EUR', 1013.250000, 'eur_bcv', 'contado', NULL, NULL, NULL, NULL),
(152, 'PED-000152', 10, NULL, '2026-12-06', '2026-12-06 04:00:00', NULL, NULL, 12.00, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 11.40, NULL, 1, 1, '2026-12-06 08:45:13', '2026-12-06 10:13:11', 1, '2026-12-06 08:45:13', 1, 'Delivery Gratis', NULL, NULL, NULL, 'procesada', 'EUR', 1013.250000, 'eur_bcv', 'contado', NULL, NULL, NULL, NULL),
(153, 'PED-000153', 10, NULL, '2026-12-06', '2026-12-06 04:00:00', NULL, NULL, 46.00, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 43.70, NULL, 1, 1, '2026-12-06 09:10:24', '2026-12-06 09:10:32', 1, '2026-12-06 09:10:24', 0, 'Local', NULL, NULL, NULL, 'procesada', 'USDT', 1093.000000, 'usdt', 'credito', 6, 15, NULL, NULL),
(154, 'PED-000154', 10, NULL, '2026-12-06', '2026-12-06 04:00:00', NULL, NULL, 11.00, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 10.45, NULL, 1, 1, '2026-12-06 10:35:55', '2026-12-06 10:35:58', 1, '2026-12-06 10:35:55', 0, 'Local', NULL, NULL, NULL, 'procesada', 'USD', 936.350000, 'usd_bcv', 'credito', 2, 15, NULL, NULL),
(155, 'PED-000155', 10, '123456', '2026-12-07', '2026-12-07 04:00:00', NULL, NULL, 81.32, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 77.25, 'sdasdasdasdas', 1, 1, '2026-12-06 20:32:37', '2026-12-06 20:32:47', 1, '2026-12-06 20:32:37', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1013.250000, 'eur_bcv', 'credito', 7, 15, NULL, NULL),
(156, 'PED-000156', 10, NULL, '2026-12-07', '2026-12-07 04:00:00', NULL, NULL, 49.58, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 47.10, NULL, 1, 1, '2026-12-06 21:05:30', '2026-12-06 21:06:24', 1, '2026-12-06 21:05:30', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1013.250000, 'eur_bcv', 'contado', NULL, NULL, NULL, NULL),
(157, 'PED-000157', 10, NULL, '2026-12-07', '2026-12-07 04:00:00', NULL, NULL, 11.00, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 10.45, NULL, 1, 1, '2026-12-06 21:07:38', NULL, NULL, '2026-12-06 21:07:38', 0, 'Local', NULL, NULL, NULL, 'procesada', 'USDT', 1093.000000, 'usdt', 'contado', NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pedidos_pagos_legado`
--

CREATE TABLE `pedidos_pagos_legado` (
  `id` int(11) NOT NULL,
  `pedido_id` int(11) NOT NULL,
  `forma_pago` varchar(50) DEFAULT NULL,
  `pago_estado` varchar(20) DEFAULT NULL,
  `pago_detalle` text DEFAULT NULL,
  `metodo_pago` varchar(50) DEFAULT NULL,
  `numero_referencia` varchar(100) DEFAULT NULL,
  `respaldado_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pedido_cuotas_legado`
--

CREATE TABLE `pedido_cuotas_legado` (
  `id` int(11) NOT NULL,
  `pedido_id` int(11) NOT NULL,
  `numero_cuota` int(11) NOT NULL,
  `fecha_vencimiento` date NOT NULL,
  `monto` decimal(18,2) NOT NULL DEFAULT 0.00,
  `estado` enum('pendiente','pagado') NOT NULL DEFAULT 'pendiente',
  `forma_pago` varchar(50) DEFAULT NULL,
  `referencia` varchar(120) DEFAULT NULL,
  `fecha_pago` date DEFAULT NULL,
  `notas` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pedido_detalle`
--

CREATE TABLE `pedido_detalle` (
  `id` int(11) NOT NULL,
  `pedido_id` int(11) NOT NULL,
  `producto_id` int(11) DEFAULT NULL,
  `tipo_linea` varchar(12) NOT NULL DEFAULT 'producto',
  `combo_id` int(11) DEFAULT NULL,
  `almacen_id` int(11) DEFAULT NULL,
  `ubicacion_id` int(11) DEFAULT NULL,
  `cantidad` int(11) NOT NULL,
  `costo_unitario` decimal(18,2) NOT NULL DEFAULT 0.00,
  `precio` decimal(18,2) DEFAULT NULL,
  `descuento` decimal(18,2) NOT NULL DEFAULT 0.00,
  `importe` decimal(18,2) NOT NULL DEFAULT 0.00,
  `lote` varchar(60) DEFAULT NULL,
  `fecha_vencimiento` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `pedido_detalle`
--

INSERT INTO `pedido_detalle` (`id`, `pedido_id`, `producto_id`, `tipo_linea`, `combo_id`, `almacen_id`, `ubicacion_id`, `cantidad`, `costo_unitario`, `precio`, `descuento`, `importe`, `lote`, `fecha_vencimiento`, `created_at`, `updated_at`) VALUES
(54, 144, 502, 'producto', NULL, 1, 109, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-04 18:07:18', '2026-12-04 18:07:18'),
(55, 144, NULL, 'combo', 27, NULL, NULL, 2, 0.00, 11.00, 0.00, 22.00, NULL, NULL, '2026-12-04 18:07:18', '2026-12-04 18:07:18'),
(56, 145, 502, 'producto', NULL, 1, 109, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-04 18:18:01', '2026-12-04 18:18:01'),
(57, 146, 502, 'producto', NULL, 1, 109, 2, 6.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-04 18:28:24', '2026-12-04 18:28:24'),
(58, 147, NULL, 'combo', 27, NULL, NULL, 1, 0.00, 11.00, 0.00, 11.00, NULL, NULL, '2026-12-04 18:50:11', '2026-12-04 18:50:11'),
(59, 147, 502, 'producto', NULL, 1, 109, 2, 6.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-04 18:50:11', '2026-12-04 18:50:11'),
(60, 148, 502, 'producto', NULL, 1, 109, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-04 18:53:34', '2026-12-04 18:53:34'),
(61, 149, NULL, 'combo', 27, NULL, NULL, 1, 0.00, 11.00, 0.00, 11.00, NULL, NULL, '2026-12-04 19:03:38', '2026-12-04 19:03:38'),
(62, 150, 502, 'producto', NULL, 1, 109, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-04 20:16:03', '2026-12-04 20:16:03'),
(63, 150, NULL, 'combo', 27, NULL, NULL, 1, 0.00, 11.00, 0.00, 11.00, NULL, NULL, '2026-12-04 20:16:03', '2026-12-04 20:16:03'),
(64, 151, NULL, 'combo', 27, NULL, NULL, 1, 0.00, 11.00, 0.00, 11.00, NULL, NULL, '2026-12-05 11:33:21', '2026-12-05 11:33:21'),
(65, 152, 502, 'producto', NULL, 1, 109, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-06 12:45:07', '2026-12-06 12:45:07'),
(66, 153, 502, 'producto', NULL, 1, 109, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-06 13:08:53', '2026-12-06 13:08:53'),
(67, 153, 503, 'producto', NULL, 1, 1, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-06 13:08:53', '2026-12-06 13:08:53'),
(68, 153, NULL, 'combo', 27, NULL, NULL, 2, 0.00, 11.00, 0.00, 22.00, NULL, NULL, '2026-12-06 13:08:53', '2026-12-06 13:08:53'),
(69, 154, NULL, 'combo', 27, NULL, NULL, 1, 0.00, 11.00, 0.00, 11.00, NULL, NULL, '2026-12-06 14:35:51', '2026-12-06 14:35:51'),
(76, 155, 555, 'producto', NULL, 1, 1, 1, 10.99, 17.58, 0.00, 17.58, NULL, NULL, '2026-12-07 00:32:36', '2026-12-07 00:32:36'),
(77, 155, 556, 'producto', NULL, 1, 1, 3, 10.99, 17.58, 0.00, 52.74, NULL, NULL, '2026-12-07 00:32:36', '2026-12-07 00:32:36'),
(78, 155, NULL, 'combo', 27, NULL, NULL, 1, 0.00, 11.00, 0.00, 11.00, NULL, NULL, '2026-12-07 00:32:36', '2026-12-07 00:32:36'),
(79, 156, 557, 'producto', NULL, 34, 112, 1, 30.99, 49.58, 0.00, 49.58, NULL, NULL, '2026-12-07 01:05:16', '2026-12-07 01:05:16'),
(80, 157, NULL, 'combo', 27, NULL, NULL, 1, 0.00, 11.00, 0.00, 11.00, NULL, NULL, '2026-12-07 01:07:34', '2026-12-07 01:07:34');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `permissions`
--

CREATE TABLE `permissions` (
  `id` int(10) UNSIGNED NOT NULL,
  `code` varchar(80) NOT NULL,
  `module` varchar(50) NOT NULL,
  `description` varchar(255) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `permissions`
--

INSERT INTO `permissions` (`id`, `code`, `module`, `description`) VALUES
(1, 'productos.ver', 'productos', 'Ver el catalogo de productos y variantes'),
(2, 'productos.crear', 'productos', 'Crear productos y variantes'),
(3, 'productos.editar', 'productos', 'Editar productos, precios y estado'),
(4, 'productos.eliminar', 'productos', 'Eliminar o desactivar productos'),
(5, 'inventario.ver', 'inventario', 'Ver existencias por almacen y ubicacion'),
(6, 'inventario.editar', 'inventario', 'Ajustar existencias de inventario'),
(7, 'movimientos.ver', 'movimientos', 'Ver el historial de movimientos'),
(8, 'movimientos.crear', 'movimientos', 'Registrar entradas, salidas, traslados y ajustes'),
(9, 'almacenes.ver', 'almacenes', 'Ver almacenes'),
(10, 'almacenes.crear', 'almacenes', 'Crear almacenes'),
(11, 'almacenes.editar', 'almacenes', 'Editar almacenes'),
(12, 'almacenes.eliminar', 'almacenes', 'Eliminar o desactivar almacenes'),
(13, 'ubicaciones.ver', 'ubicaciones', 'Ver ubicaciones fisicas'),
(14, 'ubicaciones.crear', 'ubicaciones', 'Crear ubicaciones'),
(15, 'ubicaciones.editar', 'ubicaciones', 'Editar ubicaciones'),
(16, 'ubicaciones.eliminar', 'ubicaciones', 'Eliminar o desactivar ubicaciones'),
(17, 'categorias.ver', 'categorias', 'Ver categorias'),
(18, 'categorias.crear', 'categorias', 'Crear categorias'),
(19, 'categorias.editar', 'categorias', 'Editar categorias'),
(20, 'categorias.eliminar', 'categorias', 'Eliminar o desactivar categorias'),
(21, 'marcas.ver', 'marcas', 'Ver marcas'),
(22, 'marcas.crear', 'marcas', 'Crear marcas'),
(23, 'marcas.editar', 'marcas', 'Editar marcas'),
(24, 'marcas.eliminar', 'marcas', 'Eliminar o desactivar marcas'),
(25, 'catalogos.ver', 'catalogos', 'Ver modelos, colores y tallas'),
(26, 'catalogos.crear', 'catalogos', 'Crear modelos, colores y tallas'),
(27, 'catalogos.editar', 'catalogos', 'Editar modelos, colores y tallas'),
(28, 'catalogos.eliminar', 'catalogos', 'Eliminar modelos, colores y tallas'),
(29, 'reportes.ver', 'reportes', 'Ver reportes e indicadores'),
(30, 'whatsapp.ver', 'whatsapp', 'Ver el estado de la conexion de WhatsApp'),
(31, 'whatsapp.crear', 'whatsapp', 'Enviar mensajes por WhatsApp'),
(32, 'whatsapp.editar', 'whatsapp', 'Conectar, reiniciar o cerrar sesion de WhatsApp'),
(33, 'usuarios.ver', 'usuarios', 'Ver usuarios y cuentas'),
(34, 'usuarios.crear', 'usuarios', 'Crear usuarios'),
(35, 'usuarios.editar', 'usuarios', 'Editar usuarios y asignar roles'),
(36, 'usuarios.eliminar', 'usuarios', 'Eliminar usuarios'),
(37, 'roles.ver', 'roles', 'Ver roles y sus permisos'),
(38, 'roles.crear', 'roles', 'Crear roles'),
(39, 'roles.editar', 'roles', 'Editar nombre y descripcion de roles'),
(40, 'roles.eliminar', 'roles', 'Eliminar roles sin usuarios asignados'),
(41, 'roles.gestionar', 'roles', 'Gestionar la matriz de permisos de los roles'),
(42, 'seguridad.ver', 'seguridad', 'Ver el centro de claves y seguridad'),
(43, 'seguridad.claves', 'seguridad', 'Restablecer claves de otros usuarios'),
(44, 'unidades.ver', 'unidades', 'Ver unidades de medida'),
(45, 'unidades.crear', 'unidades', 'Crear unidades de medida'),
(46, 'unidades.editar', 'unidades', 'Editar unidades de medida'),
(47, 'unidades.eliminar', 'unidades', 'Eliminar o desactivar unidades de medida'),
(48, 'combos.ver', 'combos', 'Ver combos y su disponibilidad'),
(49, 'combos.crear', 'combos', 'Crear combos'),
(50, 'combos.editar', 'combos', 'Editar combos y sus componentes'),
(51, 'combos.eliminar', 'combos', 'Eliminar o desactivar combos'),
(52, 'empresa.ver', 'empresa', 'Ver la configuracion de la empresa'),
(53, 'empresa.editar', 'empresa', 'Editar la configuracion de la empresa'),
(76, 'proveedores.ver', 'proveedores', 'Ver proveedores'),
(77, 'proveedores.crear', 'proveedores', 'Crear proveedores'),
(78, 'proveedores.editar', 'proveedores', 'Editar proveedores'),
(79, 'proveedores.eliminar', 'proveedores', 'Eliminar o desactivar proveedores'),
(80, 'compras.ver', 'compras', 'Ver compras'),
(81, 'compras.crear', 'compras', 'Crear compras en borrador'),
(82, 'compras.editar', 'compras', 'Editar compras en borrador'),
(83, 'compras.eliminar', 'compras', 'Eliminar compras en borrador'),
(84, 'compras.procesar', 'compras', 'Procesar compras y afectar inventario'),
(85, 'compras.revertir', 'compras', 'Revertir compras en borrador o procesadas'),
(79004, 'clientes.ver', 'clientes', 'Ver clientes'),
(79005, 'clientes.crear', 'clientes', 'Crear clientes'),
(79006, 'clientes.editar', 'clientes', 'Editar clientes'),
(79007, 'clientes.eliminar', 'clientes', 'Eliminar o desactivar clientes'),
(79008, 'pedidos.ver', 'pedidos', 'Ver pedidos'),
(79009, 'pedidos.crear', 'pedidos', 'Crear pedidos en borrador'),
(79010, 'pedidos.editar', 'pedidos', 'Editar pedidos en borrador'),
(79011, 'pedidos.eliminar', 'pedidos', 'Eliminar pedidos en borrador'),
(79012, 'pedidos.procesar', 'pedidos', 'Procesar pedidos y afectar inventario'),
(79013, 'pedidos.revertir', 'pedidos', 'Revertir pedidos en borrador o procesadas');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos`
--

CREATE TABLE `productos` (
  `id` int(11) NOT NULL,
  `producto_base_id` int(11) DEFAULT NULL,
  `es_base` tinyint(1) NOT NULL DEFAULT 0,
  `idestatus` int(11) NOT NULL,
  `idcategoria` int(11) DEFAULT NULL,
  `idsubcategoria` int(11) NOT NULL,
  `idmarca` int(11) NOT NULL,
  `idmodelo` int(11) NOT NULL DEFAULT 1,
  `idcolor` int(11) NOT NULL DEFAULT 1,
  `idtalla` int(11) NOT NULL DEFAULT 1,
  `idunidad` int(11) NOT NULL DEFAULT 1,
  `nombre` varchar(100) NOT NULL,
  `descripcion` mediumtext DEFAULT NULL,
  `sku_base` varchar(64) NOT NULL,
  `codigo_producto` varchar(64) DEFAULT NULL,
  `codigo_detalle` varchar(64) DEFAULT NULL,
  `codigo_barras` varchar(64) DEFAULT NULL,
  `tipo` varchar(9) DEFAULT NULL,
  `estrellas` varchar(100) NOT NULL,
  `costo` decimal(12,2) NOT NULL DEFAULT 0.00,
  `precio` decimal(12,2) NOT NULL,
  `preciofull` decimal(12,2) NOT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `stock_inicial` int(11) NOT NULL DEFAULT 0,
  `stock_minimo` int(11) NOT NULL DEFAULT 0,
  `stock_maximo` int(11) DEFAULT NULL,
  `unidad_medida` varchar(20) NOT NULL DEFAULT 'UND',
  `imagen` varchar(150) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `productos`
--

INSERT INTO `productos` (`id`, `producto_base_id`, `es_base`, `idestatus`, `idcategoria`, `idsubcategoria`, `idmarca`, `idmodelo`, `idcolor`, `idtalla`, `idunidad`, `nombre`, `descripcion`, `sku_base`, `codigo_producto`, `codigo_detalle`, `codigo_barras`, `tipo`, `estrellas`, `costo`, `precio`, `preciofull`, `stock`, `stock_inicial`, `stock_minimo`, `stock_maximo`, `unidad_medida`, `imagen`, `created_at`, `updated_at`) VALUES
(495, NULL, 1, 1, 8, 34, 70, 2, 1, 1, 1, 'BLUSA CORTA', 'BLUSA A LA MEDIDA CORTAS', 'P-00495', 'P-00495', NULL, NULL, NULL, '5', 6.00, 12.00, 11.00, 0, 0, 1, 100, 'UND', 'prod_495_9f26a42c.jpg', '2026-12-04 17:56:50', '2026-12-06 14:46:24'),
(547, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 001', 'Producto de prueba generado automáticamente (001).', 'P-DEMO-001', 'P-DEMO-001', NULL, NULL, NULL, '5', 10.99, 17.58, 16.70, 0, 0, 1, 100, 'UND', 'sin-foto.png', '2026-12-06 15:21:59', '2026-12-07 00:02:45'),
(548, NULL, 1, 1, 10, 37, 68, 2, 1, 1, 5, 'Producto Demo 002', 'Producto de prueba generado automáticamente (002).', 'P-DEMO-002', 'P-DEMO-002', NULL, NULL, NULL, '3', 30.99, 49.58, 47.10, 0, 0, 1, 100, 'CAJ', 'sin-foto.png', '2026-12-06 15:21:59', '2026-12-07 00:11:36'),
(549, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 003', 'Producto de prueba generado automáticamente (003).', 'P-DEMO-003', 'P-DEMO-003', NULL, NULL, NULL, '3', 40.99, 65.58, 62.30, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(550, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 004', 'Producto de prueba generado automáticamente (004).', 'P-DEMO-004', 'P-DEMO-004', NULL, NULL, NULL, '3', 45.99, 73.58, 69.90, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(551, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 005', 'Producto de prueba generado automáticamente (005).', 'P-DEMO-005', 'P-DEMO-005', NULL, NULL, NULL, '4', 38.99, 62.38, 59.26, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(552, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 006', 'Producto de prueba generado automáticamente (006).', 'P-DEMO-006', 'P-DEMO-006', NULL, NULL, NULL, '4', 38.99, 62.38, 59.26, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(553, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 007', 'Producto de prueba generado automáticamente (007).', 'P-DEMO-007', 'P-DEMO-007', NULL, NULL, NULL, '3', 49.99, 79.98, 75.98, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(554, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 008', 'Producto de prueba generado automáticamente (008).', 'P-DEMO-008', 'P-DEMO-008', NULL, NULL, NULL, '3', 48.99, 78.38, 74.46, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(555, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 009', 'Producto de prueba generado automáticamente (009).', 'P-DEMO-009', 'P-DEMO-009', NULL, NULL, NULL, '5', 34.99, 55.98, 53.18, 54, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 00:32:37'),
(556, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 010', 'Producto de prueba generado automáticamente (010).', 'P-DEMO-010', 'P-DEMO-010', NULL, NULL, NULL, '3', 19.99, 31.98, 30.38, 18, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 00:32:37'),
(557, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 011', 'Producto de prueba generado automáticamente (011).', 'P-DEMO-011', 'P-DEMO-011', NULL, NULL, NULL, '4', 40.99, 65.58, 62.30, 21, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 01:05:30'),
(558, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 012', 'Producto de prueba generado automáticamente (012).', 'P-DEMO-012', 'P-DEMO-012', NULL, NULL, NULL, '3', 13.99, 22.38, 21.26, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(559, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 013', 'Producto de prueba generado automáticamente (013).', 'P-DEMO-013', 'P-DEMO-013', NULL, NULL, NULL, '3', 41.99, 67.18, 63.82, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(560, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 014', 'Producto de prueba generado automáticamente (014).', 'P-DEMO-014', 'P-DEMO-014', NULL, NULL, NULL, '4', 6.99, 11.18, 10.62, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(561, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 015', 'Producto de prueba generado automáticamente (015).', 'P-DEMO-015', 'P-DEMO-015', NULL, NULL, NULL, '5', 33.99, 54.38, 51.66, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(562, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 016', 'Producto de prueba generado automáticamente (016).', 'P-DEMO-016', 'P-DEMO-016', NULL, NULL, NULL, '3', 7.99, 12.78, 12.14, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(563, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 017', 'Producto de prueba generado automáticamente (017).', 'P-DEMO-017', 'P-DEMO-017', NULL, NULL, NULL, '3', 43.99, 70.38, 66.86, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(564, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 018', 'Producto de prueba generado automáticamente (018).', 'P-DEMO-018', 'P-DEMO-018', NULL, NULL, NULL, '3', 43.99, 70.38, 66.86, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(565, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 019', 'Producto de prueba generado automáticamente (019).', 'P-DEMO-019', 'P-DEMO-019', NULL, NULL, NULL, '3', 50.99, 81.58, 77.50, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(566, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 020', 'Producto de prueba generado automáticamente (020).', 'P-DEMO-020', 'P-DEMO-020', NULL, NULL, NULL, '4', 43.99, 70.38, 66.86, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(567, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 021', 'Producto de prueba generado automáticamente (021).', 'P-DEMO-021', 'P-DEMO-021', NULL, NULL, NULL, '5', 10.99, 17.58, 16.70, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(568, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 022', 'Producto de prueba generado automáticamente (022).', 'P-DEMO-022', 'P-DEMO-022', NULL, NULL, NULL, '3', 38.99, 62.38, 59.26, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(569, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 023', 'Producto de prueba generado automáticamente (023).', 'P-DEMO-023', 'P-DEMO-023', NULL, NULL, NULL, '4', 6.99, 11.18, 10.62, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(570, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 024', 'Producto de prueba generado automáticamente (024).', 'P-DEMO-024', 'P-DEMO-024', NULL, NULL, NULL, '5', 11.99, 19.18, 18.22, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(571, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 025', 'Producto de prueba generado automáticamente (025).', 'P-DEMO-025', 'P-DEMO-025', NULL, NULL, NULL, '4', 8.99, 14.38, 13.66, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(572, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 026', 'Producto de prueba generado automáticamente (026).', 'P-DEMO-026', 'P-DEMO-026', NULL, NULL, NULL, '4', 46.99, 75.18, 71.42, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(573, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 027', 'Producto de prueba generado automáticamente (027).', 'P-DEMO-027', 'P-DEMO-027', NULL, NULL, NULL, '4', 12.99, 20.78, 19.74, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(574, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 028', 'Producto de prueba generado automáticamente (028).', 'P-DEMO-028', 'P-DEMO-028', NULL, NULL, NULL, '5', 44.99, 71.98, 68.38, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(575, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 029', 'Producto de prueba generado automáticamente (029).', 'P-DEMO-029', 'P-DEMO-029', NULL, NULL, NULL, '5', 7.99, 12.78, 12.14, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(576, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 030', 'Producto de prueba generado automáticamente (030).', 'P-DEMO-030', 'P-DEMO-030', NULL, NULL, NULL, '5', 12.99, 20.78, 19.74, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(577, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 031', 'Producto de prueba generado automáticamente (031).', 'P-DEMO-031', 'P-DEMO-031', NULL, NULL, NULL, '3', 36.99, 59.18, 56.22, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(578, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 032', 'Producto de prueba generado automáticamente (032).', 'P-DEMO-032', 'P-DEMO-032', NULL, NULL, NULL, '5', 28.99, 46.38, 44.06, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(579, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 033', 'Producto de prueba generado automáticamente (033).', 'P-DEMO-033', 'P-DEMO-033', NULL, NULL, NULL, '4', 6.99, 11.18, 10.62, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(580, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 034', 'Producto de prueba generado automáticamente (034).', 'P-DEMO-034', 'P-DEMO-034', NULL, NULL, NULL, '5', 49.99, 79.98, 75.98, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(581, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 035', 'Producto de prueba generado automáticamente (035).', 'P-DEMO-035', 'P-DEMO-035', NULL, NULL, NULL, '4', 25.99, 41.58, 39.50, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(582, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 036', 'Producto de prueba generado automáticamente (036).', 'P-DEMO-036', 'P-DEMO-036', NULL, NULL, NULL, '5', 44.99, 71.98, 68.38, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(583, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 037', 'Producto de prueba generado automáticamente (037).', 'P-DEMO-037', 'P-DEMO-037', NULL, NULL, NULL, '4', 16.99, 27.18, 25.82, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(584, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 038', 'Producto de prueba generado automáticamente (038).', 'P-DEMO-038', 'P-DEMO-038', NULL, NULL, NULL, '5', 45.99, 73.58, 69.90, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(585, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 039', 'Producto de prueba generado automáticamente (039).', 'P-DEMO-039', 'P-DEMO-039', NULL, NULL, NULL, '3', 38.99, 62.38, 59.26, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(586, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 040', 'Producto de prueba generado automáticamente (040).', 'P-DEMO-040', 'P-DEMO-040', NULL, NULL, NULL, '5', 44.99, 71.98, 68.38, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(587, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 041', 'Producto de prueba generado automáticamente (041).', 'P-DEMO-041', 'P-DEMO-041', NULL, NULL, NULL, '5', 47.99, 76.78, 72.94, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(588, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 042', 'Producto de prueba generado automáticamente (042).', 'P-DEMO-042', 'P-DEMO-042', NULL, NULL, NULL, '4', 47.99, 76.78, 72.94, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(589, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 043', 'Producto de prueba generado automáticamente (043).', 'P-DEMO-043', 'P-DEMO-043', NULL, NULL, NULL, '3', 22.99, 36.78, 34.94, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(590, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 044', 'Producto de prueba generado automáticamente (044).', 'P-DEMO-044', 'P-DEMO-044', NULL, NULL, NULL, '3', 40.99, 65.58, 62.30, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(591, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 045', 'Producto de prueba generado automáticamente (045).', 'P-DEMO-045', 'P-DEMO-045', NULL, NULL, NULL, '5', 44.99, 71.98, 68.38, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(592, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 046', 'Producto de prueba generado automáticamente (046).', 'P-DEMO-046', 'P-DEMO-046', NULL, NULL, NULL, '3', 28.99, 46.38, 44.06, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(593, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 047', 'Producto de prueba generado automáticamente (047).', 'P-DEMO-047', 'P-DEMO-047', NULL, NULL, NULL, '5', 36.99, 59.18, 56.22, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(594, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 048', 'Producto de prueba generado automáticamente (048).', 'P-DEMO-048', 'P-DEMO-048', NULL, NULL, NULL, '3', 11.99, 19.18, 18.22, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(595, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 049', 'Producto de prueba generado automáticamente (049).', 'P-DEMO-049', 'P-DEMO-049', NULL, NULL, NULL, '5', 44.99, 71.98, 68.38, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(596, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 050', 'Producto de prueba generado automáticamente (050).', 'P-DEMO-050', 'P-DEMO-050', NULL, NULL, NULL, '5', 17.99, 28.78, 27.34, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(597, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 051', 'Producto de prueba generado automáticamente (051).', 'P-DEMO-051', 'P-DEMO-051', NULL, NULL, NULL, '4', 22.99, 36.78, 34.94, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(598, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 052', 'Producto de prueba generado automáticamente (052).', 'P-DEMO-052', 'P-DEMO-052', NULL, NULL, NULL, '3', 17.99, 28.78, 27.34, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(599, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 053', 'Producto de prueba generado automáticamente (053).', 'P-DEMO-053', 'P-DEMO-053', NULL, NULL, NULL, '4', 37.99, 60.78, 57.74, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(600, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 054', 'Producto de prueba generado automáticamente (054).', 'P-DEMO-054', 'P-DEMO-054', NULL, NULL, NULL, '4', 6.99, 11.18, 10.62, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(601, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 055', 'Producto de prueba generado automáticamente (055).', 'P-DEMO-055', 'P-DEMO-055', NULL, NULL, NULL, '4', 35.99, 57.58, 54.70, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(602, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 056', 'Producto de prueba generado automáticamente (056).', 'P-DEMO-056', 'P-DEMO-056', NULL, NULL, NULL, '5', 28.99, 46.38, 44.06, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(603, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 057', 'Producto de prueba generado automáticamente (057).', 'P-DEMO-057', 'P-DEMO-057', NULL, NULL, NULL, '5', 25.99, 41.58, 39.50, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(604, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 058', 'Producto de prueba generado automáticamente (058).', 'P-DEMO-058', 'P-DEMO-058', NULL, NULL, NULL, '5', 33.99, 54.38, 51.66, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(605, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 059', 'Producto de prueba generado automáticamente (059).', 'P-DEMO-059', 'P-DEMO-059', NULL, NULL, NULL, '5', 41.99, 67.18, 63.82, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(606, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 060', 'Producto de prueba generado automáticamente (060).', 'P-DEMO-060', 'P-DEMO-060', NULL, NULL, NULL, '5', 39.99, 63.98, 60.78, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(607, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 061', 'Producto de prueba generado automáticamente (061).', 'P-DEMO-061', 'P-DEMO-061', NULL, NULL, NULL, '4', 44.99, 71.98, 68.38, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(608, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 062', 'Producto de prueba generado automáticamente (062).', 'P-DEMO-062', 'P-DEMO-062', NULL, NULL, NULL, '4', 24.99, 39.98, 37.98, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(609, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 063', 'Producto de prueba generado automáticamente (063).', 'P-DEMO-063', 'P-DEMO-063', NULL, NULL, NULL, '4', 31.99, 51.18, 48.62, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(610, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 064', 'Producto de prueba generado automáticamente (064).', 'P-DEMO-064', 'P-DEMO-064', NULL, NULL, NULL, '3', 14.99, 23.98, 22.78, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(611, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 065', 'Producto de prueba generado automáticamente (065).', 'P-DEMO-065', 'P-DEMO-065', NULL, NULL, NULL, '4', 41.99, 67.18, 63.82, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(612, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 066', 'Producto de prueba generado automáticamente (066).', 'P-DEMO-066', 'P-DEMO-066', NULL, NULL, NULL, '4', 46.99, 75.18, 71.42, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(613, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 067', 'Producto de prueba generado automáticamente (067).', 'P-DEMO-067', 'P-DEMO-067', NULL, NULL, NULL, '3', 44.99, 71.98, 68.38, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(614, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 068', 'Producto de prueba generado automáticamente (068).', 'P-DEMO-068', 'P-DEMO-068', NULL, NULL, NULL, '4', 15.99, 25.58, 24.30, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(615, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 069', 'Producto de prueba generado automáticamente (069).', 'P-DEMO-069', 'P-DEMO-069', NULL, NULL, NULL, '3', 17.99, 28.78, 27.34, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(616, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 070', 'Producto de prueba generado automáticamente (070).', 'P-DEMO-070', 'P-DEMO-070', NULL, NULL, NULL, '3', 34.99, 55.98, 53.18, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(617, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 071', 'Producto de prueba generado automáticamente (071).', 'P-DEMO-071', 'P-DEMO-071', NULL, NULL, NULL, '5', 32.99, 52.78, 50.14, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(618, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 072', 'Producto de prueba generado automáticamente (072).', 'P-DEMO-072', 'P-DEMO-072', NULL, NULL, NULL, '3', 31.99, 51.18, 48.62, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(619, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 073', 'Producto de prueba generado automáticamente (073).', 'P-DEMO-073', 'P-DEMO-073', NULL, NULL, NULL, '5', 41.99, 67.18, 63.82, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(620, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 074', 'Producto de prueba generado automáticamente (074).', 'P-DEMO-074', 'P-DEMO-074', NULL, NULL, NULL, '4', 29.99, 47.98, 45.58, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(621, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 075', 'Producto de prueba generado automáticamente (075).', 'P-DEMO-075', 'P-DEMO-075', NULL, NULL, NULL, '3', 11.99, 19.18, 18.22, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(622, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 076', 'Producto de prueba generado automáticamente (076).', 'P-DEMO-076', 'P-DEMO-076', NULL, NULL, NULL, '3', 37.99, 60.78, 57.74, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(623, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 077', 'Producto de prueba generado automáticamente (077).', 'P-DEMO-077', 'P-DEMO-077', NULL, NULL, NULL, '5', 41.99, 67.18, 63.82, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-06 15:21:59'),
(624, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 078', 'Producto de prueba generado automáticamente (078).', 'P-DEMO-078', 'P-DEMO-078', NULL, NULL, NULL, '3', 32.99, 52.78, 50.14, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(625, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 079', 'Producto de prueba generado automáticamente (079).', 'P-DEMO-079', 'P-DEMO-079', NULL, NULL, NULL, '4', 26.99, 43.18, 41.02, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(626, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 080', 'Producto de prueba generado automáticamente (080).', 'P-DEMO-080', 'P-DEMO-080', NULL, NULL, NULL, '4', 36.99, 59.18, 56.22, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(627, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 081', 'Producto de prueba generado automáticamente (081).', 'P-DEMO-081', 'P-DEMO-081', NULL, NULL, NULL, '3', 10.99, 17.58, 16.70, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(628, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 082', 'Producto de prueba generado automáticamente (082).', 'P-DEMO-082', 'P-DEMO-082', NULL, NULL, NULL, '5', 42.99, 68.78, 65.34, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(629, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 083', 'Producto de prueba generado automáticamente (083).', 'P-DEMO-083', 'P-DEMO-083', NULL, NULL, NULL, '4', 12.99, 20.78, 19.74, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(630, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 084', 'Producto de prueba generado automáticamente (084).', 'P-DEMO-084', 'P-DEMO-084', NULL, NULL, NULL, '5', 25.99, 41.58, 39.50, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(631, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 085', 'Producto de prueba generado automáticamente (085).', 'P-DEMO-085', 'P-DEMO-085', NULL, NULL, NULL, '5', 37.99, 60.78, 57.74, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(632, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 086', 'Producto de prueba generado automáticamente (086).', 'P-DEMO-086', 'P-DEMO-086', NULL, NULL, NULL, '3', 38.99, 62.38, 59.26, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(633, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 087', 'Producto de prueba generado automáticamente (087).', 'P-DEMO-087', 'P-DEMO-087', NULL, NULL, NULL, '4', 7.99, 12.78, 12.14, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(634, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 088', 'Producto de prueba generado automáticamente (088).', 'P-DEMO-088', 'P-DEMO-088', NULL, NULL, NULL, '4', 15.99, 25.58, 24.30, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(635, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 089', 'Producto de prueba generado automáticamente (089).', 'P-DEMO-089', 'P-DEMO-089', NULL, NULL, NULL, '5', 5.99, 9.58, 9.10, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(636, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 090', 'Producto de prueba generado automáticamente (090).', 'P-DEMO-090', 'P-DEMO-090', NULL, NULL, NULL, '4', 48.99, 78.38, 74.46, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(637, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 091', 'Producto de prueba generado automáticamente (091).', 'P-DEMO-091', 'P-DEMO-091', NULL, NULL, NULL, '3', 13.99, 22.38, 21.26, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(638, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 092', 'Producto de prueba generado automáticamente (092).', 'P-DEMO-092', 'P-DEMO-092', NULL, NULL, NULL, '4', 9.99, 15.98, 15.18, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(639, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 093', 'Producto de prueba generado automáticamente (093).', 'P-DEMO-093', 'P-DEMO-093', NULL, NULL, NULL, '4', 21.99, 35.18, 33.42, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(640, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 094', 'Producto de prueba generado automáticamente (094).', 'P-DEMO-094', 'P-DEMO-094', NULL, NULL, NULL, '4', 43.99, 70.38, 66.86, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(641, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 095', 'Producto de prueba generado automáticamente (095).', 'P-DEMO-095', 'P-DEMO-095', NULL, NULL, NULL, '5', 48.99, 78.38, 74.46, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(642, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 096', 'Producto de prueba generado automáticamente (096).', 'P-DEMO-096', 'P-DEMO-096', NULL, NULL, NULL, '5', 46.99, 75.18, 71.42, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(643, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 097', 'Producto de prueba generado automáticamente (097).', 'P-DEMO-097', 'P-DEMO-097', NULL, NULL, NULL, '5', 23.99, 38.38, 36.46, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(644, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 098', 'Producto de prueba generado automáticamente (098).', 'P-DEMO-098', 'P-DEMO-098', NULL, NULL, NULL, '4', 26.99, 43.18, 41.02, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(645, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 099', 'Producto de prueba generado automáticamente (099).', 'P-DEMO-099', 'P-DEMO-099', NULL, NULL, NULL, '3', 29.99, 47.98, 45.58, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00'),
(646, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 100', 'Producto de prueba generado automáticamente (100).', 'P-DEMO-100', 'P-DEMO-100', NULL, NULL, NULL, '5', 45.99, 73.58, 69.90, 0, 0, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-06 15:22:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `producto_almacen`
--

CREATE TABLE `producto_almacen` (
  `id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `almacen_id` int(11) NOT NULL,
  `sku_almacen` varchar(80) NOT NULL,
  `ubicacion_preferida_id` int(11) DEFAULT NULL,
  `stock_minimo` int(11) NOT NULL DEFAULT 0,
  `stock_maximo` int(11) DEFAULT NULL,
  `idestatus` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `producto_almacen`
--

INSERT INTO `producto_almacen` (`id`, `producto_id`, `almacen_id`, `sku_almacen`, `ubicacion_preferida_id`, `stock_minimo`, `stock_maximo`, `idestatus`, `created_at`, `updated_at`) VALUES
(620, 502, 1, 'ALM01-', 1, 0, NULL, 1, '2026-12-04 17:56:50', '2026-12-04 17:56:50'),
(621, 503, 1, 'ALM01--503', 1, 0, NULL, 1, '2026-12-04 20:46:56', '2026-12-04 20:46:56'),
(622, 504, 1, 'ALM01--504', 1, 0, NULL, 1, '2026-12-04 20:47:48', '2026-12-04 20:47:48'),
(623, 555, 1, 'ALM01-P-DEMO-009', 1, 0, NULL, 1, '2026-12-07 00:02:45', '2026-12-07 00:02:45'),
(624, 556, 1, 'ALM01-P-DEMO-010', 1, 0, NULL, 1, '2026-12-07 00:05:31', '2026-12-07 00:05:31'),
(626, 557, 34, 'UNK-P-DEMO-011', 112, 0, NULL, 1, '2026-12-07 00:11:38', '2026-12-07 00:11:38');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `producto_detalles`
--

CREATE TABLE `producto_detalles` (
  `id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `sku` varchar(64) DEFAULT NULL,
  `codigo_detalle` varchar(64) DEFAULT NULL,
  `codigo_barras` varchar(64) DEFAULT NULL,
  `idcolor` int(11) DEFAULT 1,
  `idtalla` int(11) DEFAULT 1,
  `costo` decimal(12,2) NOT NULL DEFAULT 0.00,
  `precio` decimal(12,2) NOT NULL DEFAULT 0.00,
  `preciofull` decimal(12,2) NOT NULL DEFAULT 0.00,
  `stock` int(11) NOT NULL DEFAULT 0,
  `stock_inicial` int(11) NOT NULL DEFAULT 0,
  `stock_minimo` int(11) NOT NULL DEFAULT 0,
  `stock_maximo` int(11) DEFAULT NULL,
  `idestatus` int(11) NOT NULL DEFAULT 1,
  `legacy_producto_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `producto_detalles`
--

INSERT INTO `producto_detalles` (`id`, `producto_id`, `sku`, `codigo_detalle`, `codigo_barras`, `idcolor`, `idtalla`, `costo`, `precio`, `preciofull`, `stock`, `stock_inicial`, `stock_minimo`, `stock_maximo`, `idestatus`, `legacy_producto_id`, `created_at`, `updated_at`) VALUES
(502, 495, 'TMP-A56E695B-1', 'P-00495-D502', NULL, 20, 3, 6.00, 12.00, 11.00, 23, 10, 1, 100, 1, NULL, '2026-12-04 17:56:50', '2026-12-07 01:07:38'),
(503, 495, 'TMP-8A744AF7-2', 'P-00495-D503', NULL, 13, 3, 6.00, 12.00, 11.00, 14, 10, 1, 100, 1, NULL, '2026-12-04 20:46:55', '2026-12-07 00:44:00'),
(504, 495, 'TMP-7F284360-3', 'P-00495-D504', NULL, 12, 3, 6.00, 12.00, 11.00, 17, 10, 1, 100, 1, NULL, '2026-12-04 20:47:48', '2026-12-07 00:44:00'),
(555, 547, 'TMP-77E38BB0-1', 'P-DEMO-001-D555', NULL, 21, 7, 10.99, 17.58, 16.70, 54, 0, 1, 100, 1, NULL, '2026-12-07 00:02:45', '2026-12-07 00:32:37'),
(556, 547, 'TMP-C38F5A30-2', 'P-DEMO-001-D556', NULL, 12, 7, 10.99, 17.58, 16.70, 18, 35, 1, 100, 1, NULL, '2026-12-07 00:05:30', '2026-12-07 00:32:37'),
(557, 548, 'TMP-E5CACA83-1', 'P-DEMO-002-D557', NULL, 15, 4, 30.99, 49.58, 47.10, 21, 0, 1, 100, 1, NULL, '2026-12-07 00:11:37', '2026-12-07 01:05:30');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `producto_imagenes`
--

CREATE TABLE `producto_imagenes` (
  `id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `imagen` varchar(150) NOT NULL,
  `orden` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `producto_imagenes`
--

INSERT INTO `producto_imagenes` (`id`, `producto_id`, `imagen`, `orden`, `created_at`) VALUES
(29, 495, 'prod_495_9f26a42c.jpg', 0, '2026-12-04 17:56:50');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proveedores`
--

CREATE TABLE `proveedores` (
  `id` int(11) NOT NULL,
  `codigo` varchar(30) DEFAULT NULL,
  `nombre` varchar(150) NOT NULL,
  `rif` varchar(30) DEFAULT NULL,
  `telefono` varchar(30) DEFAULT NULL,
  `email` varchar(120) DEFAULT NULL,
  `direccion` text DEFAULT NULL,
  `contacto` varchar(120) DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `idestatus` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `proveedores`
--

INSERT INTO `proveedores` (`id`, `codigo`, `nombre`, `rif`, `telefono`, `email`, `direccion`, `contacto`, `observaciones`, `idestatus`, `created_at`, `updated_at`) VALUES
(10004, 'PROV-001', 'EDUARDO LUIS VARGAS', NULL, NULL, NULL, NULL, NULL, NULL, 1, '2026-12-04 18:04:54', '2026-12-04 18:04:54');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles`
--

CREATE TABLE `roles` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(60) NOT NULL,
  `description` varchar(255) NOT NULL DEFAULT '',
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `roles`
--

INSERT INTO `roles` (`id`, `name`, `description`, `created_at`) VALUES
(1, 'ADMIN', 'Acceso total al panel administrativo, usuarios y seguridad.', '2026-11-23 10:42:59'),
(2, 'OPERADOR', 'Gestion operativa completa: catalogo, almacenes, inventario y movimientos.', '2026-11-23 10:42:59'),
(3, 'VENTAS', 'Lectura operativa para consulta de catalogo, inventario y reportes.', '2026-11-23 10:42:59'),
(4, 'LECTOR', 'Consulta general del sistema sin acceso al centro de claves.', '2026-11-23 10:42:59');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `role_permissions`
--

CREATE TABLE `role_permissions` (
  `role_id` int(10) UNSIGNED NOT NULL,
  `permission_id` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `role_permissions`
--

INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
(1, 1),
(1, 2),
(1, 3),
(1, 4),
(1, 5),
(1, 6),
(1, 7),
(1, 8),
(1, 9),
(1, 10),
(1, 11),
(1, 12),
(1, 13),
(1, 14),
(1, 15),
(1, 16),
(1, 17),
(1, 18),
(1, 19),
(1, 20),
(1, 21),
(1, 22),
(1, 23),
(1, 24),
(1, 25),
(1, 26),
(1, 27),
(1, 28),
(1, 29),
(1, 30),
(1, 31),
(1, 32),
(1, 33),
(1, 34),
(1, 35),
(1, 36),
(1, 37),
(1, 38),
(1, 39),
(1, 40),
(1, 41),
(1, 42),
(1, 43),
(1, 44),
(1, 45),
(1, 46),
(1, 47),
(1, 48),
(1, 49),
(1, 50),
(1, 51),
(1, 52),
(1, 53),
(1, 76),
(1, 77),
(1, 78),
(1, 79),
(1, 80),
(1, 81),
(1, 82),
(1, 83),
(1, 84),
(1, 85),
(1, 79004),
(1, 79005),
(1, 79006),
(1, 79007),
(1, 79008),
(1, 79009),
(1, 79010),
(1, 79011),
(1, 79012),
(1, 79013),
(2, 1),
(2, 2),
(2, 3),
(2, 4),
(2, 5),
(2, 6),
(2, 7),
(2, 8),
(2, 9),
(2, 10),
(2, 11),
(2, 12),
(2, 13),
(2, 14),
(2, 15),
(2, 16),
(2, 17),
(2, 18),
(2, 19),
(2, 20),
(2, 21),
(2, 22),
(2, 23),
(2, 24),
(2, 25),
(2, 26),
(2, 27),
(2, 28),
(2, 29),
(2, 30),
(2, 31),
(2, 32),
(2, 44),
(2, 45),
(2, 46),
(2, 47),
(2, 76),
(2, 77),
(2, 78),
(2, 80),
(2, 81),
(2, 82),
(2, 84),
(2, 85),
(2, 79004),
(2, 79005),
(2, 79006),
(2, 79008),
(2, 79009),
(2, 79010),
(2, 79012),
(2, 79013),
(3, 1),
(3, 5),
(3, 7),
(3, 9),
(3, 13),
(3, 17),
(3, 21),
(3, 25),
(3, 29),
(3, 30),
(3, 44),
(3, 76),
(3, 80),
(3, 79004),
(3, 79008),
(4, 1),
(4, 5),
(4, 7),
(4, 9),
(4, 13),
(4, 17),
(4, 21),
(4, 25),
(4, 29),
(4, 30),
(4, 33),
(4, 37),
(4, 44),
(4, 76),
(4, 80),
(4, 79004),
(4, 79008);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `subcategorias`
--

CREATE TABLE `subcategorias` (
  `id` int(11) NOT NULL,
  `idcategoria` int(11) NOT NULL,
  `idestatus` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `subcategorias`
--

INSERT INTO `subcategorias` (`id`, `idcategoria`, `idestatus`, `nombre`) VALUES
(34, 8, 1, 'Blusas cortas'),
(36, 9, 1, 'damas damas'),
(37, 10, 1, 'Mocacin'),
(40, 8, 1, 'Deportivo');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tallas`
--

CREATE TABLE `tallas` (
  `id` int(11) NOT NULL,
  `nombre` varchar(20) NOT NULL,
  `tipo` enum('letra','numero','libre') NOT NULL DEFAULT 'libre',
  `orden` int(11) NOT NULL DEFAULT 0,
  `idestatus` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `tallas`
--

INSERT INTO `tallas` (`id`, `nombre`, `tipo`, `orden`, `idestatus`, `created_at`) VALUES
(1, 'Sin talla', 'libre', 0, 1, '2026-10-29 22:22:07'),
(2, 'XS', 'letra', 10, 1, '2026-10-29 22:22:07'),
(3, 'S', 'letra', 20, 1, '2026-10-29 22:22:07'),
(4, 'M', 'letra', 30, 1, '2026-10-29 22:22:07'),
(5, 'L', 'letra', 40, 1, '2026-10-29 22:22:07'),
(6, 'XL', 'letra', 50, 1, '2026-10-29 22:22:07'),
(7, 'XXL', 'letra', 60, 1, '2026-10-29 22:22:07'),
(8, 'XXXL', 'letra', 70, 1, '2026-10-29 22:22:07'),
(9, '36', 'numero', 36, 1, '2026-10-29 22:22:07'),
(10, '37', 'numero', 37, 1, '2026-10-29 22:22:07'),
(11, '38', 'numero', 38, 1, '2026-10-29 22:22:07'),
(12, '39', 'numero', 39, 1, '2026-10-29 22:22:07'),
(13, '40', 'numero', 40, 1, '2026-10-29 22:22:07'),
(14, '41', 'numero', 41, 1, '2026-10-29 22:22:07'),
(15, '42', 'numero', 42, 1, '2026-10-29 22:22:07'),
(16, '43', 'numero', 43, 1, '2026-10-29 22:22:07'),
(17, '44', 'numero', 44, 1, '2026-10-29 22:22:07');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tasas_cambio`
--

CREATE TABLE `tasas_cambio` (
  `id` int(11) NOT NULL,
  `moneda` varchar(4) NOT NULL DEFAULT 'VES',
  `moneda_base` varchar(4) NOT NULL,
  `tasa` decimal(18,2) NOT NULL,
  `fuente` enum('bcv','usdt','manual','ajustada') NOT NULL DEFAULT 'manual',
  `vigente_desde` datetime NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `tasas_cambio`
--

INSERT INTO `tasas_cambio` (`id`, `moneda`, `moneda_base`, `tasa`, `fuente`, `vigente_desde`, `created_at`, `updated_at`) VALUES
(0, 'VES', 'USD', 930.00, 'bcv', '2026-12-01 00:00:00', '2026-11-30 23:13:32', '2026-11-30 23:13:32'),
(30, 'VES', 'USD', 924.35, 'bcv', '2026-11-26 00:00:00', '2026-11-26 16:18:55', '2026-11-26 16:18:55'),
(31, 'VES', 'EUR', 1011.73, 'bcv', '2026-11-26 00:00:00', '2026-11-26 16:18:55', '2026-11-26 16:18:55'),
(32, 'VES', 'USDT', 1093.98, 'usdt', '2026-11-26 00:00:00', '2026-11-26 16:18:55', '2026-11-26 16:18:55'),
(36, 'VES', 'USD', 926.36, 'bcv', '2026-11-27 00:00:00', '2026-11-27 12:15:43', '2026-11-27 12:15:43'),
(37, 'VES', 'EUR', 1016.86, 'bcv', '2026-11-27 00:00:00', '2026-11-27 12:15:43', '2026-11-27 12:15:43'),
(41, 'VES', 'AJU', 1020.00, 'ajustada', '2026-11-26 13:40:00', '2026-11-27 13:40:42', '2026-11-27 13:40:42'),
(43, 'VES', 'AJU', 1025.00, 'ajustada', '2026-11-27 14:10:00', '2026-11-27 14:10:44', '2026-11-27 14:10:44'),
(44, 'VES', 'USDT', 1084.57, 'usdt', '2026-11-27 00:00:00', '2026-11-27 14:10:50', '2026-11-27 14:10:50'),
(46, 'VES', 'EUR', 1016.30, 'bcv', '2026-11-30 00:00:00', '2026-11-30 11:52:49', '2026-11-30 11:52:49'),
(66, 'VES', 'USDT', 1076.00, 'usdt', '2026-11-30 14:34:00', '2026-11-30 14:34:53', '2026-11-30 14:34:53'),
(69, 'VES', 'AJU', 1025.00, 'ajustada', '2026-11-30 00:00:00', '2026-11-30 14:40:22', '2026-11-30 14:40:22'),
(70, 'VES', 'USD', 928.55, 'bcv', '2026-11-30 00:00:00', '2026-11-30 14:40:34', '2026-11-30 14:40:34'),
(71, 'VES', 'EUR', 1012.51, 'bcv', '2026-12-01 00:00:00', '2026-11-30 23:13:38', '2026-11-30 23:13:38'),
(72, 'VES', 'AJU', 1025.00, 'ajustada', '2026-12-01 00:00:00', '2026-11-30 23:13:39', '2026-11-30 23:13:39'),
(73, 'VES', 'USDT', 1056.38, 'usdt', '2026-12-01 00:00:00', '2026-12-01 12:12:56', '2026-12-01 12:12:56'),
(74, 'VES', 'AJU', 1030.00, 'ajustada', '2026-12-01 12:14:00', '2026-12-01 12:14:51', '2026-12-01 12:14:51'),
(75, 'VES', 'USD', 932.09, 'bcv', '2026-12-02 00:00:00', '2026-12-02 12:20:20', '2026-12-02 12:20:20'),
(76, 'VES', 'EUR', 1012.29, 'bcv', '2026-12-02 00:00:00', '2026-12-02 12:20:20', '2026-12-02 12:20:20'),
(77, 'VES', 'USDT', 1063.00, 'usdt', '2026-12-02 00:00:00', '2026-12-02 12:20:20', '2026-12-02 12:20:20'),
(78, 'VES', 'AJU', 1030.00, 'ajustada', '2026-12-02 00:00:00', '2026-12-02 12:20:20', '2026-12-02 12:20:20'),
(79, 'VES', 'AJU', 1050.00, 'ajustada', '2026-12-02 12:20:00', '2026-12-02 12:20:41', '2026-12-02 12:20:41'),
(80, 'VES', 'USDT', 1078.37, 'usdt', '2026-12-03 00:00:00', '2026-12-03 12:20:12', '2026-12-03 12:20:12'),
(81, 'VES', 'USD', 934.30, 'bcv', '2026-12-03 00:00:00', '2026-12-03 12:20:12', '2026-12-03 12:20:12'),
(82, 'VES', 'EUR', 1014.66, 'bcv', '2026-12-03 00:00:00', '2026-12-03 12:20:12', '2026-12-03 12:20:12'),
(83, 'VES', 'AJU', 1050.00, 'ajustada', '2026-12-03 00:00:00', '2026-12-03 12:20:12', '2026-12-03 12:20:12'),
(85, 'VES', 'EUR', 1012.07, 'bcv', '2026-12-04 00:00:00', '2026-12-04 13:08:03', '2026-12-04 13:08:03'),
(86, 'VES', 'USDT', 1085.00, 'usdt', '2026-12-04 00:00:00', '2026-12-04 13:08:04', '2026-12-04 13:08:04'),
(87, 'VES', 'AJU', 1050.00, 'ajustada', '2026-12-04 00:00:00', '2026-12-04 13:08:04', '2026-12-04 13:08:04'),
(88, 'VES', 'USD', 935.48, 'bcv', '2026-12-04 00:00:00', '2026-12-04 14:54:28', '2026-12-04 14:54:28'),
(89, 'VES', 'AJU', 1050.00, 'ajustada', '2026-12-04 19:49:00', '2026-12-04 19:50:01', '2026-12-04 19:50:01'),
(90, 'VES', 'USDT', 1095.93, 'usdt', '2026-12-05 00:00:00', '2026-12-05 01:28:32', '2026-12-05 01:28:32'),
(91, 'VES', 'USD', 936.35, 'bcv', '2026-12-05 00:00:00', '2026-12-05 01:28:33', '2026-12-05 01:28:33'),
(92, 'VES', 'EUR', 1013.25, 'bcv', '2026-12-05 00:00:00', '2026-12-05 01:28:33', '2026-12-05 01:28:33'),
(93, 'VES', 'AJU', 1050.00, 'ajustada', '2026-12-05 00:00:00', '2026-12-05 01:28:33', '2026-12-05 01:28:33'),
(94, 'VES', 'USDT', 1093.00, 'usdt', '2026-12-06 00:00:00', '2026-12-06 03:59:25', '2026-12-06 03:59:25'),
(95, 'VES', 'USD', 936.35, 'bcv', '2026-12-06 00:00:00', '2026-12-06 03:59:26', '2026-12-06 03:59:26'),
(96, 'VES', 'EUR', 1013.25, 'bcv', '2026-12-06 00:00:00', '2026-12-06 03:59:26', '2026-12-06 03:59:26'),
(97, 'VES', 'AJU', 1050.00, 'ajustada', '2026-12-06 00:00:00', '2026-12-06 03:59:26', '2026-12-06 03:59:26'),
(98, 'VES', 'USD', 936.35, 'bcv', '2026-12-07 00:00:00', '2026-12-06 23:16:31', '2026-12-06 23:16:31'),
(99, 'VES', 'EUR', 1013.25, 'bcv', '2026-12-07 00:00:00', '2026-12-06 23:16:32', '2026-12-06 23:16:32'),
(100, 'VES', 'AJU', 1050.00, 'ajustada', '2026-12-07 00:00:00', '2026-12-06 23:16:32', '2026-12-06 23:16:32'),
(101, 'VES', 'AJU', 1014.00, 'ajustada', '2026-12-07 00:56:00', '2026-12-07 00:57:00', '2026-12-07 00:57:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tipos_ubicacion`
--

CREATE TABLE `tipos_ubicacion` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `idestatus` int(11) NOT NULL DEFAULT 1,
  `orden` int(11) NOT NULL DEFAULT 0,
  `prefijo` varchar(5) DEFAULT NULL,
  `descripcion` varchar(120) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `tipos_ubicacion`
--

INSERT INTO `tipos_ubicacion` (`id`, `nombre`, `idestatus`, `orden`, `prefijo`, `descripcion`) VALUES
(1, 'General', 1, 0, 'GEN', 'Cajon por defecto del almacen'),
(2, 'Zona', 1, 2, 'ZON', 'Zona dentro del area'),
(3, 'Sector', 1, 3, 'SEC', 'Subdivision de la zona'),
(4, 'Pasillo', 1, 4, 'PAS', 'Pasillo de circulacion'),
(5, 'Estante', 1, 5, 'EST', 'Estanteria o mueble'),
(6, 'Nivel', 1, 6, 'NIV', 'Nivel o repisa'),
(7, 'Posicion', 1, 7, 'POS', 'Posicion exacta'),
(8, 'Caja', 1, 8, 'CAJ', 'Caja o contenedor'),
(9, 'Vitrina', 1, 9, 'VIT', 'Vitrina o exhibicion'),
(10, 'Area', 1, 1, 'ARE', 'Area o departamento');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ubicaciones`
--

CREATE TABLE `ubicaciones` (
  `id` int(11) NOT NULL,
  `almacen_id` int(11) NOT NULL,
  `vitrina` varchar(60) NOT NULL DEFAULT '',
  `caja` varchar(60) NOT NULL DEFAULT '',
  `posicion` varchar(60) NOT NULL DEFAULT '',
  `nivel` varchar(60) NOT NULL DEFAULT '',
  `estante` varchar(60) NOT NULL DEFAULT '',
  `pasillo` varchar(60) NOT NULL DEFAULT '',
  `sector` varchar(60) NOT NULL DEFAULT '',
  `zona` varchar(60) NOT NULL DEFAULT '',
  `area` varchar(60) NOT NULL DEFAULT '',
  `general` varchar(60) NOT NULL DEFAULT '',
  `idtipo_ubicacion` int(11) NOT NULL,
  `codigo` varchar(50) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `ruta` varchar(600) NOT NULL,
  `ruta_nombre` varchar(600) DEFAULT NULL,
  `profundidad` tinyint(4) NOT NULL DEFAULT 0,
  `es_default` tinyint(1) NOT NULL DEFAULT 0,
  `idestatus` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `ubicaciones`
--

INSERT INTO `ubicaciones` (`id`, `almacen_id`, `vitrina`, `caja`, `posicion`, `nivel`, `estante`, `pasillo`, `sector`, `zona`, `area`, `general`, `idtipo_ubicacion`, `codigo`, `nombre`, `ruta`, `ruta_nombre`, `profundidad`, `es_default`, `idestatus`, `created_at`, `updated_at`) VALUES
(1, 1, '', '', '', '', '', '', '', '', '', 'General', 1, 'GEN', 'General', 'General', 'General', 0, 1, 1, '2026-10-29 22:22:09', '2026-12-01 00:09:50'),
(109, 1, '', '', '', '', '', '', '', '', 'AREA 1', '', 10, 'ARE-01', 'AREA 1', 'AREA 1', 'AREA 1', 1, 0, 1, '2026-12-02 15:29:12', '2026-12-02 15:29:12'),
(112, 34, '', '', '', '', '', '', '', '', 'AREA11', '', 10, 'ARE-01', 'AREA11', 'AREA11', 'AREA11', 1, 0, 1, '2026-12-07 00:08:25', '2026-12-07 00:08:25');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `unidades`
--

CREATE TABLE `unidades` (
  `id` int(11) NOT NULL,
  `nombre` varchar(60) NOT NULL,
  `abreviatura` varchar(20) NOT NULL,
  `idestatus` int(11) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `unidades`
--

INSERT INTO `unidades` (`id`, `nombre`, `abreviatura`, `idestatus`, `created_at`, `updated_at`) VALUES
(1, 'Unidad', 'UND', 1, '2026-11-24 18:44:59', '2026-11-24 18:44:59'),
(2, 'Pieza', 'PZA', 1, '2026-11-24 18:44:59', '2026-11-24 18:44:59'),
(3, 'Docena', 'DOC', 1, '2026-11-24 18:44:59', '2026-11-30 15:34:02'),
(4, 'Paquete', 'PAQ', 1, '2026-11-24 18:44:59', '2026-11-24 18:44:59'),
(5, 'Caja', 'CAJ', 1, '2026-11-24 18:44:59', '2026-11-24 18:44:59'),
(6, 'Kilogramo', 'KG', 1, '2026-11-24 18:44:59', '2026-11-24 18:44:59'),
(7, 'Gramo', 'G', 1, '2026-11-24 18:44:59', '2026-11-24 18:44:59'),
(8, 'Litro', 'L', 1, '2026-11-24 18:44:59', '2026-11-24 18:44:59'),
(9, 'Mililitro', 'ML', 1, '2026-11-24 18:44:59', '2026-11-24 18:44:59'),
(10, 'Metro', 'M', 1, '2026-11-24 18:44:59', '2026-11-24 18:44:59'),
(11, 'Bulto', 'BLT', 1, '2026-11-30 12:14:34', '2026-11-30 12:14:34'),
(19, 'Carton de Huevos', 'CTN', 1, '2026-11-30 15:34:32', '2026-11-30 15:34:32');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users`
--

CREATE TABLE `users` (
  `id` int(10) UNSIGNED NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `is_staff` tinyint(1) NOT NULL DEFAULT 0,
  `is_superuser` tinyint(1) NOT NULL DEFAULT 0,
  `last_login` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `users`
--

INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `is_active`, `is_staff`, `is_superuser`, `last_login`, `created_at`, `updated_at`) VALUES
(1, 'Wilmer Vargas', 'wilmere.vargas@gmail.com', '$argon2id$v=19$m=65536,t=4,p=1$WlNoV3kyUGVqZUJJUklCVg$3YBsArJK1BF3jprph0L2qcXEBy5FHFhmjyOr8pDDlAM', 1, 1, 1, '2026-12-06 19:16:13', '2026-11-23 10:42:59', '2026-12-06 19:16:13'),
(7, 'Michelle Vargas', 'miichevargas46@gmail.com', '$argon2id$v=19$m=65536,t=4,p=1$TDBqeXRocG9ObWpxM0hBdg$sR6LA8ZG23g2KLfSQB///GP0qj0a/LteQ2YdabalFR4', 1, 1, 0, '2026-12-04 11:31:22', '2026-11-30 11:19:30', '2026-12-04 11:31:22');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `user_permissions`
--

CREATE TABLE `user_permissions` (
  `user_id` int(10) UNSIGNED NOT NULL,
  `permission_id` int(10) UNSIGNED NOT NULL,
  `allowed` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `user_roles`
--

CREATE TABLE `user_roles` (
  `user_id` int(10) UNSIGNED NOT NULL,
  `role_id` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `user_roles`
--

INSERT INTO `user_roles` (`user_id`, `role_id`) VALUES
(1, 1),
(7, 2),
(7, 3);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `rol` enum('admin','superadmin','operador') DEFAULT 'admin',
  `telefono` varchar(20) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `nombre`, `email`, `password_hash`, `rol`, `telefono`, `created_at`) VALUES
(9, 'Wilmer Vargas', 'wilmere.vargas@gmail.com', 'Kg*1902*', 'admin', NULL, '2026-10-29 01:49:50');

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `v_stock_almacen`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `v_stock_almacen` (
`producto_id` int(11)
,`almacen_id` int(11)
,`almacen` varchar(100)
,`stock` decimal(32,0)
);

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `v_stock_producto`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `v_stock_producto` (
`producto_id` int(11)
,`nombre` varchar(100)
,`sku_base` varchar(64)
,`stock_total` decimal(32,0)
);

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `v_stock_ubicacion`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `v_stock_ubicacion` (
`producto_id` int(11)
,`ubicacion_id` int(11)
,`almacen_id` int(11)
,`ubicacion_codigo` varchar(50)
,`ruta` varchar(600)
,`cantidad` int(11)
);

-- --------------------------------------------------------

--
-- Estructura Stand-in para la vista `v_valor_inventario`
-- (Véase abajo para la vista actual)
--
CREATE TABLE `v_valor_inventario` (
`producto_id` int(11)
,`nombre` varchar(100)
,`sku_base` varchar(64)
,`costo` decimal(12,2)
,`precio` decimal(12,2)
,`stock_total` decimal(32,0)
,`valor_costo` decimal(44,2)
,`valor_venta` decimal(44,2)
);

-- --------------------------------------------------------

--
-- Estructura para la vista `v_stock_almacen`
--
DROP TABLE IF EXISTS `v_stock_almacen`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_stock_almacen`  AS SELECT `i`.`producto_id` AS `producto_id`, `u`.`almacen_id` AS `almacen_id`, `a`.`nombre` AS `almacen`, coalesce(sum(`i`.`cantidad`),0) AS `stock` FROM ((`inventario` `i` join `ubicaciones` `u` on(`u`.`id` = `i`.`ubicacion_id`)) join `almacenes` `a` on(`a`.`id` = `u`.`almacen_id`)) GROUP BY `i`.`producto_id`, `u`.`almacen_id`, `a`.`nombre` ;

-- --------------------------------------------------------

--
-- Estructura para la vista `v_stock_producto`
--
DROP TABLE IF EXISTS `v_stock_producto`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_stock_producto`  AS SELECT `p`.`id` AS `producto_id`, `p`.`nombre` AS `nombre`, `p`.`sku_base` AS `sku_base`, coalesce(sum(`i`.`cantidad`),0) AS `stock_total` FROM (`productos` `p` left join `inventario` `i` on(`i`.`producto_id` = `p`.`id`)) GROUP BY `p`.`id`, `p`.`nombre`, `p`.`sku_base` ;

-- --------------------------------------------------------

--
-- Estructura para la vista `v_stock_ubicacion`
--
DROP TABLE IF EXISTS `v_stock_ubicacion`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_stock_ubicacion`  AS SELECT `i`.`producto_id` AS `producto_id`, `i`.`ubicacion_id` AS `ubicacion_id`, `u`.`almacen_id` AS `almacen_id`, `u`.`codigo` AS `ubicacion_codigo`, `u`.`ruta` AS `ruta`, `i`.`cantidad` AS `cantidad` FROM (`inventario` `i` join `ubicaciones` `u` on(`u`.`id` = `i`.`ubicacion_id`)) ;

-- --------------------------------------------------------

--
-- Estructura para la vista `v_valor_inventario`
--
DROP TABLE IF EXISTS `v_valor_inventario`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_valor_inventario`  AS SELECT `p`.`id` AS `producto_id`, `p`.`nombre` AS `nombre`, `p`.`sku_base` AS `sku_base`, `p`.`costo` AS `costo`, `p`.`precio` AS `precio`, coalesce(sum(`i`.`cantidad`),0) AS `stock_total`, coalesce(sum(`i`.`cantidad`),0) * `p`.`costo` AS `valor_costo`, coalesce(sum(`i`.`cantidad`),0) * `p`.`precio` AS `valor_venta` FROM (`productos` `p` left join `inventario` `i` on(`i`.`producto_id` = `p`.`id`)) GROUP BY `p`.`id`, `p`.`nombre`, `p`.`sku_base`, `p`.`costo`, `p`.`precio` ;

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `almacenes`
--
ALTER TABLE `almacenes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_almacen_codigo` (`codigo`),
  ADD KEY `idx_almacen_estatus` (`idestatus`);

--
-- Indices de la tabla `carritos`
--
ALTER TABLE `carritos`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD PRIMARY KEY (`id`),
  ADD KEY `categorias_ibfk_1` (`idestatus`);

--
-- Indices de la tabla `clientes`
--
ALTER TABLE `clientes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `uq_clientes_codigo` (`codigo`),
  ADD KEY `idx_clientes_nombre` (`nombre`);

--
-- Indices de la tabla `colores`
--
ALTER TABLE `colores`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_color_nombre` (`nombre`),
  ADD KEY `idx_color_estatus` (`idestatus`);

--
-- Indices de la tabla `combos`
--
ALTER TABLE `combos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_combo_sku` (`sku`),
  ADD KEY `idx_combo_estatus` (`idestatus`),
  ADD KEY `idx_combo_nombre` (`nombre`);

--
-- Indices de la tabla `combo_detalle`
--
ALTER TABLE `combo_detalle`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_combo_producto` (`combo_id`,`producto_id`),
  ADD KEY `idx_combo_detalle_combo` (`combo_id`),
  ADD KEY `idx_combo_detalle_producto` (`producto_id`);

--
-- Indices de la tabla `compras`
--
ALTER TABLE `compras`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_compra_numero` (`numero_compra`),
  ADD KEY `idx_compra_proveedor` (`proveedor_id`),
  ADD KEY `idx_compra_almacen` (`almacen_id`),
  ADD KEY `idx_compra_ubicacion` (`ubicacion_id`),
  ADD KEY `idx_compra_estado` (`estado`),
  ADD KEY `idx_compra_fecha` (`fecha_compra`),
  ADD KEY `idx_compra_usuario` (`usuario_id`),
  ADD KEY `fk_compra_procesado_por` (`procesado_por`),
  ADD KEY `fk_compra_anulado_por` (`anulado_por`);

--
-- Indices de la tabla `compra_detalle`
--
ALTER TABLE `compra_detalle`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_compra_detalle_compra` (`compra_id`),
  ADD KEY `idx_compra_detalle_producto` (`producto_id`);

--
-- Indices de la tabla `deudas_cobros`
--
ALTER TABLE `deudas_cobros`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_dc_pedido` (`pedido_id`),
  ADD KEY `idx_dc_cliente` (`cliente_id`),
  ADD KEY `idx_dc_estado` (`estado`),
  ADD KEY `idx_dc_tipo` (`tipo_pago`),
  ADD KEY `idx_dc_vencimiento` (`fecha_vencimiento`);

--
-- Indices de la tabla `dolar`
--
ALTER TABLE `dolar`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `empresa`
--
ALTER TABLE `empresa`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `empresa_documentos`
--
ALTER TABLE `empresa_documentos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_empresa_documentos_tipo` (`tipo`),
  ADD KEY `idx_empresa_documentos_registro` (`registro_id`);

--
-- Indices de la tabla `empresa_registros_mercantiles`
--
ALTER TABLE `empresa_registros_mercantiles`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `estatus`
--
ALTER TABLE `estatus`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `inventario`
--
ALTER TABLE `inventario`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_inventario_producto_ubicacion` (`producto_id`,`ubicacion_id`),
  ADD KEY `idx_inventario_ubicacion` (`ubicacion_id`);

--
-- Indices de la tabla `items_carrito`
--
ALTER TABLE `items_carrito`
  ADD PRIMARY KEY (`id`),
  ADD KEY `producto_id` (`producto_id`),
  ADD KEY `items_carrito_ibfk_3` (`carrito_id`);

--
-- Indices de la tabla `items_pedido`
--
ALTER TABLE `items_pedido`
  ADD PRIMARY KEY (`id`),
  ADD KEY `pedido_id` (`pedido_id`),
  ADD KEY `producto_id` (`producto_id`);

--
-- Indices de la tabla `marcas`
--
ALTER TABLE `marcas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `marcas_ibfk_1` (`idestatus`);

--
-- Indices de la tabla `modelos`
--
ALTER TABLE `modelos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_modelo_marca_nombre` (`idmarca`,`nombre`),
  ADD KEY `idx_modelo_estatus` (`idestatus`);

--
-- Indices de la tabla `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_mov_producto` (`producto_id`,`created_at`),
  ADD KEY `idx_mov_almacen_origen` (`almacen_origen_id`),
  ADD KEY `idx_mov_almacen_destino` (`almacen_destino_id`),
  ADD KEY `idx_mov_tipo` (`tipo`,`created_at`),
  ADD KEY `fk_mov_ubicacion_origen` (`ubicacion_origen_id`),
  ADD KEY `fk_mov_ubicacion_destino` (`ubicacion_destino_id`),
  ADD KEY `fk_mov_usuario` (`usuario_id`),
  ADD KEY `idx_mov_origen` (`origen_tipo`,`origen_id`);

--
-- Indices de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_pedidos_numero` (`numero_pedido`),
  ADD KEY `idx_pedidos_cliente` (`cliente_id`),
  ADD KEY `idx_pedidos_estado` (`estado`),
  ADD KEY `idx_pedidos_fecha` (`fecha_pedido`);

--
-- Indices de la tabla `pedidos_pagos_legado`
--
ALTER TABLE `pedidos_pagos_legado`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_ppl_pedido` (`pedido_id`);

--
-- Indices de la tabla `pedido_cuotas_legado`
--
ALTER TABLE `pedido_cuotas_legado`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_pedido_cuotas_pedido` (`pedido_id`);

--
-- Indices de la tabla `pedido_detalle`
--
ALTER TABLE `pedido_detalle`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_pdet_pedido` (`pedido_id`),
  ADD KEY `idx_pdet_producto` (`producto_id`),
  ADD KEY `fk_pdet_almacen` (`almacen_id`),
  ADD KEY `fk_pdet_ubicacion` (`ubicacion_id`);

--
-- Indices de la tabla `permissions`
--
ALTER TABLE `permissions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_permissions_code` (`code`),
  ADD KEY `idx_permissions_module` (`module`);

--
-- Indices de la tabla `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_producto_sku_base` (`sku_base`),
  ADD UNIQUE KEY `uq_producto_codigo_barras` (`codigo_barras`),
  ADD UNIQUE KEY `uq_producto_codigo_detalle` (`codigo_detalle`),
  ADD KEY `productos_ibfk_1` (`idcategoria`),
  ADD KEY `productos_ibfk_2` (`idsubcategoria`),
  ADD KEY `productos_ibfk_3` (`idmarca`),
  ADD KEY `productos_ibfk_4` (`idestatus`),
  ADD KEY `idx_producto_modelo` (`idmodelo`),
  ADD KEY `idx_producto_color` (`idcolor`),
  ADD KEY `idx_producto_talla` (`idtalla`),
  ADD KEY `idx_producto_base` (`producto_base_id`),
  ADD KEY `idx_productos_idunidad` (`idunidad`),
  ADD KEY `idx_producto_es_base` (`es_base`),
  ADD KEY `idx_producto_codigo_producto` (`codigo_producto`);

--
-- Indices de la tabla `producto_almacen`
--
ALTER TABLE `producto_almacen`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_producto_almacen` (`producto_id`,`almacen_id`),
  ADD UNIQUE KEY `uq_sku_almacen` (`sku_almacen`),
  ADD KEY `idx_pa_almacen` (`almacen_id`),
  ADD KEY `idx_pa_ubicacion` (`ubicacion_preferida_id`),
  ADD KEY `idx_pa_estatus` (`idestatus`);

--
-- Indices de la tabla `producto_detalles`
--
ALTER TABLE `producto_detalles`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_pd_producto` (`producto_id`),
  ADD KEY `idx_pd_sku` (`sku`),
  ADD KEY `idx_pd_estatus` (`idestatus`),
  ADD KEY `idx_pd_legacy` (`legacy_producto_id`);

--
-- Indices de la tabla `producto_imagenes`
--
ALTER TABLE `producto_imagenes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_pi_producto` (`producto_id`,`orden`);

--
-- Indices de la tabla `proveedores`
--
ALTER TABLE `proveedores`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_proveedor_codigo` (`codigo`),
  ADD KEY `idx_proveedor_nombre` (`nombre`),
  ADD KEY `idx_proveedor_rif` (`rif`),
  ADD KEY `idx_proveedor_estatus` (`idestatus`);

--
-- Indices de la tabla `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_roles_name` (`name`);

--
-- Indices de la tabla `role_permissions`
--
ALTER TABLE `role_permissions`
  ADD PRIMARY KEY (`role_id`,`permission_id`),
  ADD KEY `idx_role_permissions_permission` (`permission_id`);

--
-- Indices de la tabla `subcategorias`
--
ALTER TABLE `subcategorias`
  ADD PRIMARY KEY (`id`),
  ADD KEY `subcategorias_ibfk_1` (`idcategoria`),
  ADD KEY `subcategorias_ibfk_2` (`idestatus`);

--
-- Indices de la tabla `tallas`
--
ALTER TABLE `tallas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_talla_tipo_nombre` (`tipo`,`nombre`),
  ADD KEY `idx_talla_estatus` (`idestatus`);

--
-- Indices de la tabla `tasas_cambio`
--
ALTER TABLE `tasas_cambio`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_tasa_moneda_base` (`moneda_base`),
  ADD KEY `idx_tasa_vigente` (`vigente_desde`),
  ADD KEY `idx_tasa_par_fecha` (`moneda`,`moneda_base`,`vigente_desde`);

--
-- Indices de la tabla `tipos_ubicacion`
--
ALTER TABLE `tipos_ubicacion`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_tipo_ubicacion_nombre` (`nombre`),
  ADD KEY `fk_tipo_ubicacion_estatus` (`idestatus`),
  ADD KEY `idx_tipo_ubicacion_orden` (`orden`);

--
-- Indices de la tabla `ubicaciones`
--
ALTER TABLE `ubicaciones`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_ubicacion_almacen_codigo` (`almacen_id`,`codigo`),
  ADD UNIQUE KEY `uq_ubicacion_ruta` (`almacen_id`,`general`,`area`,`zona`,`sector`,`pasillo`,`estante`,`nivel`,`posicion`,`caja`,`vitrina`),
  ADD KEY `idx_ubicacion_tipo` (`idtipo_ubicacion`),
  ADD KEY `idx_ubicacion_estatus` (`idestatus`),
  ADD KEY `idx_ubicacion_ruta` (`ruta`);

--
-- Indices de la tabla `unidades`
--
ALTER TABLE `unidades`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_unidades_nombre` (`nombre`),
  ADD UNIQUE KEY `uq_unidades_abreviatura` (`abreviatura`),
  ADD KEY `idx_unidades_estatus` (`idestatus`);

--
-- Indices de la tabla `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_users_email` (`email`),
  ADD KEY `idx_users_active` (`is_active`),
  ADD KEY `idx_users_superuser` (`is_superuser`);

--
-- Indices de la tabla `user_permissions`
--
ALTER TABLE `user_permissions`
  ADD PRIMARY KEY (`user_id`,`permission_id`),
  ADD KEY `idx_user_permissions_permission` (`permission_id`);

--
-- Indices de la tabla `user_roles`
--
ALTER TABLE `user_roles`
  ADD PRIMARY KEY (`user_id`,`role_id`),
  ADD KEY `idx_user_roles_role` (`role_id`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `almacenes`
--
ALTER TABLE `almacenes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT de la tabla `carritos`
--
ALTER TABLE `carritos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `categorias`
--
ALTER TABLE `categorias`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT de la tabla `clientes`
--
ALTER TABLE `clientes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de la tabla `colores`
--
ALTER TABLE `colores`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT de la tabla `combos`
--
ALTER TABLE `combos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT de la tabla `combo_detalle`
--
ALTER TABLE `combo_detalle`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=54;

--
-- AUTO_INCREMENT de la tabla `compras`
--
ALTER TABLE `compras`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT de la tabla `compra_detalle`
--
ALTER TABLE `compra_detalle`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=49;

--
-- AUTO_INCREMENT de la tabla `deudas_cobros`
--
ALTER TABLE `deudas_cobros`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=68;

--
-- AUTO_INCREMENT de la tabla `dolar`
--
ALTER TABLE `dolar`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `empresa_documentos`
--
ALTER TABLE `empresa_documentos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `empresa_registros_mercantiles`
--
ALTER TABLE `empresa_registros_mercantiles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `estatus`
--
ALTER TABLE `estatus`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `inventario`
--
ALTER TABLE `inventario`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=616;

--
-- AUTO_INCREMENT de la tabla `items_carrito`
--
ALTER TABLE `items_carrito`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `items_pedido`
--
ALTER TABLE `items_pedido`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=36;

--
-- AUTO_INCREMENT de la tabla `marcas`
--
ALTER TABLE `marcas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=72;

--
-- AUTO_INCREMENT de la tabla `modelos`
--
ALTER TABLE `modelos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=781;

--
-- AUTO_INCREMENT de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=158;

--
-- AUTO_INCREMENT de la tabla `pedidos_pagos_legado`
--
ALTER TABLE `pedidos_pagos_legado`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `pedido_cuotas_legado`
--
ALTER TABLE `pedido_cuotas_legado`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT de la tabla `pedido_detalle`
--
ALTER TABLE `pedido_detalle`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=81;

--
-- AUTO_INCREMENT de la tabla `permissions`
--
ALTER TABLE `permissions`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=191156;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=647;

--
-- AUTO_INCREMENT de la tabla `producto_almacen`
--
ALTER TABLE `producto_almacen`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=627;

--
-- AUTO_INCREMENT de la tabla `producto_detalles`
--
ALTER TABLE `producto_detalles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=558;

--
-- AUTO_INCREMENT de la tabla `producto_imagenes`
--
ALTER TABLE `producto_imagenes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT de la tabla `proveedores`
--
ALTER TABLE `proveedores`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10005;

--
-- AUTO_INCREMENT de la tabla `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `subcategorias`
--
ALTER TABLE `subcategorias`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=42;

--
-- AUTO_INCREMENT de la tabla `tallas`
--
ALTER TABLE `tallas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT de la tabla `tasas_cambio`
--
ALTER TABLE `tasas_cambio`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=102;

--
-- AUTO_INCREMENT de la tabla `tipos_ubicacion`
--
ALTER TABLE `tipos_ubicacion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=701;

--
-- AUTO_INCREMENT de la tabla `ubicaciones`
--
ALTER TABLE `ubicaciones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=113;

--
-- AUTO_INCREMENT de la tabla `unidades`
--
ALTER TABLE `unidades`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT de la tabla `users`
--
ALTER TABLE `users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `almacenes`
--
ALTER TABLE `almacenes`
  ADD CONSTRAINT `fk_almacen_estatus` FOREIGN KEY (`idestatus`) REFERENCES `estatus` (`id`);

--
-- Filtros para la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD CONSTRAINT `categorias_ibfk_1` FOREIGN KEY (`idestatus`) REFERENCES `estatus` (`id`);

--
-- Filtros para la tabla `colores`
--
ALTER TABLE `colores`
  ADD CONSTRAINT `fk_color_estatus` FOREIGN KEY (`idestatus`) REFERENCES `estatus` (`id`);

--
-- Filtros para la tabla `combos`
--
ALTER TABLE `combos`
  ADD CONSTRAINT `fk_combo_estatus` FOREIGN KEY (`idestatus`) REFERENCES `estatus` (`id`);

--
-- Filtros para la tabla `combo_detalle`
--
ALTER TABLE `combo_detalle`
  ADD CONSTRAINT `fk_combo_detalle_combo` FOREIGN KEY (`combo_id`) REFERENCES `combos` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_combo_detalle_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`);

--
-- Filtros para la tabla `compras`
--
ALTER TABLE `compras`
  ADD CONSTRAINT `fk_compra_almacen` FOREIGN KEY (`almacen_id`) REFERENCES `almacenes` (`id`),
  ADD CONSTRAINT `fk_compra_anulado_por` FOREIGN KEY (`anulado_por`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_compra_procesado_por` FOREIGN KEY (`procesado_por`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_compra_proveedor` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  ADD CONSTRAINT `fk_compra_ubicacion` FOREIGN KEY (`ubicacion_id`) REFERENCES `ubicaciones` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `compra_detalle`
--
ALTER TABLE `compra_detalle`
  ADD CONSTRAINT `fk_cdet_detalle` FOREIGN KEY (`producto_id`) REFERENCES `producto_detalles` (`id`),
  ADD CONSTRAINT `fk_compra_detalle_compra` FOREIGN KEY (`compra_id`) REFERENCES `compras` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `inventario`
--
ALTER TABLE `inventario`
  ADD CONSTRAINT `fk_inv_detalle` FOREIGN KEY (`producto_id`) REFERENCES `producto_detalles` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_inventario_ubicacion` FOREIGN KEY (`ubicacion_id`) REFERENCES `ubicaciones` (`id`);

--
-- Filtros para la tabla `items_carrito`
--
ALTER TABLE `items_carrito`
  ADD CONSTRAINT `items_carrito_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `items_carrito_ibfk_3` FOREIGN KEY (`carrito_id`) REFERENCES `carritos` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `items_pedido`
--
ALTER TABLE `items_pedido`
  ADD CONSTRAINT `items_pedido_ibfk_1` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `items_pedido_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `marcas`
--
ALTER TABLE `marcas`
  ADD CONSTRAINT `marcas_ibfk_1` FOREIGN KEY (`idestatus`) REFERENCES `estatus` (`id`);

--
-- Filtros para la tabla `modelos`
--
ALTER TABLE `modelos`
  ADD CONSTRAINT `fk_modelo_estatus` FOREIGN KEY (`idestatus`) REFERENCES `estatus` (`id`),
  ADD CONSTRAINT `fk_modelo_marca` FOREIGN KEY (`idmarca`) REFERENCES `marcas` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  ADD CONSTRAINT `fk_mov_almacen_destino` FOREIGN KEY (`almacen_destino_id`) REFERENCES `almacenes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_mov_almacen_origen` FOREIGN KEY (`almacen_origen_id`) REFERENCES `almacenes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_mov_detalle` FOREIGN KEY (`producto_id`) REFERENCES `producto_detalles` (`id`),
  ADD CONSTRAINT `fk_mov_ubicacion_destino` FOREIGN KEY (`ubicacion_destino_id`) REFERENCES `ubicaciones` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_mov_ubicacion_origen` FOREIGN KEY (`ubicacion_origen_id`) REFERENCES `ubicaciones` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_mov_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `pedido_cuotas_legado`
--
ALTER TABLE `pedido_cuotas_legado`
  ADD CONSTRAINT `fk_pedido_cuotas_pedido` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `pedido_detalle`
--
ALTER TABLE `pedido_detalle`
  ADD CONSTRAINT `fk_pdet_almacen` FOREIGN KEY (`almacen_id`) REFERENCES `almacenes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_pdet_detalle` FOREIGN KEY (`producto_id`) REFERENCES `producto_detalles` (`id`),
  ADD CONSTRAINT `fk_pdet_pedido` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_pdet_ubicacion` FOREIGN KEY (`ubicacion_id`) REFERENCES `ubicaciones` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `productos`
--
ALTER TABLE `productos`
  ADD CONSTRAINT `fk_producto_base` FOREIGN KEY (`producto_base_id`) REFERENCES `productos` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_producto_color` FOREIGN KEY (`idcolor`) REFERENCES `colores` (`id`),
  ADD CONSTRAINT `fk_producto_modelo` FOREIGN KEY (`idmodelo`) REFERENCES `modelos` (`id`),
  ADD CONSTRAINT `fk_producto_talla` FOREIGN KEY (`idtalla`) REFERENCES `tallas` (`id`),
  ADD CONSTRAINT `fk_productos_unidad` FOREIGN KEY (`idunidad`) REFERENCES `unidades` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `productos_ibfk_1` FOREIGN KEY (`idcategoria`) REFERENCES `categorias` (`id`),
  ADD CONSTRAINT `productos_ibfk_2` FOREIGN KEY (`idsubcategoria`) REFERENCES `subcategorias` (`id`),
  ADD CONSTRAINT `productos_ibfk_3` FOREIGN KEY (`idmarca`) REFERENCES `marcas` (`id`),
  ADD CONSTRAINT `productos_ibfk_4` FOREIGN KEY (`idestatus`) REFERENCES `estatus` (`id`);

--
-- Filtros para la tabla `producto_almacen`
--
ALTER TABLE `producto_almacen`
  ADD CONSTRAINT `fk_pa_almacen` FOREIGN KEY (`almacen_id`) REFERENCES `almacenes` (`id`),
  ADD CONSTRAINT `fk_pa_detalle` FOREIGN KEY (`producto_id`) REFERENCES `producto_detalles` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_pa_estatus` FOREIGN KEY (`idestatus`) REFERENCES `estatus` (`id`),
  ADD CONSTRAINT `fk_pa_ubicacion` FOREIGN KEY (`ubicacion_preferida_id`) REFERENCES `ubicaciones` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
