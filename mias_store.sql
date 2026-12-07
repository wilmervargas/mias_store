-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 07-12-2026 a las 21:39:58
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
  `usuario_id` int(10) UNSIGNED DEFAULT NULL,
  `origen` varchar(20) DEFAULT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `pregunta_seguridad` varchar(255) DEFAULT NULL,
  `respuesta_seguridad_hash` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `credito_aprobado` tinyint(1) NOT NULL DEFAULT 0,
  `max_cuotas_credito` int(11) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `clientes`
--

INSERT INTO `clientes` (`id`, `codigo`, `nombre`, `rif`, `email`, `telefono`, `direccion`, `contacto`, `observaciones`, `limite_credito`, `tiene_giftcard`, `descuento_giftcard`, `idestatus`, `usuario_id`, `origen`, `password_hash`, `pregunta_seguridad`, `respuesta_seguridad_hash`, `created_at`, `credito_aprobado`, `max_cuotas_credito`) VALUES
(10, 'CLI-001', 'MABELLE VARGAS', NULL, NULL, '584144979139', NULL, NULL, NULL, 0.00, 1, 5.00, 1, NULL, NULL, NULL, NULL, NULL, '2026-12-04 18:02:40', 0, 1),
(11, 'CLI-311', 'WILMER', NULL, 'wilmere.vargas@gmail.com', '04144979139', NULL, NULL, NULL, 0.00, 0, 0.00, 2, NULL, 'CLIENTEWEB', NULL, NULL, NULL, '2026-12-07 15:47:57', 0, 1),
(12, 'CLI-624', 'WILMER CLIENTE WEB', NULL, 'wilmere.vargas@yahoo.com', '04144979139', NULL, NULL, NULL, 0.00, 0, 0.00, 1, 15, 'CLIENTEWEB', NULL, NULL, NULL, '2026-12-07 17:53:58', 0, 1),
(19, 'CLI-283284', 'MARIA DIAZ', NULL, 'wilmer_eduardo@hotmail.com', '04144979139', NULL, NULL, NULL, 0.00, 0, 0.00, 1, 16, 'CLIENTEWEB', NULL, NULL, NULL, '2026-12-07 18:46:32', 0, 1),
(20, 'NT-1796669882', 'CLIENTE NOTIF TEST', NULL, 'notif_test_1796669881@example.com', '04140001111', NULL, NULL, NULL, 0.00, 0, 0.00, 2, 17, 'CLIENTEWEB', NULL, NULL, NULL, '2026-12-07 18:58:02', 0, 1),
(21, 'CLI-950651', 'KEYRA', NULL, 'keyra.gonzalez@yahoo.com', '04144979139', NULL, NULL, NULL, 0.00, 0, 0.00, 1, 19, 'CLIENTEWEB', NULL, NULL, NULL, '2026-12-07 20:04:24', 1, 3);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cliente_verificaciones`
--

CREATE TABLE `cliente_verificaciones` (
  `id` int(11) NOT NULL,
  `email` varchar(190) NOT NULL,
  `nombre` varchar(190) DEFAULT NULL,
  `codigo_hash` varchar(255) NOT NULL,
  `expira_at` datetime NOT NULL,
  `verificado_at` datetime DEFAULT NULL,
  `intentos` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `cliente_verificaciones`
--

INSERT INTO `cliente_verificaciones` (`id`, `email`, `nombre`, `codigo_hash`, `expira_at`, `verificado_at`, `intentos`, `created_at`) VALUES
(1, 'wilmere.vargas@yahoo.com', 'WILMER YAHOO', '$2y$10$Vh/KQ1lygur0ilOpkigQOuFuK9I0X0bKbA4hMkkrGI5RhQ35ySiKu', '2026-12-07 15:11:48', NULL, 0, '2026-12-07 10:56:48'),
(2, 'wilmere.vargas@gmail.com', 'WILMER YAHOO', '$2y$10$5GU.5kpadgzRbUMIuyX.9uT3CyG0qVmfjD9PELIlXQEk8ej5t7CaG', '2026-12-07 15:15:29', NULL, 0, '2026-12-07 11:00:29'),
(3, 'wilmere.vargas@gmail.com', 'eqweqweqw', '$2y$10$i8hks61M1xABFdUHZlWxnuwQCLuq/GfkL4or4L6M6o88htZKijF3u', '2026-12-07 15:22:37', NULL, 0, '2026-12-07 11:07:37'),
(4, 'wilmere.vargas@gmail.com', 'WILMER', '$2y$10$L0NCe3VVmFJovkBCuO8IuuB6ivwAyXTB3sEQj9mcRmw/62fM0G6Mm', '2026-12-07 15:30:25', NULL, 0, '2026-12-07 11:15:25'),
(5, 'wilmere.vargas@gmail.com', 'WILM', '$2y$10$Vym/WotMtG.O.7j4k/nhKOOIzeEE0IuTO5zuIbG6TifbweWr/FFYG', '2026-12-07 15:36:57', NULL, 0, '2026-12-07 11:21:57'),
(6, 'wilmere.vargas@gmail.com', 'adredw', '$2y$10$50/usFQcEsGterun4lkJ.eFGP.P6L29vEatRTvUzMjxhgkoq4JZAG', '2026-12-07 15:38:58', NULL, 0, '2026-12-07 11:23:58'),
(7, 'tel:04244032682', 'WILMER', '$2y$10$MV4ZZOp3aCKMQyZ2kQdL2OE9Gln5rZpERcKwu70EdCUvj6II1tzue', '2026-12-07 16:24:45', NULL, 0, '2026-12-07 12:09:45'),
(8, 'tel:04244032682', 'WILMER', '$2y$10$kWwU/zjKASfMEjstH0xRCeCuvmmqcTzNoU29Z4iB.8e6XuMlTF5Lq', '2026-12-07 16:25:48', NULL, 0, '2026-12-07 12:10:48'),
(9, 'tel:04244032682', 'WILMER', '$2y$10$RhBGXBglPKAFEA4AZrYBDemukyefYkLzhoTLHE9gMWYBtBSmqJnIG', '2026-12-07 16:27:40', NULL, 0, '2026-12-07 12:12:40'),
(10, 'tel:04144979139', 'WILMER', '$2y$10$X4/kkPZ.AOzqq/gwOSz9mOGmZxzsFGmPfPhtzD/QvHl1u9VKc2wpa', '2026-12-07 16:31:00', '2026-12-07 12:16:30', 0, '2026-12-07 12:16:00');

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
(39, 153, 10, 'credito', NULL, 1, 7.28, 7.28, '2026-12-15', '2026-12-07', 'pagado', 'Efectivo', NULL, NULL, NULL, NULL, NULL, 'fgdgdfgdfgdfgdf | Monto Bs: 7.957,04 (Tasa del pedido - USDT: 1.093,00)', NULL, 'USDT', 1093.000000, 1, '2026-12-06 13:08:53', '2026-12-07 13:27:06'),
(40, 153, 10, 'credito', NULL, 2, 7.28, 7.28, '2026-12-30', '2026-12-06', 'pagado', 'Efectivo', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1093.000000, 1, '2026-12-06 13:08:53', '2026-12-06 13:45:02'),
(41, 153, 10, 'credito', NULL, 3, 7.28, 0.00, '2027-01-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1093.000000, NULL, '2026-12-06 13:08:53', '2026-12-06 13:12:56'),
(42, 153, 10, 'credito', NULL, 4, 7.28, 0.00, '2027-01-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1093.000000, NULL, '2026-12-06 13:08:53', '2026-12-06 13:12:56'),
(43, 153, 10, 'credito', NULL, 5, 7.28, 0.00, '2027-02-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1093.000000, NULL, '2026-12-06 13:08:53', '2026-12-06 13:12:56'),
(44, 153, 10, 'credito', NULL, 6, 7.30, 0.00, '2027-02-28', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1093.000000, NULL, '2026-12-06 13:08:53', '2026-12-06 13:08:53'),
(45, 154, 10, 'credito', NULL, 1, 5.23, 5.23, '2026-12-15', '2026-12-07', 'pagado', 'Pago Móvil', '0156 - 100% Banco', NULL, NULL, NULL, NULL, 'Monto Bs: 4.897,11 (Tasa: 936,35)', NULL, 'USD', 936.350000, 1, '2026-12-06 14:35:51', '2026-12-07 01:01:11'),
(46, 154, 10, 'credito', NULL, 2, 5.22, 5.22, '2026-12-30', '2026-12-07', 'pagado', 'Pago Móvil', '0151 - BFC Banco Fondo Común', '34234', '3423432', 'wilmere.vargas@gmail.com', '24234234', 'Monto Bs: 5.293,08 (Tasa personalizada: 1.014,00)', NULL, 'USD', 1014.000000, 1, '2026-12-06 14:35:51', '2026-12-07 01:16:36'),
(59, 155, 10, 'credito', NULL, 1, 11.04, 11.04, '2026-12-06', '2026-12-07', 'pagado', 'Efectivo', NULL, NULL, NULL, NULL, NULL, 'Monto Bs: 11.882,35 (USDT: 1.076,30)', NULL, 'EUR', 1076.300000, 1, '2026-12-07 00:32:36', '2026-12-07 13:25:15'),
(60, 155, 10, 'credito', NULL, 2, 11.04, 11.04, '2026-12-30', '2026-12-07', 'pagado', 'Efectivo', NULL, NULL, NULL, NULL, NULL, 'Monto Bs: 11.882,35 (USDT: 1.076,30)', NULL, 'EUR', 1076.300000, 1, '2026-12-07 00:32:36', '2026-12-07 13:28:32'),
(61, 155, 10, 'credito', NULL, 3, 11.04, 11.04, '2027-01-14', '2026-12-07', 'pagado', 'Efectivo', NULL, NULL, NULL, NULL, NULL, 'Monto Bs: 11.260,80 (Tasa ajustada: 1.020,00)', NULL, 'EUR', 1020.000000, 1, '2026-12-07 00:32:36', '2026-12-07 13:36:51'),
(62, 155, 10, 'credito', NULL, 4, 11.04, 0.00, '2027-01-29', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1013.250000, NULL, '2026-12-07 00:32:36', '2026-12-07 00:32:36'),
(63, 155, 10, 'credito', NULL, 5, 11.04, 0.00, '2027-02-13', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1013.250000, NULL, '2026-12-07 00:32:36', '2026-12-07 00:32:36'),
(64, 155, 10, 'credito', NULL, 6, 11.04, 0.00, '2027-02-28', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1013.250000, NULL, '2026-12-07 00:32:36', '2026-12-07 00:32:36'),
(65, 155, 10, 'credito', NULL, 7, 11.01, 0.00, '2027-03-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1013.250000, NULL, '2026-12-07 00:32:36', '2026-12-07 00:32:36'),
(66, 156, 10, 'contado', NULL, 1, 47.10, 47.10, '2026-12-07', '2026-12-07', 'pagado', 'transferencia', '0151 - Banco Fondo Comun (BFC)', '232323', 'wwwwww', 'wilmere.vargas@gmail.com', '123123123', 'e213213123 | Monto Bs: 47.759,40 (Tasa: 1.014,00)', NULL, 'EUR', 1014.000000, 1, '2026-12-07 01:05:30', '2026-12-07 01:06:08'),
(67, 157, 10, 'contado', NULL, 1, 10.45, 10.45, '2026-12-07', '2026-12-07', 'pagado', 'transferencia', '0171 - Banco Activo', '312312312', '21312312', 'wilmere.vargas@gmail.com', '213123', '333333 | Monto Bs: 10.588,46 (Euro BCV: 1.013,25)', NULL, 'USDT', 1013.250000, 1, '2026-12-07 01:07:38', '2026-12-07 12:40:34'),
(68, 158, 10, 'contado', NULL, 1, 11.40, 11.40, '2026-12-07', '2026-12-07', 'pagado', 'efectivo', NULL, NULL, NULL, NULL, NULL, 'Monto Bs: 12.269,82 (USDT: 1.076,30)', NULL, 'EUR', 1076.300000, 1, '2026-12-07 12:31:11', '2026-12-07 13:15:12'),
(69, 159, 11, 'contado', NULL, 1, 36.00, 36.00, '2026-12-07', '2026-12-07', 'pagado', 'pago_movil', '0102 - Banco de Venezuela', '768678', 'WILMER', 'wilmere.vargas@gmail.com', '867867', 'ljkljkljk | Monto Bs: 38.746,80 (USDT: 1.076,30)', 'pago_web_20261207_165750_9204105f.jpg', 'EUR', 1076.300000, 1, '2026-12-07 16:57:51', '2026-12-07 17:00:04'),
(70, 161, 11, 'contado', NULL, 1, 12.00, 12.00, '2026-12-07', '2026-12-07', 'pagado', 'pago_movil', 'VENEZUELA', '7144090', 'WILMER', 'wilmere.vargas@gmail.com', '123456', 'Confirmación web del cliente | Monto Bs: 12.159,00 (Tasa del pedido: 1.013,25)', 'pago_161_20261207_174131_9d0b7a85.jpg', 'EUR', 1013.250000, 1, '2026-12-07 17:40:29', '2026-12-07 17:42:32'),
(71, 162, 11, 'contado', NULL, 1, 24.00, 24.00, '2026-12-07', '2026-12-07', 'pagado', 'pago_movil', '0151 - Banco Fondo Comun (BFC)', '777777', 'WILMER', 'wilmere.vargas@gmail.com', '222222', 'Monto Bs: 24.318,00 (Euro BCV: 1.013,25)', NULL, 'USDT', 1013.250000, 1, '2026-12-07 17:45:47', '2026-12-07 17:47:47'),
(72, 163, 12, 'contado', NULL, 1, 72.00, 72.00, '2026-12-07', '2026-12-07', 'pagado', 'transferencia', '0171 - Banco Activo', '7144090', 'CLIENTE WILMER', 'wilmere.vargas@yahoo.com', '987654', 'HOLA | Monto Bs: 72.954,00 (Tasa del pedido: 1.013,25)', 'pago_web_20261207_175515_b157d7bb.jpg', 'EUR', 1013.250000, 1, '2026-12-07 17:55:15', '2026-12-07 18:01:24'),
(73, 164, 12, 'contado', NULL, 1, 108.00, 108.00, '2026-12-07', '2026-12-07', 'pagado', 'transferencia', '0171 - Banco Activo', '7676767', 'WILMER CLIENTE WEB', 'wilmere.vargas@yahoo.com', '8888888', 'hfghfgh | Monto Bs: 109.431,00 (Tasa del pedido: 1.013,25)', NULL, 'EUR', 1013.250000, 1, '2026-12-07 18:39:06', '2026-12-07 18:39:41'),
(74, 165, 19, 'contado', NULL, 1, 60.00, 60.00, '2026-12-07', '2026-12-07', 'pagado', 'zelle', '0134 - Banesco', '7044872', 'MARIA DIAZ', 'wilmer_eduardo@hotmail.com', '123454', 'ghfghfghfg | Monto Bs: 64.578,00 (Tasa del pedido: 1.076,30)', NULL, 'USDT', 1076.300000, 1, '2026-12-07 18:47:14', '2026-12-07 18:48:07'),
(75, 166, 20, 'contado', NULL, 1, 120.00, 120.00, '2026-12-07', '2026-12-07', 'pagado', 'transferencia', 'Banesco', 'V-12345678', 'CLIENTE NOTIF TEST', 'notif_test_1796669881@example.com', 'REF-NOTIF-001', 'Pago verificado | Monto Bs: 12.000,00 (Dolar BCV: 100,00)', NULL, 'USD', 100.000000, 18, '2026-12-07 18:58:02', '2026-12-07 18:58:25'),
(76, 167, 19, 'contado', NULL, 1, 48.00, 48.00, '2026-12-07', '2026-12-07', 'pagado', 'transferencia', '0128 - Banco Caroni', 'dfgdf', 'MARIA DIAZ', 'wilmer_eduardo@hotmail.com', 'dfg', 'dfgdf | Monto Bs: 48.636,00 (Tasa del pedido: 1.013,25)', NULL, 'EUR', 1013.250000, 1, '2026-12-07 19:01:04', '2026-12-07 19:01:29'),
(77, 168, 12, 'contado', NULL, 1, 12.00, 12.00, '2026-12-07', '2026-12-07', 'pagado', 'transferencia', '0171 - Banco Activo', '234234234', 'WILMER CLIENTE WEB', 'wilmere.vargas@yahoo.com', '3423', 'Confirmación web del cliente | Monto Bs: 12.159,00 (Tasa del pedido: 1.013,25)', 'pago_77_20261207_193638_f4b624a8.jpg', 'EUR', 1013.250000, 1, '2026-12-07 19:35:40', '2026-12-07 19:36:38'),
(78, 170, 21, 'contado', NULL, 1, 24.00, 24.00, '2026-12-07', '2026-12-07', 'pagado', 'transferencia', '0168 - Bancrecer', '67567', 'KEYRA', 'keyra.gonzalez@yahoo.com', 'fghfg', 'Confirmación web del cliente | Monto Bs: 22.472,40 (Tasa del pedido: 936,35)', NULL, 'USD', 936.350000, 1, '2026-12-07 20:06:19', '2026-12-07 20:13:10'),
(79, 171, 21, 'contado', NULL, 1, 36.00, 36.00, '2026-12-07', '2026-12-07', 'pagado', 'transferencia', 'hfgh', '756756', 'KEYRA', 'keyra.gonzalez@yahoo.com', '5465y', 'Confirmación web del cliente | Monto Bs: 36.477,00 (Tasa del pedido: 1.013,25)', NULL, 'EUR', 1013.250000, 1, '2026-12-07 20:16:21', '2026-12-07 20:29:03'),
(80, 172, 21, 'contado', NULL, 1, 36.00, 0.00, '2026-12-07', '2026-12-07', 'pendiente', 'pago_movil', 'rterterter', 'ertert', 'KEYRA', 'keyra.gonzalez@yahoo.com', 'erter', 'erterter', NULL, 'EUR', 1013.250000, NULL, '2026-12-07 20:31:55', '2026-12-07 20:31:55');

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
(610, 502, 109, 9, NULL, NULL, '2026-12-07 20:31:55'),
(611, 503, 1, 5, NULL, NULL, '2026-12-07 20:31:55'),
(612, 504, 1, 0, NULL, NULL, '2026-12-07 20:16:21'),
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
(780, 'venta', 502, 1, NULL, 109, NULL, 2, 12.00, 'PED-000157', 'Procesamiento de pedido (combo COMBO ESPECIAL DAMAS)', 'pedido_combo', 1, '2026-12-07 01:07:38', 'pedido_combo', 157),
(781, 'venta', 502, 1, NULL, 109, NULL, 1, 6.00, 'PED-000158', 'Procesamiento de pedido', 'pedido', 1, '2026-12-07 12:31:11', 'pedido', 158),
(782, 'venta', 504, 1, NULL, 1, NULL, 1, 6.00, 'PED-000159', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 16:57:50', 'pedido', 159),
(783, 'venta', 503, 1, NULL, 1, NULL, 1, 6.00, 'PED-000159', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 16:57:51', 'pedido', 159),
(784, 'venta', 502, 1, NULL, 109, NULL, 1, 6.00, 'PED-000159', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 16:57:51', 'pedido', 159),
(785, 'venta', 502, 1, NULL, 109, NULL, 1, 6.00, 'PED-000160', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 17:40:29', 'pedido', 161),
(786, 'venta', 504, 1, NULL, 1, NULL, 1, 6.00, 'PED-000162', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 17:45:47', 'pedido', 162),
(787, 'venta', 503, 1, NULL, 1, NULL, 1, 6.00, 'PED-000162', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 17:45:47', 'pedido', 162),
(788, 'venta', 504, 1, NULL, 1, NULL, 3, 6.00, 'PED-000163', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 17:55:15', 'pedido', 163),
(789, 'venta', 503, 1, NULL, 1, NULL, 2, 6.00, 'PED-000163', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 17:55:15', 'pedido', 163),
(790, 'venta', 502, 1, NULL, 109, NULL, 1, 6.00, 'PED-000163', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 17:55:15', 'pedido', 163),
(791, 'venta', 504, 1, NULL, 1, NULL, 1, 6.00, 'PED-000164', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 18:39:06', 'pedido', 164),
(792, 'venta', 503, 1, NULL, 1, NULL, 3, 6.00, 'PED-000164', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 18:39:06', 'pedido', 164),
(793, 'venta', 502, 1, NULL, 109, NULL, 5, 6.00, 'PED-000164', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 18:39:06', 'pedido', 164),
(794, 'venta', 504, 1, NULL, 1, NULL, 5, 6.00, 'PED-000165', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 18:47:14', 'pedido', 165),
(795, 'venta', 502, 1, NULL, 109, NULL, 4, 6.00, 'PED-000167', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 19:01:04', 'pedido', 167),
(796, 'venta', 504, 1, NULL, 1, NULL, 1, 6.00, 'PED-000168', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 19:35:40', 'pedido', 168),
(797, 'venta', 504, 1, NULL, 1, NULL, 2, 6.00, 'PED-000169', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 20:06:19', 'pedido', 170),
(798, 'venta', 504, 1, NULL, 1, NULL, 3, 6.00, 'PED-000171', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 20:16:21', 'pedido', 171),
(799, 'venta', 503, 1, NULL, 1, NULL, 2, 6.00, 'PED-000172', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 20:31:55', 'pedido', 172),
(800, 'venta', 502, 1, NULL, 109, NULL, 1, 6.00, 'PED-000172', 'Procesamiento de pedido', 'pedido', NULL, '2026-12-07 20:31:55', 'pedido', 172);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `notificaciones_cliente`
--

CREATE TABLE `notificaciones_cliente` (
  `id` int(10) UNSIGNED NOT NULL,
  `usuario_id` int(10) UNSIGNED DEFAULT NULL,
  `cliente_id` int(10) UNSIGNED NOT NULL,
  `pedido_id` int(10) UNSIGNED DEFAULT NULL,
  `tipo` varchar(40) NOT NULL DEFAULT 'pago',
  `titulo` varchar(160) NOT NULL DEFAULT '',
  `mensaje` text NOT NULL,
  `leida` tinyint(1) NOT NULL DEFAULT 0,
  `leida_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `notificaciones_cliente`
--

INSERT INTO `notificaciones_cliente` (`id`, `usuario_id`, `cliente_id`, `pedido_id`, `tipo`, `titulo`, `mensaje`, `leida`, `leida_at`, `created_at`) VALUES
(1, 17, 20, 166, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *CLIENTE NOTIF TEST*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* CLIENTE NOTIF TEST\n- *Pedido:* PED-NOTIF-1796669882\n- *Factura:* FAC-NOTIF-1796669882\n- *Fecha:* 07/12/2026\n- *Tipo de pago:* Contado\n- *Tipo de entrega:* Local\n- *Monto pagado:* USD 120,00\n- *Monto en Bs:* Bs 12.000,00\n\n*Detalle del pago:*\n- *Fecha de pago:* 07/12/2026\n- *Forma de pago:* transferencia\n- *Banco:* Banesco\n- *Referencia:* REF-NOTIF-001\n- *CI/RIF:* V-12345678\n- *Titular:* CLIENTE NOTIF TEST\n- *Correo:* notif_test_1796669881@example.com\n- *Notas:* Pago verificado | Monto Bs: 12.000,00 (Dolar BCV: 100,00)\n\nQuedamos atentos para cualquier consulta.', 1, '2026-12-07 14:58:26', '2026-12-07 18:58:25'),
(2, 16, 19, 167, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *MARIA DIAZ*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* MARIA DIAZ\n- *Pedido:* PED-000167\n- *Factura:* -\n- *Fecha:* 07/12/2026\n- *Tipo de pago:* Contado\n- *Tipo de entrega:* Local\n- *Monto pagado:* USD 48,00\n- *Monto en Bs:* Bs 48.636,00\n\n*Detalle del pago:*\n- *Fecha de pago:* 07/12/2026\n- *Forma de pago:* transferencia\n- *Banco:* 0128 - Banco Caroni\n- *Referencia:* dfg\n- *CI/RIF:* dfgdf\n- *Titular:* MARIA DIAZ\n- *Correo:* wilmer_eduardo@hotmail.com\n- *Notas:* dfgdf | Monto Bs: 48.636,00 (Tasa del pedido: 1.013,25)\n\nQuedamos atentos para cualquier consulta.', 1, '2026-12-07 15:02:54', '2026-12-07 19:01:29'),
(3, 15, 12, 168, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *WILMER CLIENTE WEB*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* WILMER CLIENTE WEB\n- *Pedido:* PED-000168\n- *Factura:* -\n- *Fecha:* 07/12/2026\n- *Tipo de pago:* Contado\n- *Tipo de entrega:* Delivery Pago\n- *Monto pagado:* USD 12,00\n- *Monto en Bs:* Bs 12.159,00\n\n*Detalle del pago:*\n- *Fecha de pago:* 07/12/2026\n- *Forma de pago:* transferencia\n- *Banco:* 0171 - Banco Activo\n- *Referencia:* 3423\n- *CI/RIF:* 234234234\n- *Titular:* WILMER CLIENTE WEB\n- *Correo:* wilmere.vargas@yahoo.com\n- *Notas:* Confirmación web del cliente | Monto Bs: 12.159,00 (Tasa del pedido: 1.013,25)\n\nQuedamos atentos para cualquier consulta.', 1, '2026-12-07 15:36:58', '2026-12-07 19:36:38'),
(4, 19, 21, 170, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *KEYRA*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* KEYRA\n- *Pedido:* PED-000169\n- *Factura:* -\n- *Fecha:* 07/12/2026\n- *Tipo de pago:* Contado\n- *Tipo de entrega:* Local\n- *Monto pagado:* USD 24,00\n- *Monto en Bs:* Bs 22.472,40\n\n*Detalle del pago:*\n- *Fecha de pago:* 07/12/2026\n- *Forma de pago:* transferencia\n- *Banco:* 0168 - Bancrecer\n- *Referencia:* fghfg\n- *CI/RIF:* 67567\n- *Titular:* KEYRA\n- *Correo:* keyra.gonzalez@yahoo.com\n- *Notas:* Confirmación web del cliente | Monto Bs: 22.472,40 (Tasa del pedido: 936,35)\n\nQuedamos atentos para cualquier consulta.', 1, '2026-12-07 16:13:26', '2026-12-07 20:13:10'),
(5, 19, 21, 171, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *KEYRA*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* KEYRA\n- *Pedido:* PED-000171\n- *Factura:* -\n- *Fecha:* 07/12/2026\n- *Tipo de pago:* Contado\n- *Tipo de entrega:* Local\n- *Monto pagado:* USD 36,00\n- *Monto en Bs:* Bs 36.477,00\n\n*Detalle del pago:*\n- *Fecha de pago:* 07/12/2026\n- *Forma de pago:* transferencia\n- *Banco:* hfgh\n- *Referencia:* 5465y\n- *CI/RIF:* 756756\n- *Titular:* KEYRA\n- *Correo:* keyra.gonzalez@yahoo.com\n- *Notas:* Confirmación web del cliente | Monto Bs: 36.477,00 (Tasa del pedido: 1.013,25)\n\nQuedamos atentos para cualquier consulta.', 1, '2026-12-07 16:29:10', '2026-12-07 20:29:03');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `notificaciones_panel`
--

CREATE TABLE `notificaciones_panel` (
  `id` int(10) UNSIGNED NOT NULL,
  `tipo` varchar(40) NOT NULL DEFAULT 'info',
  `titulo` varchar(160) NOT NULL DEFAULT '',
  `mensaje` text NOT NULL,
  `data_json` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `notificaciones_panel`
--

INSERT INTO `notificaciones_panel` (`id`, `tipo`, `titulo`, `mensaje`, `data_json`, `created_at`) VALUES
(1, 'cliente_nuevo', 'Nuevo cliente registrado', 'Nombre: KEYRA | Correo: keyra.gonzalez@yahoo.com | Teléfono: 04144979139 | Acceso a crédito: pendiente (solo contado).', '{\"cliente_id\":21,\"nombre\":\"KEYRA\",\"email\":\"keyra.gonzalez@yahoo.com\",\"telefono\":\"04144979139\",\"origen\":\"web\",\"credito_aprobado\":0}', '2026-12-07 20:04:24'),
(2, 'pago_confirmacion', 'Confirmaci?n de pago recibida', 'Cliente: KEYRA (CLI-950651)\nTel: 04144979139\nCorreo: keyra.gonzalez@yahoo.com\nPedido: PED-000171\nMonto: 36,00 EUR\nForma: transferencia\nNotas: Confirmación web del cliente', '{\"pedido_id\":171,\"cliente_id\":21,\"cliente_nombre\":\"KEYRA\",\"cliente_telefono\":\"04144979139\",\"cliente_email\":\"keyra.gonzalez@yahoo.com\",\"numero_pedido\":\"PED-000171\",\"monto\":36,\"moneda\":\"EUR\",\"forma_pago\":\"transferencia\",\"referencia\":\"\"}', '2026-12-07 20:16:27'),
(3, 'pago_confirmacion', 'Confirmacion de pago recibida', 'Cliente: KEYRA (CLI-950651)\nTel: 04144979139\nCorreo: keyra.gonzalez@yahoo.com\nPedido: PED-000171\nMonto: 36,00 EUR\nForma: transferencia\nNotas: Confirmación web del cliente', '{\"pedido_id\":171,\"cliente_id\":21,\"cliente_nombre\":\"KEYRA\",\"cliente_telefono\":\"04144979139\",\"cliente_email\":\"keyra.gonzalez@yahoo.com\",\"numero_pedido\":\"PED-000171\",\"monto\":36,\"moneda\":\"EUR\",\"forma_pago\":\"transferencia\",\"referencia\":\"\"}', '2026-12-07 20:28:11');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `notificaciones_panel_lecturas`
--

CREATE TABLE `notificaciones_panel_lecturas` (
  `notificacion_id` int(10) UNSIGNED NOT NULL,
  `usuario_id` int(10) UNSIGNED NOT NULL,
  `leida_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
(157, 'PED-000157', 10, NULL, '2026-12-07', '2026-12-07 04:00:00', NULL, NULL, 11.00, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 10.45, NULL, 1, 1, '2026-12-06 21:07:38', '2026-12-07 10:54:42', 7, '2026-12-06 21:07:38', 0, 'Local', NULL, NULL, NULL, 'procesada', 'USDT', 1093.000000, 'usdt', 'contado', NULL, NULL, NULL, NULL),
(158, 'PED-000158', 10, NULL, '2026-12-07', '2026-12-07 04:00:00', NULL, NULL, 12.00, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 11.40, NULL, 1, 1, '2026-12-07 08:31:11', NULL, NULL, '2026-12-07 08:31:11', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1013.250000, 'eur_bcv', 'contado', NULL, NULL, NULL, NULL),
(159, 'PED-000159', 11, NULL, NULL, '2026-12-07 04:00:00', NULL, NULL, 36.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 36.00, 'Nota cliente: iuyiyuiyu | Teléfono contacto: 04144979139', NULL, NULL, '2026-12-07 12:57:51', '2026-12-07 13:00:14', 1, '2026-12-07 12:57:51', 1, 'Delivery Gratis', NULL, NULL, NULL, 'procesada', 'EUR', 1013.250000, 'eur_bcv', 'contado', NULL, NULL, 'jfjsdfjsdojf sdfjsdofop', NULL),
(161, 'PED-000160', 11, NULL, NULL, '2026-12-07 04:00:00', NULL, NULL, 12.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 12.00, 'Nota cliente: PRIMERA COMPRA DE PRUEBA | Teléfono contacto: 04144979139', NULL, NULL, '2026-12-07 13:40:29', NULL, NULL, '2026-12-07 13:40:29', 1, 'Encomienda', NULL, NULL, NULL, 'procesada', 'EUR', 1013.250000, 'eur_bcv', 'contado', NULL, NULL, 'CIUDAD ALIANZA', NULL),
(162, 'PED-000162', 11, NULL, NULL, '2026-12-07 04:00:00', NULL, NULL, 24.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 24.00, 'Nota cliente: rtyrtyrt | Teléfono contacto: 04144979139', NULL, NULL, '2026-12-07 13:45:47', NULL, NULL, '2026-12-07 13:45:47', 0, 'Local', NULL, NULL, NULL, 'procesada', 'USDT', 1076.300000, 'usdt', 'contado', NULL, NULL, 'yrtyrty', NULL),
(163, 'PED-000163', 12, NULL, NULL, '2026-12-07 04:00:00', NULL, NULL, 72.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 72.00, 'Nota cliente: compra pendiente | Teléfono contacto: 04144979139', NULL, NULL, '2026-12-07 13:55:15', NULL, NULL, '2026-12-07 13:55:15', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1013.250000, 'eur_bcv', 'contado', NULL, NULL, 'c alianza', NULL),
(164, 'PED-000164', 12, NULL, NULL, '2026-12-07 04:00:00', NULL, NULL, 108.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 108.00, 'Nota cliente: dfgdfgdf | Teléfono contacto: 04144979139', NULL, NULL, '2026-12-07 14:39:06', NULL, NULL, '2026-12-07 14:39:06', 1, 'Delivery Pago', NULL, NULL, NULL, 'procesada', 'EUR', 1013.250000, 'eur_bcv', 'contado', NULL, NULL, 'gdfgdfgdf', NULL),
(165, 'PED-000165', 19, NULL, NULL, '2026-12-07 04:00:00', NULL, NULL, 60.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 60.00, 'Nota cliente: maria diaz | Teléfono contacto: 04144979139', NULL, NULL, '2026-12-07 14:47:14', NULL, NULL, '2026-12-07 14:47:14', 1, 'Delivery Pago', NULL, NULL, NULL, 'procesada', 'USDT', 1076.300000, 'usdt', 'contado', NULL, NULL, 'tinaquillo', NULL),
(166, 'PED-NOTIF-1796669882', 20, 'FAC-NOTIF-1796669882', NULL, '2026-12-07 18:58:02', NULL, NULL, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 120.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 'Local', NULL, NULL, NULL, 'procesada', 'USD', 100.000000, 'usd_bcv', 'contado', NULL, NULL, NULL, NULL),
(167, 'PED-000167', 19, NULL, NULL, '2026-12-07 04:00:00', NULL, NULL, 48.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 48.00, 'Nota cliente: fsdfsd | Teléfono contacto: 04144979139', NULL, NULL, '2026-12-07 15:01:04', NULL, NULL, '2026-12-07 15:01:04', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1013.250000, 'eur_bcv', 'contado', NULL, NULL, 'dfsdf', NULL),
(168, 'PED-000168', 12, NULL, NULL, '2026-12-07 04:00:00', NULL, NULL, 12.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 12.00, 'Nota cliente: Jdjejjej | Teléfono contacto: 04144979139', NULL, NULL, '2026-12-07 15:35:40', NULL, NULL, '2026-12-07 15:35:40', 1, 'Delivery Pago', NULL, NULL, NULL, 'procesada', 'EUR', 1013.250000, 'eur_bcv', 'contado', NULL, NULL, '123', NULL),
(170, 'PED-000169', 21, NULL, NULL, '2026-12-07 04:00:00', NULL, NULL, 24.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 24.00, 'Nota cliente: fgh | Teléfono contacto: 04144979139', NULL, NULL, '2026-12-07 16:06:19', NULL, NULL, '2026-12-07 16:06:19', 0, 'Local', NULL, NULL, NULL, 'procesada', 'USD', 936.350000, 'usd_bcv', 'contado', NULL, NULL, 'hfghf', NULL),
(171, 'PED-000171', 21, NULL, NULL, '2026-12-07 04:00:00', NULL, NULL, 36.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 36.00, 'Nota cliente: sdfsd | Teléfono contacto: 04144979139', NULL, NULL, '2026-12-07 16:16:21', NULL, NULL, '2026-12-07 16:16:21', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1013.250000, 'eur_bcv', 'contado', NULL, NULL, 'fdfsd', NULL),
(172, 'PED-000172', 21, NULL, NULL, '2026-12-07 04:00:00', NULL, NULL, 36.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 36.00, 'Nota cliente: dfgdfg | Teléfono contacto: 04144979139', NULL, NULL, '2026-12-07 16:31:55', NULL, NULL, '2026-12-07 16:31:55', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1013.250000, 'eur_bcv', 'contado', NULL, NULL, 'ddgfgdsfgd', NULL);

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
(80, 157, NULL, 'combo', 27, NULL, NULL, 1, 0.00, 11.00, 0.00, 11.00, NULL, NULL, '2026-12-07 01:07:34', '2026-12-07 01:07:34'),
(81, 158, 502, 'producto', NULL, 1, 109, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-07 12:30:58', '2026-12-07 12:30:58'),
(82, 159, 504, 'producto', NULL, 1, 1, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-07 16:57:50', '2026-12-07 16:57:50'),
(83, 159, 503, 'producto', NULL, 1, 1, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-07 16:57:50', '2026-12-07 16:57:50'),
(84, 159, 502, 'producto', NULL, 1, 109, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-07 16:57:50', '2026-12-07 16:57:50'),
(86, 161, 502, 'producto', NULL, 1, 109, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-07 17:40:29', '2026-12-07 17:40:29'),
(87, 162, 504, 'producto', NULL, 1, 1, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-07 17:45:47', '2026-12-07 17:45:47'),
(88, 162, 503, 'producto', NULL, 1, 1, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-07 17:45:47', '2026-12-07 17:45:47'),
(89, 163, 504, 'producto', NULL, 1, 1, 3, 6.00, 12.00, 0.00, 36.00, NULL, NULL, '2026-12-07 17:55:15', '2026-12-07 17:55:15'),
(90, 163, 503, 'producto', NULL, 1, 1, 2, 6.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-07 17:55:15', '2026-12-07 17:55:15'),
(91, 163, 502, 'producto', NULL, 1, 109, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-07 17:55:15', '2026-12-07 17:55:15'),
(92, 164, 504, 'producto', NULL, 1, 1, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-07 18:39:06', '2026-12-07 18:39:06'),
(93, 164, 503, 'producto', NULL, 1, 1, 3, 6.00, 12.00, 0.00, 36.00, NULL, NULL, '2026-12-07 18:39:06', '2026-12-07 18:39:06'),
(94, 164, 502, 'producto', NULL, 1, 109, 5, 6.00, 12.00, 0.00, 60.00, NULL, NULL, '2026-12-07 18:39:06', '2026-12-07 18:39:06'),
(95, 165, 504, 'producto', NULL, 1, 1, 5, 6.00, 12.00, 0.00, 60.00, NULL, NULL, '2026-12-07 18:47:14', '2026-12-07 18:47:14'),
(96, 167, 502, 'producto', NULL, 1, 109, 4, 6.00, 12.00, 0.00, 48.00, NULL, NULL, '2026-12-07 19:01:04', '2026-12-07 19:01:04'),
(97, 168, 504, 'producto', NULL, 1, 1, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-07 19:35:40', '2026-12-07 19:35:40'),
(99, 170, 504, 'producto', NULL, 1, 1, 2, 6.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-07 20:06:19', '2026-12-07 20:06:19'),
(100, 171, 504, 'producto', NULL, 1, 1, 3, 6.00, 12.00, 0.00, 36.00, NULL, NULL, '2026-12-07 20:16:21', '2026-12-07 20:16:21'),
(101, 172, 503, 'producto', NULL, 1, 1, 2, 6.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-07 20:31:55', '2026-12-07 20:31:55'),
(102, 172, 502, 'producto', NULL, 1, 109, 1, 6.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-07 20:31:55', '2026-12-07 20:31:55');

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
(549, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 003', 'Producto de prueba generado automáticamente (003).', 'P-DEMO-003', 'P-DEMO-003', NULL, NULL, NULL, '3', 40.99, 65.58, 62.30, 77, 50, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(550, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 004', 'Producto de prueba generado automáticamente (004).', 'P-DEMO-004', 'P-DEMO-004', NULL, NULL, NULL, '3', 45.99, 73.58, 69.90, 15, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(551, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 005', 'Producto de prueba generado automáticamente (005).', 'P-DEMO-005', 'P-DEMO-005', NULL, NULL, NULL, '4', 38.99, 62.38, 59.26, 42, 29, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(552, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 006', 'Producto de prueba generado automáticamente (006).', 'P-DEMO-006', 'P-DEMO-006', NULL, NULL, NULL, '4', 38.99, 62.38, 59.26, 31, 12, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(553, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 007', 'Producto de prueba generado automáticamente (007).', 'P-DEMO-007', 'P-DEMO-007', NULL, NULL, NULL, '3', 49.99, 79.98, 75.98, 59, 17, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(554, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 008', 'Producto de prueba generado automáticamente (008).', 'P-DEMO-008', 'P-DEMO-008', NULL, NULL, NULL, '3', 48.99, 78.38, 74.46, 80, 43, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(555, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 009', 'Producto de prueba generado automáticamente (009).', 'P-DEMO-009', 'P-DEMO-009', NULL, NULL, NULL, '5', 34.99, 55.98, 53.18, 73, 25, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(556, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 010', 'Producto de prueba generado automáticamente (010).', 'P-DEMO-010', 'P-DEMO-010', NULL, NULL, NULL, '3', 19.99, 31.98, 30.38, 69, 39, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(557, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 011', 'Producto de prueba generado automáticamente (011).', 'P-DEMO-011', 'P-DEMO-011', NULL, NULL, NULL, '4', 40.99, 65.58, 62.30, 103, 56, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(558, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 012', 'Producto de prueba generado automáticamente (012).', 'P-DEMO-012', 'P-DEMO-012', NULL, NULL, NULL, '3', 13.99, 22.38, 21.26, 43, 27, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(559, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 013', 'Producto de prueba generado automáticamente (013).', 'P-DEMO-013', 'P-DEMO-013', NULL, NULL, NULL, '3', 41.99, 67.18, 63.82, 50, 22, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(560, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 014', 'Producto de prueba generado automáticamente (014).', 'P-DEMO-014', 'P-DEMO-014', NULL, NULL, NULL, '4', 6.99, 11.18, 10.62, 43, 27, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(561, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 015', 'Producto de prueba generado automáticamente (015).', 'P-DEMO-015', 'P-DEMO-015', NULL, NULL, NULL, '5', 33.99, 54.38, 51.66, 24, 17, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(562, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 016', 'Producto de prueba generado automáticamente (016).', 'P-DEMO-016', 'P-DEMO-016', NULL, NULL, NULL, '3', 7.99, 12.78, 12.14, 42, 23, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(563, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 017', 'Producto de prueba generado automáticamente (017).', 'P-DEMO-017', 'P-DEMO-017', NULL, NULL, NULL, '3', 43.99, 70.38, 66.86, 15, 8, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(564, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 018', 'Producto de prueba generado automáticamente (018).', 'P-DEMO-018', 'P-DEMO-018', NULL, NULL, NULL, '3', 43.99, 70.38, 66.86, 141, 65, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(565, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 019', 'Producto de prueba generado automáticamente (019).', 'P-DEMO-019', 'P-DEMO-019', NULL, NULL, NULL, '3', 50.99, 81.58, 77.50, 51, 42, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(566, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 020', 'Producto de prueba generado automáticamente (020).', 'P-DEMO-020', 'P-DEMO-020', NULL, NULL, NULL, '4', 43.99, 70.38, 66.86, 10, 8, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(567, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 021', 'Producto de prueba generado automáticamente (021).', 'P-DEMO-021', 'P-DEMO-021', NULL, NULL, NULL, '5', 10.99, 17.58, 16.70, 57, 49, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(568, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 022', 'Producto de prueba generado automáticamente (022).', 'P-DEMO-022', 'P-DEMO-022', NULL, NULL, NULL, '3', 38.99, 62.38, 59.26, 148, 88, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(569, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 023', 'Producto de prueba generado automáticamente (023).', 'P-DEMO-023', 'P-DEMO-023', NULL, NULL, NULL, '4', 6.99, 11.18, 10.62, 57, 46, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(570, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 024', 'Producto de prueba generado automáticamente (024).', 'P-DEMO-024', 'P-DEMO-024', NULL, NULL, NULL, '5', 11.99, 19.18, 18.22, 68, 11, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(571, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 025', 'Producto de prueba generado automáticamente (025).', 'P-DEMO-025', 'P-DEMO-025', NULL, NULL, NULL, '4', 8.99, 14.38, 13.66, 34, 29, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(572, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 026', 'Producto de prueba generado automáticamente (026).', 'P-DEMO-026', 'P-DEMO-026', NULL, NULL, NULL, '4', 46.99, 75.18, 71.42, 34, 23, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(573, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 027', 'Producto de prueba generado automáticamente (027).', 'P-DEMO-027', 'P-DEMO-027', NULL, NULL, NULL, '4', 12.99, 20.78, 19.74, 33, 1, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(574, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 028', 'Producto de prueba generado automáticamente (028).', 'P-DEMO-028', 'P-DEMO-028', NULL, NULL, NULL, '5', 44.99, 71.98, 68.38, 14, 10, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(575, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 029', 'Producto de prueba generado automáticamente (029).', 'P-DEMO-029', 'P-DEMO-029', NULL, NULL, NULL, '5', 7.99, 12.78, 12.14, 59, 40, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(576, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 030', 'Producto de prueba generado automáticamente (030).', 'P-DEMO-030', 'P-DEMO-030', NULL, NULL, NULL, '5', 12.99, 20.78, 19.74, 122, 74, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(577, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 031', 'Producto de prueba generado automáticamente (031).', 'P-DEMO-031', 'P-DEMO-031', NULL, NULL, NULL, '3', 36.99, 59.18, 56.22, 6, 0, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(578, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 032', 'Producto de prueba generado automáticamente (032).', 'P-DEMO-032', 'P-DEMO-032', NULL, NULL, NULL, '5', 28.99, 46.38, 44.06, 77, 53, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(579, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 033', 'Producto de prueba generado automáticamente (033).', 'P-DEMO-033', 'P-DEMO-033', NULL, NULL, NULL, '4', 6.99, 11.18, 10.62, 39, 16, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(580, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 034', 'Producto de prueba generado automáticamente (034).', 'P-DEMO-034', 'P-DEMO-034', NULL, NULL, NULL, '5', 49.99, 79.98, 75.98, 59, 56, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(581, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 035', 'Producto de prueba generado automáticamente (035).', 'P-DEMO-035', 'P-DEMO-035', NULL, NULL, NULL, '4', 25.99, 41.58, 39.50, 90, 49, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(582, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 036', 'Producto de prueba generado automáticamente (036).', 'P-DEMO-036', 'P-DEMO-036', NULL, NULL, NULL, '5', 44.99, 71.98, 68.38, 21, 11, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(583, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 037', 'Producto de prueba generado automáticamente (037).', 'P-DEMO-037', 'P-DEMO-037', NULL, NULL, NULL, '4', 16.99, 27.18, 25.82, 115, 97, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(584, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 038', 'Producto de prueba generado automáticamente (038).', 'P-DEMO-038', 'P-DEMO-038', NULL, NULL, NULL, '5', 45.99, 73.58, 69.90, 54, 39, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(585, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 039', 'Producto de prueba generado automáticamente (039).', 'P-DEMO-039', 'P-DEMO-039', NULL, NULL, NULL, '3', 38.99, 62.38, 59.26, 22, 3, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(586, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 040', 'Producto de prueba generado automáticamente (040).', 'P-DEMO-040', 'P-DEMO-040', NULL, NULL, NULL, '5', 44.99, 71.98, 68.38, 43, 23, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(587, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 041', 'Producto de prueba generado automáticamente (041).', 'P-DEMO-041', 'P-DEMO-041', NULL, NULL, NULL, '5', 47.99, 76.78, 72.94, 149, 37, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(588, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 042', 'Producto de prueba generado automáticamente (042).', 'P-DEMO-042', 'P-DEMO-042', NULL, NULL, NULL, '4', 47.99, 76.78, 72.94, 58, 48, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(589, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 043', 'Producto de prueba generado automáticamente (043).', 'P-DEMO-043', 'P-DEMO-043', NULL, NULL, NULL, '3', 22.99, 36.78, 34.94, 113, 38, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(590, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 044', 'Producto de prueba generado automáticamente (044).', 'P-DEMO-044', 'P-DEMO-044', NULL, NULL, NULL, '3', 40.99, 65.58, 62.30, 95, 52, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(591, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 045', 'Producto de prueba generado automáticamente (045).', 'P-DEMO-045', 'P-DEMO-045', NULL, NULL, NULL, '5', 44.99, 71.98, 68.38, 45, 8, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(592, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 046', 'Producto de prueba generado automáticamente (046).', 'P-DEMO-046', 'P-DEMO-046', NULL, NULL, NULL, '3', 28.99, 46.38, 44.06, 54, 13, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(593, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 047', 'Producto de prueba generado automáticamente (047).', 'P-DEMO-047', 'P-DEMO-047', NULL, NULL, NULL, '5', 36.99, 59.18, 56.22, 14, 8, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(594, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 048', 'Producto de prueba generado automáticamente (048).', 'P-DEMO-048', 'P-DEMO-048', NULL, NULL, NULL, '3', 11.99, 19.18, 18.22, 25, 7, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(595, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 049', 'Producto de prueba generado automáticamente (049).', 'P-DEMO-049', 'P-DEMO-049', NULL, NULL, NULL, '5', 44.99, 71.98, 68.38, 107, 60, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(596, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 050', 'Producto de prueba generado automáticamente (050).', 'P-DEMO-050', 'P-DEMO-050', NULL, NULL, NULL, '5', 17.99, 28.78, 27.34, 87, 56, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(597, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 051', 'Producto de prueba generado automáticamente (051).', 'P-DEMO-051', 'P-DEMO-051', NULL, NULL, NULL, '4', 22.99, 36.78, 34.94, 63, 11, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(598, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 052', 'Producto de prueba generado automáticamente (052).', 'P-DEMO-052', 'P-DEMO-052', NULL, NULL, NULL, '3', 17.99, 28.78, 27.34, 72, 28, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(599, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 053', 'Producto de prueba generado automáticamente (053).', 'P-DEMO-053', 'P-DEMO-053', NULL, NULL, NULL, '4', 37.99, 60.78, 57.74, 40, 29, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(600, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 054', 'Producto de prueba generado automáticamente (054).', 'P-DEMO-054', 'P-DEMO-054', NULL, NULL, NULL, '4', 6.99, 11.18, 10.62, 9, 8, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(601, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 055', 'Producto de prueba generado automáticamente (055).', 'P-DEMO-055', 'P-DEMO-055', NULL, NULL, NULL, '4', 35.99, 57.58, 54.70, 60, 59, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(602, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 056', 'Producto de prueba generado automáticamente (056).', 'P-DEMO-056', 'P-DEMO-056', NULL, NULL, NULL, '5', 28.99, 46.38, 44.06, 108, 19, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(603, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 057', 'Producto de prueba generado automáticamente (057).', 'P-DEMO-057', 'P-DEMO-057', NULL, NULL, NULL, '5', 25.99, 41.58, 39.50, 47, 7, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(604, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 058', 'Producto de prueba generado automáticamente (058).', 'P-DEMO-058', 'P-DEMO-058', NULL, NULL, NULL, '5', 33.99, 54.38, 51.66, 27, 2, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(605, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 059', 'Producto de prueba generado automáticamente (059).', 'P-DEMO-059', 'P-DEMO-059', NULL, NULL, NULL, '5', 41.99, 67.18, 63.82, 25, 19, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(606, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 060', 'Producto de prueba generado automáticamente (060).', 'P-DEMO-060', 'P-DEMO-060', NULL, NULL, NULL, '5', 39.99, 63.98, 60.78, 54, 5, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(607, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 061', 'Producto de prueba generado automáticamente (061).', 'P-DEMO-061', 'P-DEMO-061', NULL, NULL, NULL, '4', 44.99, 71.98, 68.38, 18, 15, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(608, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 062', 'Producto de prueba generado automáticamente (062).', 'P-DEMO-062', 'P-DEMO-062', NULL, NULL, NULL, '4', 24.99, 39.98, 37.98, 20, 2, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(609, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 063', 'Producto de prueba generado automáticamente (063).', 'P-DEMO-063', 'P-DEMO-063', NULL, NULL, NULL, '4', 31.99, 51.18, 48.62, 61, 47, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(610, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 064', 'Producto de prueba generado automáticamente (064).', 'P-DEMO-064', 'P-DEMO-064', NULL, NULL, NULL, '3', 14.99, 23.98, 22.78, 90, 9, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(611, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 065', 'Producto de prueba generado automáticamente (065).', 'P-DEMO-065', 'P-DEMO-065', NULL, NULL, NULL, '4', 41.99, 67.18, 63.82, 26, 7, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(612, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 066', 'Producto de prueba generado automáticamente (066).', 'P-DEMO-066', 'P-DEMO-066', NULL, NULL, NULL, '4', 46.99, 75.18, 71.42, 123, 47, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(613, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 067', 'Producto de prueba generado automáticamente (067).', 'P-DEMO-067', 'P-DEMO-067', NULL, NULL, NULL, '3', 44.99, 71.98, 68.38, 69, 34, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(614, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 068', 'Producto de prueba generado automáticamente (068).', 'P-DEMO-068', 'P-DEMO-068', NULL, NULL, NULL, '4', 15.99, 25.58, 24.30, 60, 29, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(615, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 069', 'Producto de prueba generado automáticamente (069).', 'P-DEMO-069', 'P-DEMO-069', NULL, NULL, NULL, '3', 17.99, 28.78, 27.34, 47, 34, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(616, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 070', 'Producto de prueba generado automáticamente (070).', 'P-DEMO-070', 'P-DEMO-070', NULL, NULL, NULL, '3', 34.99, 55.98, 53.18, 1, 1, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(617, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 071', 'Producto de prueba generado automáticamente (071).', 'P-DEMO-071', 'P-DEMO-071', NULL, NULL, NULL, '5', 32.99, 52.78, 50.14, 1, 1, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(618, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 072', 'Producto de prueba generado automáticamente (072).', 'P-DEMO-072', 'P-DEMO-072', NULL, NULL, NULL, '3', 31.99, 51.18, 48.62, 73, 25, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(619, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 073', 'Producto de prueba generado automáticamente (073).', 'P-DEMO-073', 'P-DEMO-073', NULL, NULL, NULL, '5', 41.99, 67.18, 63.82, 71, 24, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(620, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 074', 'Producto de prueba generado automáticamente (074).', 'P-DEMO-074', 'P-DEMO-074', NULL, NULL, NULL, '4', 29.99, 47.98, 45.58, 118, 63, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(621, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 075', 'Producto de prueba generado automáticamente (075).', 'P-DEMO-075', 'P-DEMO-075', NULL, NULL, NULL, '3', 11.99, 19.18, 18.22, 63, 45, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(622, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 076', 'Producto de prueba generado automáticamente (076).', 'P-DEMO-076', 'P-DEMO-076', NULL, NULL, NULL, '3', 37.99, 60.78, 57.74, 93, 21, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(623, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 077', 'Producto de prueba generado automáticamente (077).', 'P-DEMO-077', 'P-DEMO-077', NULL, NULL, NULL, '5', 41.99, 67.18, 63.82, 31, 2, 1, 100, 'UND', NULL, '2026-12-06 15:21:59', '2026-12-07 13:43:00'),
(624, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 078', 'Producto de prueba generado automáticamente (078).', 'P-DEMO-078', 'P-DEMO-078', NULL, NULL, NULL, '3', 32.99, 52.78, 50.14, 111, 76, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(625, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 079', 'Producto de prueba generado automáticamente (079).', 'P-DEMO-079', 'P-DEMO-079', NULL, NULL, NULL, '4', 26.99, 43.18, 41.02, 135, 70, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(626, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 080', 'Producto de prueba generado automáticamente (080).', 'P-DEMO-080', 'P-DEMO-080', NULL, NULL, NULL, '4', 36.99, 59.18, 56.22, 40, 39, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(627, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 081', 'Producto de prueba generado automáticamente (081).', 'P-DEMO-081', 'P-DEMO-081', NULL, NULL, NULL, '3', 10.99, 17.58, 16.70, 30, 1, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(628, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 082', 'Producto de prueba generado automáticamente (082).', 'P-DEMO-082', 'P-DEMO-082', NULL, NULL, NULL, '5', 42.99, 68.78, 65.34, 19, 5, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(629, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 083', 'Producto de prueba generado automáticamente (083).', 'P-DEMO-083', 'P-DEMO-083', NULL, NULL, NULL, '4', 12.99, 20.78, 19.74, 62, 42, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(630, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 084', 'Producto de prueba generado automáticamente (084).', 'P-DEMO-084', 'P-DEMO-084', NULL, NULL, NULL, '5', 25.99, 41.58, 39.50, 78, 26, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(631, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 085', 'Producto de prueba generado automáticamente (085).', 'P-DEMO-085', 'P-DEMO-085', NULL, NULL, NULL, '5', 37.99, 60.78, 57.74, 57, 42, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(632, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 086', 'Producto de prueba generado automáticamente (086).', 'P-DEMO-086', 'P-DEMO-086', NULL, NULL, NULL, '3', 38.99, 62.38, 59.26, 59, 24, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(633, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 087', 'Producto de prueba generado automáticamente (087).', 'P-DEMO-087', 'P-DEMO-087', NULL, NULL, NULL, '4', 7.99, 12.78, 12.14, 95, 42, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(634, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 088', 'Producto de prueba generado automáticamente (088).', 'P-DEMO-088', 'P-DEMO-088', NULL, NULL, NULL, '4', 15.99, 25.58, 24.30, 110, 38, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(635, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 089', 'Producto de prueba generado automáticamente (089).', 'P-DEMO-089', 'P-DEMO-089', NULL, NULL, NULL, '5', 5.99, 9.58, 9.10, 70, 54, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(636, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 090', 'Producto de prueba generado automáticamente (090).', 'P-DEMO-090', 'P-DEMO-090', NULL, NULL, NULL, '4', 48.99, 78.38, 74.46, 17, 2, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(637, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 091', 'Producto de prueba generado automáticamente (091).', 'P-DEMO-091', 'P-DEMO-091', NULL, NULL, NULL, '3', 13.99, 22.38, 21.26, 3, 1, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(638, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 092', 'Producto de prueba generado automáticamente (092).', 'P-DEMO-092', 'P-DEMO-092', NULL, NULL, NULL, '4', 9.99, 15.98, 15.18, 116, 83, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(639, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 093', 'Producto de prueba generado automáticamente (093).', 'P-DEMO-093', 'P-DEMO-093', NULL, NULL, NULL, '4', 21.99, 35.18, 33.42, 50, 17, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(640, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 094', 'Producto de prueba generado automáticamente (094).', 'P-DEMO-094', 'P-DEMO-094', NULL, NULL, NULL, '4', 43.99, 70.38, 66.86, 79, 53, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(641, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 095', 'Producto de prueba generado automáticamente (095).', 'P-DEMO-095', 'P-DEMO-095', NULL, NULL, NULL, '5', 48.99, 78.38, 74.46, 107, 53, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(642, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 096', 'Producto de prueba generado automáticamente (096).', 'P-DEMO-096', 'P-DEMO-096', NULL, NULL, NULL, '5', 46.99, 75.18, 71.42, 88, 56, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(643, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 097', 'Producto de prueba generado automáticamente (097).', 'P-DEMO-097', 'P-DEMO-097', NULL, NULL, NULL, '5', 23.99, 38.38, 36.46, 81, 28, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(644, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 098', 'Producto de prueba generado automáticamente (098).', 'P-DEMO-098', 'P-DEMO-098', NULL, NULL, NULL, '4', 26.99, 43.18, 41.02, 30, 11, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(645, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 099', 'Producto de prueba generado automáticamente (099).', 'P-DEMO-099', 'P-DEMO-099', NULL, NULL, NULL, '3', 29.99, 47.98, 45.58, 115, 38, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00'),
(646, NULL, 1, 1, 8, 34, 1, 2, 1, 1, 1, 'Producto Demo 100', 'Producto de prueba generado automáticamente (100).', 'P-DEMO-100', 'P-DEMO-100', NULL, NULL, NULL, '5', 45.99, 73.58, 69.90, 27, 9, 1, 100, 'UND', NULL, '2026-12-06 15:22:00', '2026-12-07 13:43:00');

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
(626, 557, 34, 'UNK-P-DEMO-011', 112, 0, NULL, 1, '2026-12-07 00:11:38', '2026-12-07 00:11:38'),
(627, 558, 1, 'ALM01-P-DEMO-003-D558', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(628, 559, 1, 'ALM01-P-DEMO-003-D559', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(629, 560, 1, 'ALM01-P-DEMO-004-D560', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(630, 561, 1, 'ALM01-P-DEMO-004-D561', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(631, 562, 1, 'ALM01-P-DEMO-005-D562', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(632, 563, 1, 'ALM01-P-DEMO-005-D563', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(633, 564, 1, 'ALM01-P-DEMO-006-D564', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(634, 565, 1, 'ALM01-P-DEMO-006-D565', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(635, 566, 1, 'ALM01-P-DEMO-007-D566', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(636, 567, 1, 'ALM01-P-DEMO-008-D567', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(637, 568, 1, 'ALM01-P-DEMO-008-D568', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(638, 569, 1, 'ALM01-P-DEMO-009-D569', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(639, 570, 1, 'ALM01-P-DEMO-009-D570', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(640, 571, 1, 'ALM01-P-DEMO-009-D571', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(641, 572, 1, 'ALM01-P-DEMO-010-D572', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(642, 573, 1, 'ALM01-P-DEMO-010-D573', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(643, 574, 1, 'ALM01-P-DEMO-011-D574', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(644, 575, 1, 'ALM01-P-DEMO-011-D575', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(645, 576, 1, 'ALM01-P-DEMO-011-D576', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(646, 577, 1, 'ALM01-P-DEMO-012-D577', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(647, 578, 1, 'ALM01-P-DEMO-012-D578', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(648, 579, 1, 'ALM01-P-DEMO-012-D579', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(649, 580, 1, 'ALM01-P-DEMO-013-D580', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(650, 581, 1, 'ALM01-P-DEMO-013-D581', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(651, 582, 1, 'ALM01-P-DEMO-014-D582', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(652, 583, 1, 'ALM01-P-DEMO-014-D583', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(653, 584, 1, 'ALM01-P-DEMO-015-D584', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(654, 585, 1, 'ALM01-P-DEMO-015-D585', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(655, 586, 1, 'ALM01-P-DEMO-016-D586', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(656, 587, 1, 'ALM01-P-DEMO-016-D587', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(657, 588, 1, 'ALM01-P-DEMO-017-D588', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(658, 589, 1, 'ALM01-P-DEMO-018-D589', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(659, 590, 1, 'ALM01-P-DEMO-018-D590', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(660, 591, 1, 'ALM01-P-DEMO-018-D591', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(661, 592, 1, 'ALM01-P-DEMO-019-D592', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(662, 593, 1, 'ALM01-P-DEMO-020-D593', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(663, 594, 1, 'ALM01-P-DEMO-020-D594', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(664, 595, 1, 'ALM01-P-DEMO-020-D595', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(665, 596, 1, 'ALM01-P-DEMO-021-D596', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(666, 597, 1, 'ALM01-P-DEMO-021-D597', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(667, 598, 1, 'ALM01-P-DEMO-022-D598', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(668, 599, 1, 'ALM01-P-DEMO-022-D599', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(669, 600, 1, 'ALM01-P-DEMO-022-D600', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(670, 601, 1, 'ALM01-P-DEMO-023-D601', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(671, 602, 1, 'ALM01-P-DEMO-023-D602', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(672, 603, 1, 'ALM01-P-DEMO-024-D603', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(673, 604, 1, 'ALM01-P-DEMO-024-D604', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(674, 605, 1, 'ALM01-P-DEMO-025-D605', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(675, 606, 1, 'ALM01-P-DEMO-026-D606', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(676, 607, 1, 'ALM01-P-DEMO-027-D607', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(677, 608, 1, 'ALM01-P-DEMO-028-D608', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(678, 609, 1, 'ALM01-P-DEMO-028-D609', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(679, 610, 1, 'ALM01-P-DEMO-029-D610', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(680, 611, 1, 'ALM01-P-DEMO-029-D611', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(681, 612, 1, 'ALM01-P-DEMO-029-D612', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(682, 613, 1, 'ALM01-P-DEMO-030-D613', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(683, 614, 1, 'ALM01-P-DEMO-030-D614', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(684, 615, 1, 'ALM01-P-DEMO-030-D615', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(685, 616, 1, 'ALM01-P-DEMO-031-D616', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(686, 617, 1, 'ALM01-P-DEMO-031-D617', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(687, 618, 1, 'ALM01-P-DEMO-032-D618', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(688, 619, 1, 'ALM01-P-DEMO-032-D619', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(689, 620, 1, 'ALM01-P-DEMO-033-D620', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(690, 621, 1, 'ALM01-P-DEMO-034-D621', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(691, 622, 1, 'ALM01-P-DEMO-034-D622', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(692, 623, 1, 'ALM01-P-DEMO-035-D623', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(693, 624, 1, 'ALM01-P-DEMO-035-D624', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(694, 625, 1, 'ALM01-P-DEMO-035-D625', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(695, 626, 1, 'ALM01-P-DEMO-036-D626', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(696, 627, 1, 'ALM01-P-DEMO-037-D627', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(697, 628, 1, 'ALM01-P-DEMO-037-D628', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(698, 629, 1, 'ALM01-P-DEMO-037-D629', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(699, 630, 1, 'ALM01-P-DEMO-038-D630', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(700, 631, 1, 'ALM01-P-DEMO-038-D631', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(701, 632, 1, 'ALM01-P-DEMO-039-D632', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(702, 633, 1, 'ALM01-P-DEMO-040-D633', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(703, 634, 1, 'ALM01-P-DEMO-040-D634', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(704, 635, 1, 'ALM01-P-DEMO-040-D635', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(705, 636, 1, 'ALM01-P-DEMO-041-D636', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(706, 637, 1, 'ALM01-P-DEMO-041-D637', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(707, 638, 1, 'ALM01-P-DEMO-041-D638', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(708, 639, 1, 'ALM01-P-DEMO-042-D639', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(709, 640, 1, 'ALM01-P-DEMO-043-D640', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(710, 641, 1, 'ALM01-P-DEMO-043-D641', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(711, 642, 1, 'ALM01-P-DEMO-043-D642', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(712, 643, 1, 'ALM01-P-DEMO-044-D643', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(713, 644, 1, 'ALM01-P-DEMO-044-D644', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(714, 645, 1, 'ALM01-P-DEMO-045-D645', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(715, 646, 1, 'ALM01-P-DEMO-046-D646', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(716, 647, 1, 'ALM01-P-DEMO-046-D647', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(717, 648, 1, 'ALM01-P-DEMO-047-D648', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(718, 649, 1, 'ALM01-P-DEMO-048-D649', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(719, 650, 1, 'ALM01-P-DEMO-049-D650', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(720, 651, 1, 'ALM01-P-DEMO-049-D651', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(721, 652, 1, 'ALM01-P-DEMO-049-D652', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(722, 653, 1, 'ALM01-P-DEMO-050-D653', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(723, 654, 1, 'ALM01-P-DEMO-050-D654', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(724, 655, 1, 'ALM01-P-DEMO-051-D655', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(725, 656, 1, 'ALM01-P-DEMO-051-D656', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(726, 657, 1, 'ALM01-P-DEMO-051-D657', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(727, 658, 1, 'ALM01-P-DEMO-052-D658', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(728, 659, 1, 'ALM01-P-DEMO-052-D659', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(729, 660, 1, 'ALM01-P-DEMO-052-D660', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(730, 661, 1, 'ALM01-P-DEMO-053-D661', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(731, 662, 1, 'ALM01-P-DEMO-054-D662', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(732, 663, 1, 'ALM01-P-DEMO-054-D663', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(733, 664, 1, 'ALM01-P-DEMO-055-D664', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(734, 665, 1, 'ALM01-P-DEMO-056-D665', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(735, 666, 1, 'ALM01-P-DEMO-056-D666', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(736, 667, 1, 'ALM01-P-DEMO-056-D667', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(737, 668, 1, 'ALM01-P-DEMO-057-D668', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(738, 669, 1, 'ALM01-P-DEMO-058-D669', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(739, 670, 1, 'ALM01-P-DEMO-059-D670', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(740, 671, 1, 'ALM01-P-DEMO-060-D671', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(741, 672, 1, 'ALM01-P-DEMO-061-D672', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(742, 673, 1, 'ALM01-P-DEMO-062-D673', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(743, 674, 1, 'ALM01-P-DEMO-063-D674', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(744, 675, 1, 'ALM01-P-DEMO-063-D675', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(745, 676, 1, 'ALM01-P-DEMO-064-D676', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(746, 677, 1, 'ALM01-P-DEMO-064-D677', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(747, 678, 1, 'ALM01-P-DEMO-065-D678', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(748, 679, 1, 'ALM01-P-DEMO-066-D679', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(749, 680, 1, 'ALM01-P-DEMO-066-D680', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(750, 681, 1, 'ALM01-P-DEMO-066-D681', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(751, 682, 1, 'ALM01-P-DEMO-067-D682', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(752, 683, 1, 'ALM01-P-DEMO-067-D683', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(753, 684, 1, 'ALM01-P-DEMO-067-D684', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(754, 685, 1, 'ALM01-P-DEMO-068-D685', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(755, 686, 1, 'ALM01-P-DEMO-069-D686', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(756, 687, 1, 'ALM01-P-DEMO-069-D687', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(757, 688, 1, 'ALM01-P-DEMO-070-D688', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(758, 689, 1, 'ALM01-P-DEMO-071-D689', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(759, 690, 1, 'ALM01-P-DEMO-072-D690', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(760, 691, 1, 'ALM01-P-DEMO-072-D691', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(761, 692, 1, 'ALM01-P-DEMO-072-D692', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(762, 693, 1, 'ALM01-P-DEMO-073-D693', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(763, 694, 1, 'ALM01-P-DEMO-073-D694', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(764, 695, 1, 'ALM01-P-DEMO-074-D695', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(765, 696, 1, 'ALM01-P-DEMO-074-D696', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(766, 697, 1, 'ALM01-P-DEMO-074-D697', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(767, 698, 1, 'ALM01-P-DEMO-075-D698', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(768, 699, 1, 'ALM01-P-DEMO-075-D699', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(769, 700, 1, 'ALM01-P-DEMO-075-D700', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(770, 701, 1, 'ALM01-P-DEMO-076-D701', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(771, 702, 1, 'ALM01-P-DEMO-076-D702', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(772, 703, 1, 'ALM01-P-DEMO-077-D703', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(773, 704, 1, 'ALM01-P-DEMO-078-D704', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(774, 705, 1, 'ALM01-P-DEMO-078-D705', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(775, 706, 1, 'ALM01-P-DEMO-079-D706', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(776, 707, 1, 'ALM01-P-DEMO-079-D707', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(777, 708, 1, 'ALM01-P-DEMO-079-D708', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(778, 709, 1, 'ALM01-P-DEMO-080-D709', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(779, 710, 1, 'ALM01-P-DEMO-080-D710', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(780, 711, 1, 'ALM01-P-DEMO-081-D711', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(781, 712, 1, 'ALM01-P-DEMO-082-D712', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(782, 713, 1, 'ALM01-P-DEMO-083-D713', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(783, 714, 1, 'ALM01-P-DEMO-083-D714', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(784, 715, 1, 'ALM01-P-DEMO-083-D715', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(785, 716, 1, 'ALM01-P-DEMO-084-D716', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(786, 717, 1, 'ALM01-P-DEMO-084-D717', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(787, 718, 1, 'ALM01-P-DEMO-084-D718', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(788, 719, 1, 'ALM01-P-DEMO-085-D719', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(789, 720, 1, 'ALM01-P-DEMO-086-D720', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(790, 721, 1, 'ALM01-P-DEMO-086-D721', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(791, 722, 1, 'ALM01-P-DEMO-087-D722', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(792, 723, 1, 'ALM01-P-DEMO-087-D723', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(793, 724, 1, 'ALM01-P-DEMO-088-D724', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(794, 725, 1, 'ALM01-P-DEMO-088-D725', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(795, 726, 1, 'ALM01-P-DEMO-088-D726', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(796, 727, 1, 'ALM01-P-DEMO-089-D727', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(797, 728, 1, 'ALM01-P-DEMO-089-D728', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(798, 729, 1, 'ALM01-P-DEMO-090-D729', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(799, 730, 1, 'ALM01-P-DEMO-091-D730', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(800, 731, 1, 'ALM01-P-DEMO-092-D731', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(801, 732, 1, 'ALM01-P-DEMO-092-D732', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(802, 733, 1, 'ALM01-P-DEMO-092-D733', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(803, 734, 1, 'ALM01-P-DEMO-093-D734', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(804, 735, 1, 'ALM01-P-DEMO-093-D735', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(805, 736, 1, 'ALM01-P-DEMO-094-D736', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(806, 737, 1, 'ALM01-P-DEMO-094-D737', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(807, 738, 1, 'ALM01-P-DEMO-094-D738', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(808, 739, 1, 'ALM01-P-DEMO-095-D739', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(809, 740, 1, 'ALM01-P-DEMO-095-D740', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(810, 741, 1, 'ALM01-P-DEMO-095-D741', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(811, 742, 1, 'ALM01-P-DEMO-096-D742', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(812, 743, 1, 'ALM01-P-DEMO-096-D743', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(813, 744, 1, 'ALM01-P-DEMO-096-D744', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(814, 745, 1, 'ALM01-P-DEMO-097-D745', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(815, 746, 1, 'ALM01-P-DEMO-097-D746', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(816, 747, 1, 'ALM01-P-DEMO-098-D747', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(817, 748, 1, 'ALM01-P-DEMO-098-D748', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(818, 749, 1, 'ALM01-P-DEMO-098-D749', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(819, 750, 1, 'ALM01-P-DEMO-099-D750', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(820, 751, 1, 'ALM01-P-DEMO-099-D751', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(821, 752, 1, 'ALM01-P-DEMO-099-D752', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(822, 753, 1, 'ALM01-P-DEMO-100-D753', 1, 0, NULL, 1, '2026-12-07 13:43:00', '2026-12-07 13:43:00');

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
(502, 495, 'TMP-A56E695B-1', 'P-00495-D502', NULL, 20, 3, 6.00, 12.00, 11.00, 9, 10, 1, 100, 1, NULL, '2026-12-04 17:56:50', '2026-12-07 20:31:55'),
(503, 495, 'TMP-8A744AF7-2', 'P-00495-D503', NULL, 13, 3, 6.00, 12.00, 11.00, 5, 10, 1, 100, 1, NULL, '2026-12-04 20:46:55', '2026-12-07 20:31:55'),
(504, 495, 'TMP-7F284360-3', 'P-00495-D504', NULL, 12, 3, 6.00, 12.00, 11.00, 0, 10, 1, 100, 1, NULL, '2026-12-04 20:47:48', '2026-12-07 20:16:21'),
(555, 547, 'TMP-77E38BB0-1', 'P-DEMO-001-D555', NULL, 21, 7, 10.99, 17.58, 16.70, 54, 0, 1, 100, 1, NULL, '2026-12-07 00:02:45', '2026-12-07 00:32:37'),
(556, 547, 'TMP-C38F5A30-2', 'P-DEMO-001-D556', NULL, 12, 7, 10.99, 17.58, 16.70, 18, 35, 1, 100, 1, NULL, '2026-12-07 00:05:30', '2026-12-07 00:32:37'),
(557, 548, 'TMP-E5CACA83-1', 'P-DEMO-002-D557', NULL, 15, 4, 30.99, 49.58, 47.10, 21, 0, 1, 100, 1, NULL, '2026-12-07 00:11:37', '2026-12-07 01:05:30'),
(558, 549, 'TMP-8B2D5872-1', 'P-DEMO-003-D5491', NULL, 5, 3, 40.99, 65.58, 62.30, 40, 22, 3, 67, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(559, 549, 'TMP-C44E6930-2', 'P-DEMO-003-D5492', NULL, 7, 6, 40.99, 65.58, 62.30, 37, 28, 2, 55, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(560, 550, 'TMP-C4B6C3A2-1', 'P-DEMO-004-D5501', NULL, 9, 9, 45.99, 73.58, 69.90, 14, 0, 5, 89, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(561, 550, 'TMP-D227AF4B-2', 'P-DEMO-004-D5502', NULL, 2, 14, 45.99, 73.58, 69.90, 1, 0, 5, 106, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(562, 551, 'TMP-C916E1F4-1', 'P-DEMO-005-D5511', NULL, 17, 6, 38.99, 62.38, 59.26, 30, 23, 5, 101, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(563, 551, 'TMP-17A29F27-2', 'P-DEMO-005-D5512', NULL, 17, 13, 38.99, 62.38, 59.26, 12, 6, 4, 148, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(564, 552, 'TMP-237D5C6B-1', 'P-DEMO-006-D5521', NULL, 18, 16, 38.99, 62.38, 59.26, 19, 3, 4, 96, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(565, 552, 'TMP-EB43CAF7-2', 'P-DEMO-006-D5522', NULL, 6, 2, 38.99, 62.38, 59.26, 12, 9, 1, 86, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(566, 553, 'TMP-27137B64-1', 'P-DEMO-007-D5531', NULL, 8, 10, 49.99, 79.98, 75.98, 59, 17, 2, 60, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(567, 554, 'TMP-902851B8-1', 'P-DEMO-008-D5541', NULL, 22, 7, 48.99, 78.38, 74.46, 50, 34, 1, 113, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(568, 554, 'TMP-38348590-2', 'P-DEMO-008-D5542', NULL, 15, 5, 48.99, 78.38, 74.46, 30, 9, 3, 87, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(569, 555, 'TMP-AC0627A1-1', 'P-DEMO-009-D5551', NULL, 22, 2, 34.99, 55.98, 53.18, 40, 13, 5, 118, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(570, 555, 'TMP-B7198D99-2', 'P-DEMO-009-D5552', NULL, 15, 9, 34.99, 55.98, 53.18, 17, 10, 2, 62, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(571, 555, 'TMP-48E64A8F-3', 'P-DEMO-009-D5553', NULL, 20, 11, 34.99, 55.98, 53.18, 16, 2, 2, 95, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(572, 556, 'TMP-98352658-1', 'P-DEMO-010-D5561', NULL, 24, 3, 19.99, 31.98, 30.38, 15, 4, 2, 117, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(573, 556, 'TMP-CDD45870-2', 'P-DEMO-010-D5562', NULL, 7, 4, 19.99, 31.98, 30.38, 54, 35, 2, 120, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(574, 557, 'TMP-AE8039A8-1', 'P-DEMO-011-D5571', NULL, 18, 16, 40.99, 65.58, 62.30, 6, 5, 5, 53, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(575, 557, 'TMP-B8358781-2', 'P-DEMO-011-D5572', NULL, 18, 15, 40.99, 65.58, 62.30, 56, 35, 5, 101, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(576, 557, 'TMP-0F6D2C36-3', 'P-DEMO-011-D5573', NULL, 14, 5, 40.99, 65.58, 62.30, 41, 16, 4, 60, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(577, 558, 'TMP-018EA991-1', 'P-DEMO-012-D5581', NULL, 12, 2, 13.99, 22.38, 21.26, 35, 23, 2, 109, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(578, 558, 'TMP-DC290DB0-2', 'P-DEMO-012-D5582', NULL, 19, 17, 13.99, 22.38, 21.26, 4, 0, 4, 129, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(579, 558, 'TMP-DA847F69-3', 'P-DEMO-012-D5583', NULL, 23, 6, 13.99, 22.38, 21.26, 4, 4, 3, 64, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(580, 559, 'TMP-55296A50-1', 'P-DEMO-013-D5591', NULL, 16, 2, 41.99, 67.18, 63.82, 31, 8, 5, 86, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(581, 559, 'TMP-70441535-2', 'P-DEMO-013-D5592', NULL, 23, 11, 41.99, 67.18, 63.82, 19, 14, 5, 116, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(582, 560, 'TMP-9A23F51B-1', 'P-DEMO-014-D5601', NULL, 25, 7, 6.99, 11.18, 10.62, 27, 23, 4, 62, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(583, 560, 'TMP-819364D4-2', 'P-DEMO-014-D5602', NULL, 22, 16, 6.99, 11.18, 10.62, 16, 4, 4, 57, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(584, 561, 'TMP-8F69E365-1', 'P-DEMO-015-D5611', NULL, 14, 10, 33.99, 54.38, 51.66, 12, 10, 3, 75, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(585, 561, 'TMP-31C2ABC0-2', 'P-DEMO-015-D5612', NULL, 25, 15, 33.99, 54.38, 51.66, 12, 7, 5, 146, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(586, 562, 'TMP-C21DFA49-1', 'P-DEMO-016-D5621', NULL, 11, 5, 7.99, 12.78, 12.14, 15, 9, 2, 120, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(587, 562, 'TMP-DF8C62BB-2', 'P-DEMO-016-D5622', NULL, 6, 12, 7.99, 12.78, 12.14, 27, 14, 3, 64, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(588, 563, 'TMP-1664FF19-1', 'P-DEMO-017-D5631', NULL, 16, 5, 43.99, 70.38, 66.86, 15, 8, 2, 147, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(589, 564, 'TMP-F1F99111-1', 'P-DEMO-018-D5641', NULL, 19, 10, 43.99, 70.38, 66.86, 55, 41, 4, 56, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(590, 564, 'TMP-60E46436-2', 'P-DEMO-018-D5642', NULL, 11, 7, 43.99, 70.38, 66.86, 32, 13, 5, 125, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(591, 564, 'TMP-4A90CA79-3', 'P-DEMO-018-D5643', NULL, 4, 3, 43.99, 70.38, 66.86, 54, 11, 2, 73, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(592, 565, 'TMP-6FAA90BA-1', 'P-DEMO-019-D5651', NULL, 14, 3, 50.99, 81.58, 77.50, 51, 42, 3, 96, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(593, 566, 'TMP-7D33DB58-1', 'P-DEMO-020-D5661', NULL, 4, 5, 43.99, 70.38, 66.86, 6, 6, 5, 149, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(594, 566, 'TMP-A6F6DDF5-2', 'P-DEMO-020-D5662', NULL, 13, 2, 43.99, 70.38, 66.86, 2, 2, 1, 77, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(595, 566, 'TMP-AED79ABE-3', 'P-DEMO-020-D5663', NULL, 22, 9, 43.99, 70.38, 66.86, 2, 0, 3, 94, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(596, 567, 'TMP-85551010-1', 'P-DEMO-021-D5671', NULL, 12, 15, 10.99, 17.58, 16.70, 29, 29, 5, 67, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(597, 567, 'TMP-739036CB-2', 'P-DEMO-021-D5672', NULL, 5, 8, 10.99, 17.58, 16.70, 28, 20, 4, 63, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(598, 568, 'TMP-BB34E03C-1', 'P-DEMO-022-D5681', NULL, 18, 17, 38.99, 62.38, 59.26, 58, 13, 3, 110, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(599, 568, 'TMP-537F290F-2', 'P-DEMO-022-D5682', NULL, 24, 12, 38.99, 62.38, 59.26, 53, 50, 5, 132, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(600, 568, 'TMP-41281C45-3', 'P-DEMO-022-D5683', NULL, 14, 15, 38.99, 62.38, 59.26, 37, 25, 5, 113, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(601, 569, 'TMP-7870D731-1', 'P-DEMO-023-D5691', NULL, 3, 6, 6.99, 11.18, 10.62, 6, 3, 5, 104, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(602, 569, 'TMP-748DEDB5-2', 'P-DEMO-023-D5692', NULL, 2, 11, 6.99, 11.18, 10.62, 51, 43, 3, 120, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(603, 570, 'TMP-8F561D94-1', 'P-DEMO-024-D5701', NULL, 8, 9, 11.99, 19.18, 18.22, 13, 7, 3, 83, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(604, 570, 'TMP-53C49744-2', 'P-DEMO-024-D5702', NULL, 20, 14, 11.99, 19.18, 18.22, 55, 4, 3, 147, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(605, 571, 'TMP-A69F2340-1', 'P-DEMO-025-D5711', NULL, 7, 2, 8.99, 14.38, 13.66, 34, 29, 3, 134, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(606, 572, 'TMP-0757284F-1', 'P-DEMO-026-D5721', NULL, 4, 15, 46.99, 75.18, 71.42, 34, 23, 5, 57, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(607, 573, 'TMP-DF9C68D8-1', 'P-DEMO-027-D5731', NULL, 21, 14, 12.99, 20.78, 19.74, 33, 1, 3, 97, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(608, 574, 'TMP-A1644563-1', 'P-DEMO-028-D5741', NULL, 12, 5, 44.99, 71.98, 68.38, 9, 9, 2, 127, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(609, 574, 'TMP-6F67E484-2', 'P-DEMO-028-D5742', NULL, 2, 8, 44.99, 71.98, 68.38, 5, 1, 2, 65, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(610, 575, 'TMP-24597FF6-1', 'P-DEMO-029-D5751', NULL, 12, 16, 7.99, 12.78, 12.14, 13, 9, 2, 65, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(611, 575, 'TMP-8334CDB0-2', 'P-DEMO-029-D5752', NULL, 3, 4, 7.99, 12.78, 12.14, 32, 27, 5, 146, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(612, 575, 'TMP-EF0A74D4-3', 'P-DEMO-029-D5753', NULL, 9, 7, 7.99, 12.78, 12.14, 14, 4, 4, 131, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(613, 576, 'TMP-F321A6A6-1', 'P-DEMO-030-D5761', NULL, 9, 5, 12.99, 20.78, 19.74, 50, 12, 3, 63, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(614, 576, 'TMP-E937D9C9-2', 'P-DEMO-030-D5762', NULL, 25, 16, 12.99, 20.78, 19.74, 13, 6, 3, 100, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(615, 576, 'TMP-A1184B49-3', 'P-DEMO-030-D5763', NULL, 19, 15, 12.99, 20.78, 19.74, 59, 56, 1, 77, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(616, 577, 'TMP-CADA7002-1', 'P-DEMO-031-D5771', NULL, 8, 9, 36.99, 59.18, 56.22, 2, 0, 2, 56, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(617, 577, 'TMP-02F16E30-2', 'P-DEMO-031-D5772', NULL, 13, 11, 36.99, 59.18, 56.22, 4, 0, 1, 87, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(618, 578, 'TMP-D3293700-1', 'P-DEMO-032-D5781', NULL, 7, 4, 28.99, 46.38, 44.06, 57, 48, 4, 96, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(619, 578, 'TMP-D18B7392-2', 'P-DEMO-032-D5782', NULL, 15, 15, 28.99, 46.38, 44.06, 20, 5, 4, 66, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(620, 579, 'TMP-1F6BD90B-1', 'P-DEMO-033-D5791', NULL, 13, 7, 6.99, 11.18, 10.62, 39, 16, 5, 74, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(621, 580, 'TMP-D9C803E7-1', 'P-DEMO-034-D5801', NULL, 12, 10, 49.99, 79.98, 75.98, 43, 41, 5, 132, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(622, 580, 'TMP-F5964FBA-2', 'P-DEMO-034-D5802', NULL, 7, 9, 49.99, 79.98, 75.98, 16, 15, 4, 149, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(623, 581, 'TMP-01C1F355-1', 'P-DEMO-035-D5811', NULL, 20, 3, 25.99, 41.58, 39.50, 48, 43, 3, 131, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(624, 581, 'TMP-7B24365E-2', 'P-DEMO-035-D5812', NULL, 9, 17, 25.99, 41.58, 39.50, 7, 3, 4, 108, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(625, 581, 'TMP-291600D8-3', 'P-DEMO-035-D5813', NULL, 10, 2, 25.99, 41.58, 39.50, 35, 3, 3, 117, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(626, 582, 'TMP-5D4AB596-1', 'P-DEMO-036-D5821', NULL, 14, 4, 44.99, 71.98, 68.38, 21, 11, 4, 136, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(627, 583, 'TMP-C46AD132-1', 'P-DEMO-037-D5831', NULL, 21, 13, 16.99, 27.18, 25.82, 48, 43, 5, 54, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(628, 583, 'TMP-859E1078-2', 'P-DEMO-037-D5832', NULL, 8, 6, 16.99, 27.18, 25.82, 15, 13, 5, 149, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(629, 583, 'TMP-FC6101A6-3', 'P-DEMO-037-D5833', NULL, 12, 16, 16.99, 27.18, 25.82, 52, 41, 2, 91, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(630, 584, 'TMP-45E37601-1', 'P-DEMO-038-D5841', NULL, 22, 13, 45.99, 73.58, 69.90, 18, 12, 3, 146, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(631, 584, 'TMP-9946793D-2', 'P-DEMO-038-D5842', NULL, 18, 10, 45.99, 73.58, 69.90, 36, 27, 5, 70, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(632, 585, 'TMP-678B91A2-1', 'P-DEMO-039-D5851', NULL, 20, 2, 38.99, 62.38, 59.26, 22, 3, 1, 88, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(633, 586, 'TMP-5826F6BF-1', 'P-DEMO-040-D5861', NULL, 15, 2, 44.99, 71.98, 68.38, 6, 1, 3, 129, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(634, 586, 'TMP-A4D29F96-2', 'P-DEMO-040-D5862', NULL, 2, 6, 44.99, 71.98, 68.38, 27, 17, 1, 92, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(635, 586, 'TMP-0E38E9AC-3', 'P-DEMO-040-D5863', NULL, 25, 7, 44.99, 71.98, 68.38, 10, 5, 3, 130, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(636, 587, 'TMP-C0790623-1', 'P-DEMO-041-D5871', NULL, 5, 5, 47.99, 76.78, 72.94, 54, 0, 5, 79, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(637, 587, 'TMP-715AF92F-2', 'P-DEMO-041-D5872', NULL, 21, 11, 47.99, 76.78, 72.94, 53, 15, 2, 82, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(638, 587, 'TMP-899BB1F6-3', 'P-DEMO-041-D5873', NULL, 19, 9, 47.99, 76.78, 72.94, 42, 22, 3, 144, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(639, 588, 'TMP-9F2A2A19-1', 'P-DEMO-042-D5881', NULL, 5, 14, 47.99, 76.78, 72.94, 58, 48, 4, 62, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(640, 589, 'TMP-B9B3D9BB-1', 'P-DEMO-043-D5891', NULL, 3, 9, 22.99, 36.78, 34.94, 32, 22, 2, 124, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(641, 589, 'TMP-C2CA68D6-2', 'P-DEMO-043-D5892', NULL, 23, 4, 22.99, 36.78, 34.94, 21, 1, 5, 84, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(642, 589, 'TMP-13FE7B38-3', 'P-DEMO-043-D5893', NULL, 2, 15, 22.99, 36.78, 34.94, 60, 15, 3, 96, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(643, 590, 'TMP-C71E8DB0-1', 'P-DEMO-044-D5901', NULL, 7, 7, 40.99, 65.58, 62.30, 56, 19, 2, 134, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(644, 590, 'TMP-8D679545-2', 'P-DEMO-044-D5902', NULL, 19, 6, 40.99, 65.58, 62.30, 39, 33, 1, 123, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(645, 591, 'TMP-6FA44424-1', 'P-DEMO-045-D5911', NULL, 7, 16, 44.99, 71.98, 68.38, 45, 8, 4, 91, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(646, 592, 'TMP-F528C051-1', 'P-DEMO-046-D5921', NULL, 17, 15, 28.99, 46.38, 44.06, 34, 10, 2, 89, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(647, 592, 'TMP-F1A2AEB1-2', 'P-DEMO-046-D5922', NULL, 5, 6, 28.99, 46.38, 44.06, 20, 3, 3, 132, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(648, 593, 'TMP-00FE0CDC-1', 'P-DEMO-047-D5931', NULL, 14, 16, 36.99, 59.18, 56.22, 14, 8, 2, 64, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(649, 594, 'TMP-5DB19676-1', 'P-DEMO-048-D5941', NULL, 19, 16, 11.99, 19.18, 18.22, 25, 7, 2, 81, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(650, 595, 'TMP-900E4B80-1', 'P-DEMO-049-D5951', NULL, 5, 5, 44.99, 71.98, 68.38, 58, 22, 2, 58, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(651, 595, 'TMP-63F1B2D8-2', 'P-DEMO-049-D5952', NULL, 4, 7, 44.99, 71.98, 68.38, 41, 36, 5, 144, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(652, 595, 'TMP-A6FA4A63-3', 'P-DEMO-049-D5953', NULL, 22, 9, 44.99, 71.98, 68.38, 8, 2, 5, 97, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(653, 596, 'TMP-1B50F96D-1', 'P-DEMO-050-D5961', NULL, 16, 10, 17.99, 28.78, 27.34, 50, 32, 5, 98, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(654, 596, 'TMP-CB365638-2', 'P-DEMO-050-D5962', NULL, 22, 17, 17.99, 28.78, 27.34, 37, 24, 5, 69, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(655, 597, 'TMP-64B46870-1', 'P-DEMO-051-D5971', NULL, 22, 15, 22.99, 36.78, 34.94, 19, 9, 5, 109, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(656, 597, 'TMP-5C9662F0-2', 'P-DEMO-051-D5972', NULL, 6, 8, 22.99, 36.78, 34.94, 12, 0, 3, 136, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(657, 597, 'TMP-792EABA6-3', 'P-DEMO-051-D5973', NULL, 5, 4, 22.99, 36.78, 34.94, 32, 2, 2, 72, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(658, 598, 'TMP-1437C477-1', 'P-DEMO-052-D5981', NULL, 20, 10, 17.99, 28.78, 27.34, 11, 5, 5, 54, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(659, 598, 'TMP-9D9DF50F-2', 'P-DEMO-052-D5982', NULL, 23, 10, 17.99, 28.78, 27.34, 9, 8, 5, 107, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(660, 598, 'TMP-EECF535D-3', 'P-DEMO-052-D5983', NULL, 21, 11, 17.99, 28.78, 27.34, 52, 15, 1, 71, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(661, 599, 'TMP-F18438A8-1', 'P-DEMO-053-D5991', NULL, 22, 7, 37.99, 60.78, 57.74, 40, 29, 5, 119, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(662, 600, 'TMP-9A5F4493-1', 'P-DEMO-054-D6001', NULL, 6, 8, 6.99, 11.18, 10.62, 2, 1, 5, 114, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(663, 600, 'TMP-77278DA7-2', 'P-DEMO-054-D6002', NULL, 20, 13, 6.99, 11.18, 10.62, 7, 7, 1, 139, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(664, 601, 'TMP-4A0A0E3A-1', 'P-DEMO-055-D6011', NULL, 6, 4, 35.99, 57.58, 54.70, 60, 59, 3, 55, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(665, 602, 'TMP-04F4B203-1', 'P-DEMO-056-D6021', NULL, 23, 11, 28.99, 46.38, 44.06, 43, 7, 1, 123, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(666, 602, 'TMP-6239EB15-2', 'P-DEMO-056-D6022', NULL, 18, 11, 28.99, 46.38, 44.06, 45, 8, 1, 144, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(667, 602, 'TMP-15343AED-3', 'P-DEMO-056-D6023', NULL, 3, 11, 28.99, 46.38, 44.06, 20, 4, 2, 115, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(668, 603, 'TMP-75750639-1', 'P-DEMO-057-D6031', NULL, 18, 9, 25.99, 41.58, 39.50, 47, 7, 3, 79, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(669, 604, 'TMP-AC6C9C2C-1', 'P-DEMO-058-D6041', NULL, 5, 2, 33.99, 54.38, 51.66, 27, 2, 3, 122, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(670, 605, 'TMP-FB3F39F9-1', 'P-DEMO-059-D6051', NULL, 25, 9, 41.99, 67.18, 63.82, 25, 19, 1, 60, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(671, 606, 'TMP-73619881-1', 'P-DEMO-060-D6061', NULL, 11, 17, 39.99, 63.98, 60.78, 54, 5, 4, 55, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(672, 607, 'TMP-C3D9E02C-1', 'P-DEMO-061-D6071', NULL, 7, 6, 44.99, 71.98, 68.38, 18, 15, 5, 55, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(673, 608, 'TMP-8E4FCD55-1', 'P-DEMO-062-D6081', NULL, 6, 6, 24.99, 39.98, 37.98, 20, 2, 4, 52, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(674, 609, 'TMP-CCD3286D-1', 'P-DEMO-063-D6091', NULL, 5, 3, 31.99, 51.18, 48.62, 7, 5, 1, 123, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(675, 609, 'TMP-5DEE4E1B-2', 'P-DEMO-063-D6092', NULL, 6, 10, 31.99, 51.18, 48.62, 54, 42, 2, 148, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(676, 610, 'TMP-A3F06193-1', 'P-DEMO-064-D6101', NULL, 14, 5, 14.99, 23.98, 22.78, 54, 2, 2, 127, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(677, 610, 'TMP-9C659396-2', 'P-DEMO-064-D6102', NULL, 25, 16, 14.99, 23.98, 22.78, 36, 7, 5, 71, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(678, 611, 'TMP-8B1D2CA1-1', 'P-DEMO-065-D6111', NULL, 15, 11, 41.99, 67.18, 63.82, 26, 7, 5, 123, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(679, 612, 'TMP-85D2E3F0-1', 'P-DEMO-066-D6121', NULL, 13, 7, 46.99, 75.18, 71.42, 45, 11, 4, 63, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(680, 612, 'TMP-0BBA8F69-2', 'P-DEMO-066-D6122', NULL, 3, 10, 46.99, 75.18, 71.42, 44, 34, 4, 84, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(681, 612, 'TMP-C8554F41-3', 'P-DEMO-066-D6123', NULL, 11, 10, 46.99, 75.18, 71.42, 34, 2, 4, 77, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(682, 613, 'TMP-1BF4F024-1', 'P-DEMO-067-D6131', NULL, 6, 7, 44.99, 71.98, 68.38, 8, 1, 5, 77, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(683, 613, 'TMP-05028FD3-2', 'P-DEMO-067-D6132', NULL, 3, 15, 44.99, 71.98, 68.38, 29, 10, 3, 109, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(684, 613, 'TMP-DC59C367-3', 'P-DEMO-067-D6133', NULL, 7, 13, 44.99, 71.98, 68.38, 32, 23, 4, 115, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(685, 614, 'TMP-A21B495C-1', 'P-DEMO-068-D6141', NULL, 7, 11, 15.99, 25.58, 24.30, 60, 29, 3, 96, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(686, 615, 'TMP-6B07485C-1', 'P-DEMO-069-D6151', NULL, 8, 7, 17.99, 28.78, 27.34, 35, 33, 4, 148, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(687, 615, 'TMP-D2D988BC-2', 'P-DEMO-069-D6152', NULL, 24, 12, 17.99, 28.78, 27.34, 12, 1, 4, 50, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(688, 616, 'TMP-36CF4CDC-1', 'P-DEMO-070-D6161', NULL, 8, 10, 34.99, 55.98, 53.18, 1, 1, 4, 51, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(689, 617, 'TMP-2F06B13C-1', 'P-DEMO-071-D6171', NULL, 25, 3, 32.99, 52.78, 50.14, 1, 1, 5, 82, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(690, 618, 'TMP-3D23BE49-1', 'P-DEMO-072-D6181', NULL, 20, 17, 31.99, 51.18, 48.62, 5, 4, 2, 51, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(691, 618, 'TMP-DF92298C-2', 'P-DEMO-072-D6182', NULL, 11, 7, 31.99, 51.18, 48.62, 46, 18, 5, 83, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(692, 618, 'TMP-580EE7D5-3', 'P-DEMO-072-D6183', NULL, 6, 6, 31.99, 51.18, 48.62, 22, 3, 1, 132, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(693, 619, 'TMP-CAAC0B66-1', 'P-DEMO-073-D6191', NULL, 5, 3, 41.99, 67.18, 63.82, 48, 11, 2, 62, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(694, 619, 'TMP-FE3165D9-2', 'P-DEMO-073-D6192', NULL, 2, 12, 41.99, 67.18, 63.82, 23, 13, 4, 55, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(695, 620, 'TMP-E44748D9-1', 'P-DEMO-074-D6201', NULL, 11, 4, 29.99, 47.98, 45.58, 25, 9, 2, 67, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(696, 620, 'TMP-8807BC1F-2', 'P-DEMO-074-D6202', NULL, 11, 16, 29.99, 47.98, 45.58, 57, 34, 2, 134, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(697, 620, 'TMP-08EBC7A1-3', 'P-DEMO-074-D6203', NULL, 16, 17, 29.99, 47.98, 45.58, 36, 20, 2, 125, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(698, 621, 'TMP-8BE3624C-1', 'P-DEMO-075-D6211', NULL, 6, 9, 11.99, 19.18, 18.22, 15, 15, 5, 71, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(699, 621, 'TMP-851DEFB7-2', 'P-DEMO-075-D6212', NULL, 24, 15, 11.99, 19.18, 18.22, 23, 14, 5, 111, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(700, 621, 'TMP-81C012A1-3', 'P-DEMO-075-D6213', NULL, 6, 4, 11.99, 19.18, 18.22, 25, 16, 4, 98, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(701, 622, 'TMP-225E27DA-1', 'P-DEMO-076-D6221', NULL, 7, 13, 37.99, 60.78, 57.74, 37, 2, 4, 103, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(702, 622, 'TMP-97E352A6-2', 'P-DEMO-076-D6222', NULL, 14, 3, 37.99, 60.78, 57.74, 56, 19, 5, 128, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(703, 623, 'TMP-B7177365-1', 'P-DEMO-077-D6231', NULL, 14, 4, 41.99, 67.18, 63.82, 31, 2, 5, 138, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(704, 624, 'TMP-0B9F9D43-1', 'P-DEMO-078-D6241', NULL, 19, 17, 32.99, 52.78, 50.14, 52, 24, 2, 91, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(705, 624, 'TMP-9870C29B-2', 'P-DEMO-078-D6242', NULL, 13, 16, 32.99, 52.78, 50.14, 59, 52, 1, 74, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(706, 625, 'TMP-B30A408B-1', 'P-DEMO-079-D6251', NULL, 4, 2, 26.99, 43.18, 41.02, 17, 10, 5, 71, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(707, 625, 'TMP-CE3398BE-2', 'P-DEMO-079-D6252', NULL, 3, 4, 26.99, 43.18, 41.02, 58, 38, 3, 146, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(708, 625, 'TMP-3F4A61AD-3', 'P-DEMO-079-D6253', NULL, 14, 10, 26.99, 43.18, 41.02, 60, 22, 3, 78, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(709, 626, 'TMP-45891021-1', 'P-DEMO-080-D6261', NULL, 13, 14, 36.99, 59.18, 56.22, 25, 25, 5, 71, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(710, 626, 'TMP-64E01CE2-2', 'P-DEMO-080-D6262', NULL, 9, 14, 36.99, 59.18, 56.22, 15, 14, 1, 51, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(711, 627, 'TMP-CA2DDC86-1', 'P-DEMO-081-D6271', NULL, 14, 9, 10.99, 17.58, 16.70, 30, 1, 2, 129, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(712, 628, 'TMP-1B35C024-1', 'P-DEMO-082-D6281', NULL, 17, 10, 42.99, 68.78, 65.34, 19, 5, 5, 89, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(713, 629, 'TMP-51CA1703-1', 'P-DEMO-083-D6291', NULL, 17, 12, 12.99, 20.78, 19.74, 14, 1, 4, 86, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(714, 629, 'TMP-4AC64400-2', 'P-DEMO-083-D6292', NULL, 10, 17, 12.99, 20.78, 19.74, 18, 17, 5, 125, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(715, 629, 'TMP-21500292-3', 'P-DEMO-083-D6293', NULL, 7, 15, 12.99, 20.78, 19.74, 30, 24, 4, 112, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(716, 630, 'TMP-1240B75F-1', 'P-DEMO-084-D6301', NULL, 3, 7, 25.99, 41.58, 39.50, 38, 6, 1, 109, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(717, 630, 'TMP-054EBB4A-2', 'P-DEMO-084-D6302', NULL, 23, 16, 25.99, 41.58, 39.50, 14, 4, 3, 123, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(718, 630, 'TMP-F314FE4E-3', 'P-DEMO-084-D6303', NULL, 20, 11, 25.99, 41.58, 39.50, 26, 16, 5, 66, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(719, 631, 'TMP-37D114C5-1', 'P-DEMO-085-D6311', NULL, 25, 16, 37.99, 60.78, 57.74, 57, 42, 1, 71, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(720, 632, 'TMP-85419F41-1', 'P-DEMO-086-D6321', NULL, 19, 3, 38.99, 62.38, 59.26, 18, 5, 3, 62, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(721, 632, 'TMP-C1699AE3-2', 'P-DEMO-086-D6322', NULL, 8, 15, 38.99, 62.38, 59.26, 41, 19, 3, 101, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(722, 633, 'TMP-C097FF06-1', 'P-DEMO-087-D6331', NULL, 11, 6, 7.99, 12.78, 12.14, 38, 26, 5, 137, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(723, 633, 'TMP-9C3733C7-2', 'P-DEMO-087-D6332', NULL, 2, 3, 7.99, 12.78, 12.14, 57, 16, 4, 82, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(724, 634, 'TMP-883B3814-1', 'P-DEMO-088-D6341', NULL, 2, 16, 15.99, 25.58, 24.30, 28, 10, 5, 138, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(725, 634, 'TMP-CB11C654-2', 'P-DEMO-088-D6342', NULL, 22, 6, 15.99, 25.58, 24.30, 56, 4, 4, 102, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(726, 634, 'TMP-5E00C7F9-3', 'P-DEMO-088-D6343', NULL, 25, 4, 15.99, 25.58, 24.30, 26, 24, 3, 148, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(727, 635, 'TMP-5DD6FCC7-1', 'P-DEMO-089-D6351', NULL, 11, 14, 5.99, 9.58, 9.10, 22, 22, 2, 60, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(728, 635, 'TMP-13B0AA51-2', 'P-DEMO-089-D6352', NULL, 9, 11, 5.99, 9.58, 9.10, 48, 32, 3, 69, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(729, 636, 'TMP-C298CC54-1', 'P-DEMO-090-D6361', NULL, 13, 5, 48.99, 78.38, 74.46, 17, 2, 4, 148, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(730, 637, 'TMP-D2653C28-1', 'P-DEMO-091-D6371', NULL, 13, 12, 13.99, 22.38, 21.26, 3, 1, 2, 56, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(731, 638, 'TMP-5C460934-1', 'P-DEMO-092-D6381', NULL, 25, 14, 9.99, 15.98, 15.18, 30, 20, 4, 118, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(732, 638, 'TMP-056B95DB-2', 'P-DEMO-092-D6382', NULL, 12, 3, 9.99, 15.98, 15.18, 42, 37, 2, 120, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(733, 638, 'TMP-B609CED4-3', 'P-DEMO-092-D6383', NULL, 3, 13, 9.99, 15.98, 15.18, 44, 26, 3, 54, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(734, 639, 'TMP-B6853A31-1', 'P-DEMO-093-D6391', NULL, 17, 10, 21.99, 35.18, 33.42, 19, 10, 1, 67, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(735, 639, 'TMP-E3B393DD-2', 'P-DEMO-093-D6392', NULL, 10, 3, 21.99, 35.18, 33.42, 31, 7, 5, 57, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(736, 640, 'TMP-B19B4E1F-1', 'P-DEMO-094-D6401', NULL, 22, 15, 43.99, 70.38, 66.86, 38, 15, 5, 99, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(737, 640, 'TMP-015D5F67-2', 'P-DEMO-094-D6402', NULL, 8, 5, 43.99, 70.38, 66.86, 10, 7, 3, 78, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(738, 640, 'TMP-87E641C6-3', 'P-DEMO-094-D6403', NULL, 9, 16, 43.99, 70.38, 66.86, 31, 31, 3, 113, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(739, 641, 'TMP-7E8EC632-1', 'P-DEMO-095-D6411', NULL, 25, 7, 48.99, 78.38, 74.46, 43, 25, 3, 89, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(740, 641, 'TMP-1D96ABB6-2', 'P-DEMO-095-D6412', NULL, 11, 9, 48.99, 78.38, 74.46, 33, 27, 1, 73, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(741, 641, 'TMP-4BC766AD-3', 'P-DEMO-095-D6413', NULL, 5, 17, 48.99, 78.38, 74.46, 31, 1, 4, 100, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(742, 642, 'TMP-62BED7F3-1', 'P-DEMO-096-D6421', NULL, 21, 10, 46.99, 75.18, 71.42, 33, 22, 1, 82, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(743, 642, 'TMP-B0F713B6-2', 'P-DEMO-096-D6422', NULL, 6, 11, 46.99, 75.18, 71.42, 2, 1, 3, 99, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(744, 642, 'TMP-1C10B5CC-3', 'P-DEMO-096-D6423', NULL, 2, 12, 46.99, 75.18, 71.42, 53, 33, 3, 122, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(745, 643, 'TMP-EF4D4ACD-1', 'P-DEMO-097-D6431', NULL, 8, 12, 23.99, 38.38, 36.46, 29, 18, 5, 88, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(746, 643, 'TMP-C83335FD-2', 'P-DEMO-097-D6432', NULL, 5, 12, 23.99, 38.38, 36.46, 52, 10, 5, 74, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(747, 644, 'TMP-8245A791-1', 'P-DEMO-098-D6441', NULL, 8, 8, 26.99, 43.18, 41.02, 3, 3, 1, 73, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(748, 644, 'TMP-969D88E3-2', 'P-DEMO-098-D6442', NULL, 12, 7, 26.99, 43.18, 41.02, 24, 6, 2, 83, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(749, 644, 'TMP-0758C0F8-3', 'P-DEMO-098-D6443', NULL, 14, 17, 26.99, 43.18, 41.02, 3, 2, 1, 144, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(750, 645, 'TMP-33E12847-1', 'P-DEMO-099-D6451', NULL, 19, 8, 29.99, 47.98, 45.58, 30, 8, 5, 101, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(751, 645, 'TMP-51A7B517-2', 'P-DEMO-099-D6452', NULL, 3, 15, 29.99, 47.98, 45.58, 57, 24, 5, 104, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(752, 645, 'TMP-9A7C4F83-3', 'P-DEMO-099-D6453', NULL, 2, 17, 29.99, 47.98, 45.58, 28, 6, 4, 95, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00'),
(753, 646, 'TMP-83C36825-1', 'P-DEMO-100-D6461', NULL, 17, 13, 45.99, 73.58, 69.90, 27, 9, 3, 125, 1, NULL, '2026-12-07 13:43:00', '2026-12-07 13:43:00');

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
(4, 'LECTOR', 'Consulta general del sistema sin acceso al centro de claves.', '2026-11-23 10:42:59'),
(7, 'CLIENTEWEB', 'Cliente registrado desde la tienda web. No accede al panel administrativo.', '2026-12-07 14:28:56');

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
(101, 'VES', 'AJU', 1014.00, 'ajustada', '2026-12-07 00:56:00', '2026-12-07 00:57:00', '2026-12-07 00:57:00'),
(102, 'VES', 'USDT', 1076.30, 'usdt', '2026-12-07 00:00:00', '2026-12-07 12:19:48', '2026-12-07 12:19:48'),
(103, 'VES', 'AJU', 1020.00, 'ajustada', '2026-12-07 12:28:00', '2026-12-07 12:29:04', '2026-12-07 12:29:04');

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
  `telefono` varchar(30) DEFAULT NULL,
  `pregunta_seguridad` varchar(255) DEFAULT NULL,
  `respuesta_seguridad_hash` varchar(255) DEFAULT NULL,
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

INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `telefono`, `pregunta_seguridad`, `respuesta_seguridad_hash`, `is_active`, `is_staff`, `is_superuser`, `last_login`, `created_at`, `updated_at`) VALUES
(1, 'Wilmer Vargas', 'wilmere.vargas@gmail.com', '$argon2id$v=19$m=65536,t=4,p=1$WlNoV3kyUGVqZUJJUklCVg$3YBsArJK1BF3jprph0L2qcXEBy5FHFhmjyOr8pDDlAM', NULL, NULL, NULL, 1, 1, 1, '2026-12-07 15:56:57', '2026-11-23 10:42:59', '2026-12-07 15:56:57'),
(7, 'Michelle Vargas', 'miichevargas46@gmail.com', '$argon2id$v=19$m=65536,t=4,p=1$TDBqeXRocG9ObWpxM0hBdg$sR6LA8ZG23g2KLfSQB///GP0qj0a/LteQ2YdabalFR4', NULL, NULL, NULL, 1, 1, 0, '2026-12-07 11:54:34', '2026-11-30 11:19:30', '2026-12-07 11:54:34'),
(15, 'WILMER CLIENTE WEB', 'wilmere.vargas@yahoo.com', '$2y$10$9dVpIFl8Mo5u5wboN2d1fehFnMsfTy0NS4qu6en5DNE4RyGuzE58m', '04144979139', '¿En qué ciudad naciste?', '$2y$10$GLFW1HELwO2tTUqxh2r2C.FwV/.OVEpc0dgp79lAlYVonB1DFVr0S', 1, 0, 0, NULL, '2026-12-07 14:37:13', '2026-12-07 14:37:13'),
(16, 'MARIA DIAZ', 'wilmer_eduardo@hotmail.com', '$2y$10$2EuJ2kS/w/I8H7cLfsUeFelevJ191f5ZLqzJbT3YlM3atpPxdQO62', '04144979139', '¿En qué ciudad naciste?', '$2y$10$zVa47G.d6AtBEzrA.Y4BaOdfJzG2QKta6MNLFjDGVUObeIliOQa1i', 1, 0, 0, NULL, '2026-12-07 14:46:32', '2026-12-07 14:46:32'),
(19, 'KEYRA', 'keyra.gonzalez@yahoo.com', '$2y$10$1ZaEehtojTTBS4NrOPQGleMT1kIYr07dTinw1hQhQCUvl1ujEhYq.', '04144979139', '¿En qué ciudad naciste?', '$2y$10$lCt7VGSQtZsFvUF4Z7WmMetJd/whfWJgYQ/f/wKm9qbyeVVrJj2dq', 1, 0, 0, NULL, '2026-12-07 16:04:24', '2026-12-07 16:04:24');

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
(7, 3),
(11, 7),
(12, 1),
(13, 1),
(14, 7),
(15, 7),
(16, 7),
(17, 7),
(18, 1),
(19, 7);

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
  ADD KEY `idx_clientes_nombre` (`nombre`),
  ADD KEY `idx_clientes_usuario` (`usuario_id`),
  ADD KEY `idx_clientes_origen` (`origen`);

--
-- Indices de la tabla `cliente_verificaciones`
--
ALTER TABLE `cliente_verificaciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_cv_email` (`email`),
  ADD KEY `idx_cv_expira` (`expira_at`);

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
-- Indices de la tabla `notificaciones_cliente`
--
ALTER TABLE `notificaciones_cliente`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_notif_usuario` (`usuario_id`,`leida`),
  ADD KEY `idx_notif_pedido` (`pedido_id`);

--
-- Indices de la tabla `notificaciones_panel`
--
ALTER TABLE `notificaciones_panel`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_np_tipo` (`tipo`),
  ADD KEY `idx_np_created` (`created_at`);

--
-- Indices de la tabla `notificaciones_panel_lecturas`
--
ALTER TABLE `notificaciones_panel_lecturas`
  ADD PRIMARY KEY (`notificacion_id`,`usuario_id`),
  ADD KEY `idx_npl_usuario` (`usuario_id`);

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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT de la tabla `cliente_verificaciones`
--
ALTER TABLE `cliente_verificaciones`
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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=81;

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
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=801;

--
-- AUTO_INCREMENT de la tabla `notificaciones_cliente`
--
ALTER TABLE `notificaciones_cliente`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `notificaciones_panel`
--
ALTER TABLE `notificaciones_panel`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=173;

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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=103;

--
-- AUTO_INCREMENT de la tabla `permissions`
--
ALTER TABLE `permissions`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=191182;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=647;

--
-- AUTO_INCREMENT de la tabla `producto_almacen`
--
ALTER TABLE `producto_almacen`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=823;

--
-- AUTO_INCREMENT de la tabla `producto_detalles`
--
ALTER TABLE `producto_detalles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=754;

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
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=104;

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
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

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
