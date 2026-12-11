-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 11-12-2026 a las 14:48:10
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `almacenes`
--

INSERT INTO `almacenes` (`id`, `codigo`, `nombre`, `direccion`, `telefono`, `idestatus`, `created_at`, `updated_at`) VALUES
(1, 'ALM01', 'Almacen Principal', 'Sede principal', '', 1, '2026-10-29 22:22:09', '2026-11-12 00:01:19');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `carritos`
--

CREATE TABLE `carritos` (
  `id` int(11) NOT NULL,
  `cliente_id` int(11) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categorias`
--

CREATE TABLE `categorias` (
  `id` int(11) NOT NULL,
  `idestatus` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `categorias`
--

INSERT INTO `categorias` (`id`, `idestatus`, `nombre`, `descripcion`) VALUES
(15, 1, 'ROPA-DAMAS', 'Ropa para Damas'),
(16, 1, 'CARTERAS-DAMAS', 'Cartera para Damas');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `clientes`
--

INSERT INTO `clientes` (`id`, `codigo`, `nombre`, `rif`, `email`, `telefono`, `direccion`, `contacto`, `observaciones`, `limite_credito`, `tiene_giftcard`, `descuento_giftcard`, `idestatus`, `usuario_id`, `origen`, `password_hash`, `pregunta_seguridad`, `respuesta_seguridad_hash`, `created_at`, `credito_aprobado`, `max_cuotas_credito`) VALUES
(38, 'CLI-001', 'KEYRA GONZALEZ YAHOO DSDE VENTAS', '11354201', 'keyragonzalez@yahoo.com', '04144979139', 'CIUDAD ALIANZA', 'KEIRITA', 'VENEZUELA', 300.00, 1, 10.00, 1, 29, NULL, NULL, NULL, NULL, '2026-12-08 17:52:29', 1, 4),
(39, 'CLI-742149', 'FULATONO DE TAL', NULL, 'wilmer_eduardo@hotmail.com', '04144979139', NULL, NULL, NULL, 0.00, 0, 0.00, 1, 30, 'CLIENTEWEB', NULL, NULL, NULL, '2026-12-08 18:41:18', 0, 1),
(40, 'CLI-305085', 'Desconocido', NULL, 'wilmere.vargas@yahoo.com', '04144979139', NULL, NULL, NULL, 0.00, 1, 5.00, 1, 31, 'CLIENTEWEB', NULL, NULL, NULL, '2026-12-09 13:51:31', 1, 2);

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
(11, 'tel:04144979139', 'WILMER VARGAS NUEVO', '$2y$10$Yem25OhJ2EiJptxF6xiYiujjpe1/WfFMVMn92JQjCx.rsrcLktu/2', '2026-12-08 17:36:52', '2026-12-08 13:22:47', 2, '2026-12-08 13:21:52'),
(12, 'tel:04144979139', 'WILMER VARGAS NUEVO', '$2y$10$aGx/kWUlxHZfYrdlW8CHnu/a1vBsXYYr8I8vZyTvPcA/Lo06L3HLK', '2026-12-08 17:39:28', NULL, 0, '2026-12-08 13:24:28'),
(13, 'tel:04144979139', 'WILMER VARGAS NUEVO', '$2y$10$G9HSFlavie0o9VQbO9qvLuZr0zU60oPrvgkj6wr4Z9A9t73GJ2kkW', '2026-12-08 17:40:09', NULL, 0, '2026-12-08 13:25:09'),
(14, 'tel:04144979139', 'WILMER VARGAS NUEVO', '$2y$10$sW/zRGKM8LssP5aNhRQpP.piFF8B.vIfyXt3Da5VPr3scRKhPWCz2', '2026-12-08 17:40:17', '2026-12-08 13:25:36', 0, '2026-12-08 13:25:17'),
(15, 'tel:04144979139', 'WILMER VARGAS NUEVO', '$2y$10$BeuXZI.7V5ulwIbPOGZJveED6joq.vQQzDWUsc6lcPFpQDdsnf91e', '2026-12-08 17:43:29', '2026-12-08 13:29:05', 0, '2026-12-08 13:28:29'),
(16, 'tel:04144979139', 'CORI flor', '$2y$10$qNdPWMFY6wzUhd2xUcRfZuN0YENbyQA14RNVcf5a.knqsTJ/Ja6qu', '2026-12-08 17:52:31', '2026-12-08 13:37:50', 0, '2026-12-08 13:37:31'),
(17, 'tel:04144979139', 'CORI flor', '$2y$10$Zwu3FnwihrlncfM.nkOK3eaimTOpAXoNRk4ZIBN4wVdMWi15h7d9S', '2026-12-08 17:56:09', '2026-12-08 13:41:38', 0, '2026-12-08 13:41:09'),
(18, 'tel:04144979139', 'KEYRA GONZALES YAHOO', '$2y$10$UVAecWHTlM5oqY6GXWxFWuzyuWnt1FoxKBy7pxv0QYn3ze9DC6Vsy', '2026-12-08 18:05:11', '2026-12-08 13:50:30', 0, '2026-12-08 13:50:11'),
(19, 'tel:04144979139', 'KEYRA GONZALEZ YAHOO DSDE VENTAS', '$2y$10$HLj3vMrsVbYGLF4CUx6K7OcXgiuy6q4gOO0gUEt0O8oU6kzbIAySC', '2026-12-08 18:09:04', '2026-12-08 13:54:24', 0, '2026-12-08 13:54:04'),
(20, 'tel:04144979139', 'FULATONO DE TAL', '$2y$10$9P1T2qd8c9QrTmAXXCBpNeKjvLfonCxQGt2gcpSAjf1ooh1HYOtJu', '2026-12-08 19:15:59', '2026-12-08 15:01:53', 0, '2026-12-08 15:00:59');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `deudas_cobros`
--

INSERT INTO `deudas_cobros` (`id`, `pedido_id`, `cliente_id`, `tipo_pago`, `cuota_id`, `numero_cuota`, `monto`, `monto_pagado`, `fecha_vencimiento`, `fecha_pago`, `estado`, `forma_pago`, `banco`, `cedula`, `titular`, `correo`, `referencia`, `notas`, `comprobante`, `moneda`, `tasa_cambio`, `registrado_por`, `created_at`, `updated_at`) VALUES
(116, 193, 33, 'credito', NULL, 1, 24.00, 0.00, '2026-12-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 17:14:38', '2026-12-08 17:14:38'),
(117, 194, 34, 'contado', NULL, 1, 24.00, 0.00, '2026-12-08', '2026-12-08', 'pendiente', 'pago_movil', '0102 - Banco de Venezuela', '7144090', 'WILMER VARGAS NUEVO', 'keyra.gonzalez35@gmail.com', '123', 'ok', 'pago_web_20261208_171919_eb021cae.jpg', 'EUR', 1017.400000, NULL, '2026-12-08 17:19:19', '2026-12-08 17:19:19'),
(118, 195, 32, 'credito', NULL, 1, 11.40, 0.00, '2026-12-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 17:26:55', '2026-12-08 17:26:55'),
(119, 195, 32, 'credito', NULL, 2, 11.40, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 17:26:55', '2026-12-08 17:26:55'),
(120, 196, 35, 'contado', NULL, 1, 36.00, 0.00, '2026-12-08', '2026-12-08', 'pendiente', 'efectivo', '0105 - Banco Mercantil', NULL, 'CORI flor', 'wilmere.vargas2@yahoo.com', 'sdfsdfsd', NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 17:32:51', '2026-12-08 17:32:51'),
(121, 197, 36, 'contado', NULL, 1, 12.00, 0.00, '2026-12-08', '2026-12-08', 'pendiente', 'pago_movil', '0102 - Banco de Venezuela', 'tyuty', 'KEYRA GONZALEZ 35', 'keyra.gonzalez35@gmail.com', 'tyutyu', NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 17:46:49', '2026-12-08 17:46:49'),
(131, 199, 39, 'contado', NULL, 1, 24.00, 24.00, '2026-12-08', '2026-12-08', 'pagado', 'pago_movil', '0134 - Banesco', '5454545', 'FULATONO DE TAL', 'wilmer_eduardo@hotmail.com', '45454545', 'Monto Bs: 24.417,60 (Tasa del pedido: 1.017,40)', NULL, 'EUR', 1017.400000, 1, '2026-12-08 18:41:44', '2026-12-08 18:42:23'),
(133, 200, 38, 'credito', NULL, 1, 21.60, 0.00, '2026-12-08', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 18:44:33', '2026-12-08 18:44:33'),
(134, 201, 38, 'credito', NULL, 1, 21.60, 0.00, '2026-12-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 18:45:49', '2026-12-08 18:45:49'),
(135, 202, 38, 'credito', NULL, 1, 16.20, 16.20, '2026-12-15', '2026-12-08', 'pagado', 'pago_movil', '0134 - Banesco', 'jhkjhk', 'KEYRA GONZALEZ YAHOO DSDE VENTAS', 'keyragonzalez@yahoo.com', 'jhkjhk', 'hjkjhkhj | Monto Bs: 16.481,88 (Tasa del pedido - Euro BCV: 1.017,40)', NULL, 'EUR', 1017.400000, 1, '2026-12-08 18:50:12', '2026-12-08 18:51:40'),
(136, 202, 38, 'credito', NULL, 2, 16.20, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 18:50:12', '2026-12-08 18:50:12'),
(137, 203, 38, 'credito', NULL, 1, 2.70, 0.00, '2026-12-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 18:55:54', '2026-12-08 18:55:54'),
(138, 203, 38, 'credito', NULL, 2, 2.70, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 18:55:54', '2026-12-08 18:55:54'),
(139, 203, 38, 'credito', NULL, 3, 2.70, 0.00, '2027-01-14', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 18:55:54', '2026-12-08 18:55:54'),
(140, 203, 38, 'credito', NULL, 4, 2.70, 0.00, '2027-01-29', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 18:55:54', '2026-12-08 18:55:54'),
(141, 204, 38, 'credito', NULL, 1, 3.60, 3.60, '2026-12-15', '2026-12-08', 'pagado', 'pago_movil', '0102 - Banco de Venezuela', '234234', 'KEYRA GONZALEZ YAHOO DSDE VENTAS', 'keyragonzalez@yahoo.com', '3423423', '34234 | Monto Bs: 3.662,64 (Tasa del pedido - Euro BCV: 1.017,40)', NULL, 'EUR', 1017.400000, 1, '2026-12-08 18:58:50', '2026-12-08 19:03:36'),
(142, 204, 38, 'credito', NULL, 2, 3.60, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 18:58:50', '2026-12-08 18:58:50'),
(143, 204, 38, 'credito', NULL, 3, 3.60, 0.00, '2027-01-14', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 18:58:50', '2026-12-08 18:58:50'),
(144, 205, 39, 'contado', NULL, 1, 12.00, 0.00, '2026-12-08', '2026-12-08', 'pendiente', 'transferencia', NULL, NULL, 'FULATONO DE TAL', 'wilmer_eduardo@hotmail.com', NULL, 'dfgdfgdfgdfg', NULL, 'EUR', 1017.400000, NULL, '2026-12-08 19:16:27', '2026-12-08 19:16:27'),
(145, 206, 39, 'contado', NULL, 1, 12.00, 12.00, '2026-12-08', '2026-12-08', 'pagado', 'pago_movil', '0128 - Banco Caroni', 'fgdfg', 'FULATONO DE TAL', 'wilmer_eduardo@hotmail.com', 'gfdgdf', 'dfgdf | Monto Bs: 12.208,80 (Tasa del pedido: 1.017,40)', NULL, 'EUR', 1017.400000, 1, '2026-12-08 19:21:35', '2026-12-08 19:21:53'),
(146, 207, 38, 'credito', NULL, 1, 5.40, 5.40, '2026-12-15', '2026-12-08', 'pagado', 'Zelle', '0157 - DelSur Banco Universal', '454545', '545454', 'wilmere.vargas@gmail.com', '454545', 'Monto Bs: 5.493,96 (Tasa del pedido - Euro BCV: 1.017,40)', NULL, 'EUR', 1017.400000, 1, '2026-12-08 19:23:14', '2026-12-08 19:24:34'),
(147, 207, 38, 'credito', NULL, 2, 5.40, 5.40, '2026-12-30', '2026-12-08', 'pagado', 'Zelle', '0105 - Banco Mercantil', '77665544', 'María díaz', 'wilmere.vargas@gmail.com', '989898', 'Monto Bs: 5.493,96 (Euro BCV: 1.017,40)', NULL, 'EUR', 1017.400000, 1, '2026-12-08 19:23:14', '2026-12-08 19:30:39'),
(148, 207, 38, 'credito', NULL, 3, 5.40, 0.00, '2027-01-14', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 19:23:14', '2026-12-08 19:23:14'),
(149, 207, 38, 'credito', NULL, 4, 5.40, 0.00, '2027-01-29', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.400000, NULL, '2026-12-08 19:23:14', '2026-12-08 19:23:14'),
(150, 208, 38, 'contado', NULL, 1, 32.40, 32.40, '2026-12-08', '2026-12-08', 'pagado', 'punto', '0172 - Bancaribe', '776-7', 'KEYRA GONZALEZ YAHOO DSDE VENTAS', 'keyragonzalez@yahoo.com', 'Jjjjjhh', 'Jjjjjhj | Monto Bs: 32.963,76 (Tasa del pedido: 1.017,40)', NULL, 'EUR', 1017.400000, 1, '2026-12-08 19:33:10', '2026-12-08 19:33:55'),
(151, 209, 38, 'credito', NULL, 1, 10.80, 0.00, '2026-12-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1099.970000, NULL, '2026-12-09 12:31:42', '2026-12-09 12:31:42'),
(152, 209, 38, 'credito', NULL, 2, 10.80, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1099.970000, NULL, '2026-12-09 12:31:42', '2026-12-09 12:31:42'),
(153, 210, 38, 'credito', NULL, 1, 10.80, 0.00, '2026-12-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.340000, NULL, '2026-12-09 12:57:39', '2026-12-09 12:57:39'),
(154, 210, 38, 'credito', NULL, 2, 10.80, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.340000, NULL, '2026-12-09 12:57:39', '2026-12-09 12:57:39'),
(155, 211, 39, 'contado', NULL, 1, 12.00, 0.00, '2026-12-09', '2026-12-09', 'pendiente', 'pago_movil', '0104 - Banco Venezolano de Credito', NULL, 'FULATONO DE TAL', 'wilmer_eduardo@hotmail.com', NULL, 'vbnvbn', NULL, 'EUR', 1017.340000, NULL, '2026-12-09 12:58:38', '2026-12-09 12:58:38'),
(156, 212, 38, 'credito', NULL, 1, 10.80, 0.00, '2026-12-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1099.970000, NULL, '2026-12-09 12:59:03', '2026-12-09 12:59:03'),
(157, 212, 38, 'credito', NULL, 2, 10.80, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1099.970000, NULL, '2026-12-09 12:59:03', '2026-12-09 12:59:03'),
(158, 213, 38, 'credito', NULL, 1, 5.40, 0.00, '2026-12-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1099.970000, NULL, '2026-12-09 13:25:08', '2026-12-09 13:25:08'),
(159, 213, 38, 'credito', NULL, 2, 5.40, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1099.970000, NULL, '2026-12-09 13:25:08', '2026-12-09 13:25:08'),
(160, 214, 38, 'credito', NULL, 1, 5.40, 0.00, '2026-12-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.340000, NULL, '2026-12-09 13:35:36', '2026-12-09 13:35:36'),
(161, 214, 38, 'credito', NULL, 2, 5.40, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.340000, NULL, '2026-12-09 13:35:36', '2026-12-09 13:35:36'),
(162, 215, 40, 'contado', NULL, 1, 12.00, 12.00, '2026-12-09', '2026-12-09', 'pagado', 'punto', '0191 - Banco Nacional de Credito (BNC)', '77666', 'Desconocido', 'wilmere.vargas@yahoo.com', '766', 'Pago | Monto Bs: 13.199,64 (Tasa del pedido: 1.099,97)', NULL, 'USDT', 1099.970000, 1, '2026-12-09 13:56:59', '2026-12-09 13:57:57'),
(163, 216, 40, 'credito', NULL, 1, 5.70, 5.70, '2026-12-15', '2026-12-09', 'pagado', 'Pago Móvil', '0102 - Banco de Venezuela', '7144090', 'wilmer', 'wilmere.vargas@yahoo.com', '123', 'Monto Bs: 5.798,84 (Tasa del pedido - Euro BCV: 1.017,34)', NULL, 'EUR', 1017.340000, 1, '2026-12-09 14:03:58', '2026-12-09 14:07:56'),
(164, 216, 40, 'credito', NULL, 2, 5.70, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1017.340000, NULL, '2026-12-09 14:03:58', '2026-12-09 14:03:58'),
(165, 217, 38, 'credito', NULL, 1, 10.80, 0.00, '2026-12-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1098.220000, NULL, '2026-12-11 13:03:52', '2026-12-11 13:03:52'),
(166, 217, 38, 'credito', NULL, 2, 10.80, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'USDT', 1098.220000, NULL, '2026-12-11 13:03:52', '2026-12-11 13:03:52'),
(167, 218, 38, 'credito', NULL, 1, 5.40, 0.00, '2026-12-15', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1014.040000, NULL, '2026-12-11 13:14:17', '2026-12-11 13:14:17'),
(168, 218, 38, 'credito', NULL, 2, 5.40, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1014.040000, NULL, '2026-12-11 13:14:17', '2026-12-11 13:14:17'),
(169, 219, 38, 'contado', NULL, 1, 10.80, 0.00, '2026-12-11', '2026-12-11', 'pendiente', 'pago_movil', '0168 - Bancrecer', '978978', 'KEYRA GONZALEZ YAHOO DSDE VENTAS', 'keyragonzalez@yahoo.com', 'jghjghj', 'hjgh', NULL, 'EUR', 1014.040000, NULL, '2026-12-11 13:15:13', '2026-12-11 13:15:13'),
(170, 220, 38, 'credito', NULL, 1, 5.40, 5.40, '2026-12-15', '2026-12-11', 'pagado', 'transferencia', '0102 - Banco de Venezuela', NULL, 'KEYRA GONZALEZ YAHOO DSDE VENTAS', 'keyragonzalez@yahoo.com', 'iuyiuyi', 'uiuyi | Monto Bs: 5.475,82 (Tasa del pedido - Euro BCV: 1.014,04)', NULL, 'EUR', 1014.040000, 1, '2026-12-11 13:40:46', '2026-12-11 13:42:50'),
(171, 220, 38, 'credito', NULL, 2, 5.40, 0.00, '2026-12-30', NULL, 'pendiente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'EUR', 1014.040000, NULL, '2026-12-11 13:40:46', '2026-12-11 13:40:46');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `dolar`
--

CREATE TABLE `dolar` (
  `id` int(11) NOT NULL,
  `fecha` date DEFAULT NULL,
  `monto` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
  `tasa_cobro` varchar(10) NOT NULL DEFAULT 'EUR',
  `banco_nombre` varchar(120) DEFAULT NULL,
  `banco_tipo_cuenta` varchar(30) DEFAULT NULL,
  `banco_numero_cuenta` varchar(60) DEFAULT NULL,
  `banco_titular` varchar(160) DEFAULT NULL,
  `banco_rif` varchar(40) DEFAULT NULL,
  `pago_movil_banco` varchar(120) DEFAULT NULL,
  `pago_movil_telefono` varchar(30) DEFAULT NULL,
  `pago_movil_cedula` varchar(40) DEFAULT NULL,
  `zelle` varchar(160) DEFAULT NULL,
  `paypal` varchar(160) DEFAULT NULL,
  `binance` varchar(160) DEFAULT NULL,
  `iva_rate` decimal(5,2) NOT NULL DEFAULT 16.00,
  `igtf_rate` decimal(5,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `empresa`
--

INSERT INTO `empresa` (`id`, `razon_social`, `nombre_comercial`, `rif`, `representante`, `direccion`, `telefono`, `telefonos`, `email`, `eslogan`, `logo`, `moneda_base`, `tasa_cobro`, `banco_nombre`, `banco_tipo_cuenta`, `banco_numero_cuenta`, `banco_titular`, `banco_rif`, `pago_movil_banco`, `pago_movil_telefono`, `pago_movil_cedula`, `zelle`, `paypal`, `binance`, `iva_rate`, `igtf_rate`, `created_at`, `updated_at`) VALUES
(1, 'Mia\'s Store', 'Mia\'s Store', 'V-07144090-3', 'MICHELLE VARGAS', 'CR ALIANZA GARDENS', '584144979139', '[\"584144979139\",\"584244032682\"]', 'wilmere.vargas@gmail.com', 'TU TIENDA', 'empresa_logo_8e0b399b3a58.jpg', 'USD', 'EUR', 'Banco de Venezuela (BDV)', 'Ahorro', '0102-0000-00-000000000000', 'Wiler argas', '7144090', 'Banco de Venezuela (BDV)', '584244032682', '7144090', 'wilmere.vargas@gmail.com', 'wilmere.vargas@gmail.com', 'wilmere.vargas@gmail.com', 16.00, 0.00, '2026-11-27 12:45:19', '2026-12-11 13:13:18');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `estatus`
--

CREATE TABLE `estatus` (
  `id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `inventario`
--

INSERT INTO `inventario` (`id`, `producto_id`, `ubicacion_id`, `cantidad`, `lote`, `fecha_vencimiento`, `updated_at`) VALUES
(617, 755, 1, 8, NULL, NULL, '2026-12-11 13:41:18'),
(618, 756, 1, 0, NULL, NULL, '2026-12-10 00:04:30');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `marcas`
--

CREATE TABLE `marcas` (
  `id` int(11) NOT NULL,
  `idestatus` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `modelos`
--

INSERT INTO `modelos` (`id`, `idmarca`, `nombre`, `idestatus`, `created_at`) VALUES
(8, 68, 'CLASICO', 1, '2026-12-08 16:52:45');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `movimientos_inventario`
--

INSERT INTO `movimientos_inventario` (`id`, `tipo`, `producto_id`, `almacen_origen_id`, `almacen_destino_id`, `ubicacion_origen_id`, `ubicacion_destino_id`, `cantidad`, `costo_unitario`, `referencia`, `motivo`, `concepto`, `usuario_id`, `created_at`, `origen_tipo`, `origen_id`) VALUES
(827, 'entrada', 755, NULL, 1, NULL, 1, 20, 5.00, 'Stock inicial', 'Registro de producto', NULL, NULL, '2026-12-08 16:54:58', NULL, NULL),
(828, 'entrada', 756, NULL, 1, NULL, 1, 15, 5.00, 'Stock inicial', 'Registro de producto', NULL, NULL, '2026-12-08 16:55:24', NULL, NULL),
(829, 'venta', 755, 1, NULL, 1, NULL, 2, 5.00, 'PED-000001', 'Procesamiento de pedido', 'pedido', 1, '2026-12-08 17:59:35', 'pedido', 198),
(830, 'entrada', 755, NULL, 1, NULL, 1, 2, 5.00, 'PED-000001 REV', 'rwerwe', 'reversion_pedido', 1, '2026-12-08 18:39:27', 'pedido_reversion', 198),
(831, 'venta', 755, 1, NULL, 1, NULL, 2, 5.00, 'PED-000199', 'Procesamiento de pedido', 'pedido', 1, '2026-12-08 18:42:12', 'pedido', 199),
(832, 'venta', 755, 1, NULL, 1, NULL, 2, 5.00, 'PED-000200', 'Procesamiento de pedido', 'pedido', 1, '2026-12-08 18:44:33', 'pedido', 200),
(833, 'venta', 756, 1, NULL, 1, NULL, 2, 5.00, 'PED-000201', 'Procesamiento de pedido', 'pedido', 1, '2026-12-08 18:46:01', 'pedido', 201),
(834, 'venta', 755, 1, NULL, 1, NULL, 3, 5.00, 'PED-000202', 'Procesamiento de pedido', 'pedido', 1, '2026-12-08 18:50:26', 'pedido', 202),
(835, 'venta', 755, 1, NULL, 1, NULL, 1, 5.00, 'PED-000203', 'Procesamiento de pedido', 'pedido', 7, '2026-12-08 18:56:38', 'pedido', 203),
(836, 'venta', 756, 1, NULL, 1, NULL, 1, 5.00, 'PED-000204', 'Procesamiento de pedido', 'pedido', 1, '2026-12-08 18:59:23', 'pedido', 204),
(837, 'venta', 756, 1, NULL, 1, NULL, 1, 5.00, 'PED-000205', 'Procesamiento de pedido', 'pedido', 1, '2026-12-08 19:16:43', 'pedido', 205),
(838, 'venta', 756, 1, NULL, 1, NULL, 1, 5.00, 'PED-000206', 'Procesamiento de pedido', 'pedido', 1, '2026-12-08 19:21:46', 'pedido', 206),
(839, 'venta', 756, 1, NULL, 1, NULL, 2, 5.00, 'PED-000207', 'Procesamiento de pedido', 'pedido', 1, '2026-12-08 19:23:27', 'pedido', 207),
(840, 'venta', 756, 1, NULL, 1, NULL, 3, 5.00, 'PED-000208', 'Procesamiento de pedido', 'pedido', 1, '2026-12-08 19:33:47', 'pedido', 208),
(841, 'venta', 756, 1, NULL, 1, NULL, 1, 5.00, 'PED-000213', 'Procesamiento de pedido', 'pedido', 7, '2026-12-09 13:25:08', 'pedido', 213),
(842, 'venta', 756, 1, NULL, 1, NULL, 1, 5.00, 'PED-000214', 'Procesamiento de pedido', 'pedido', 7, '2026-12-09 13:36:26', 'pedido', 214),
(843, 'venta', 756, 1, NULL, 1, NULL, 1, 5.00, 'PED-000215', 'Procesamiento de pedido', 'pedido', 1, '2026-12-09 13:57:50', 'pedido', 215),
(844, 'venta', 755, 1, NULL, 1, NULL, 1, 5.00, 'PED-000216', 'Procesamiento de pedido', 'pedido', 7, '2026-12-09 14:06:26', 'pedido', 216),
(845, 'venta', 755, 1, NULL, 1, NULL, 2, 5.00, 'PED-000212', 'Procesamiento de pedido', 'pedido', 1, '2026-12-10 00:04:15', 'pedido', 212),
(846, 'venta', 756, 1, NULL, 1, NULL, 2, 5.00, 'PED-000210', 'Procesamiento de pedido', 'pedido', 1, '2026-12-10 00:04:30', 'pedido', 210),
(847, 'venta', 755, 1, NULL, 1, NULL, 1, 5.00, 'PED-000220', 'Procesamiento de pedido', 'pedido', 1, '2026-12-11 13:41:18', 'pedido', 220);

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
(19, 30, 39, 199, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *FULATONO DE TAL*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* FULATONO DE TAL\n- *Pedido:* PED-000199\n- *Factura:* -\n- *Fecha:* 08/12/2026\n- *Tipo de pago:* Contado\n- *Tipo de entrega:* Delivery Pago\n- *Monto pagado:* USD 24,00\n- *Monto en Bs:* Bs 24.417,60\n\n*Detalle del pago:*\n- *Fecha de pago:* 08/12/2026\n- *Forma de pago:* pago_movil\n- *Banco:* 0134 - Banesco\n- *Referencia:* 45454545\n- *CI/RIF:* 5454545\n- *Titular:* FULATONO DE TAL\n- *Correo:* wilmer_eduardo@hotmail.com\n- *Notas:* Monto Bs: 24.417,60 (Tasa del pedido: 1.017,40)\n\nQuedamos atentos para cualquier consulta.', 1, '2026-12-08 14:42:56', '2026-12-08 18:42:23'),
(20, 29, 38, 202, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *KEYRA GONZALEZ YAHOO DSDE VENTAS*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* KEYRA GONZALEZ YAHOO DSDE VENTAS\n- *Pedido:* PED-000202\n- *Factura:* -\n- *Fecha:* 08/12/2026\n- *Tipo de pago:* Credito\n- *Tipo de entrega:* Local\n- *Monto pagado:* USD 32,40\n- *Monto en Bs:* Bs 32.963,76\n\n*Detalle del pago:*\n- *Fecha de pago:* 08/12/2026\n- *Forma de pago:* pago_movil\n- *Banco:* 0134 - Banesco\n- *Referencia:* jhkjhk\n- *CI/RIF:* jhkjhk\n- *Titular:* KEYRA GONZALEZ YAHOO DSDE VENTAS\n- *Correo:* keyragonzalez@yahoo.com\n- *Notas:* hjkjhkhj | Monto Bs: 16.481,88 (Tasa del pedido - Euro BCV: 1.017,40)\n\nQuedamos atentos para cualquier consulta.', 1, '2026-12-08 14:51:48', '2026-12-08 18:51:40'),
(21, 29, 38, 204, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *KEYRA GONZALEZ YAHOO DSDE VENTAS*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* KEYRA GONZALEZ YAHOO DSDE VENTAS\n- *Pedido:* PED-000204\n- *Factura:* -\n- *Fecha:* 08/12/2026\n- *Tipo de pago:* Credito\n- *Tipo de entrega:* Encomienda\n- *Monto pagado:* USD 10,80\n- *Monto en Bs:* Bs 10.987,92\n\n*Detalle del pago:*\n- *Fecha de pago:* 08/12/2026\n- *Forma de pago:* pago_movil\n- *Banco:* 0102 - Banco de Venezuela\n- *Referencia:* 3423423\n- *CI/RIF:* 234234\n- *Titular:* KEYRA GONZALEZ YAHOO DSDE VENTAS\n- *Correo:* keyragonzalez@yahoo.com\n- *Notas:* 34234 | Monto Bs: 3.662,64 (Tasa del pedido - Euro BCV: 1.017,40)\n\nQuedamos atentos para cualquier consulta.', 1, '2026-12-08 15:03:41', '2026-12-08 19:03:36'),
(22, 30, 39, 206, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *FULATONO DE TAL*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* FULATONO DE TAL\n- *Pedido:* PED-000206\n- *Factura:* -\n- *Fecha:* 08/12/2026\n- *Tipo de pago:* Contado\n- *Tipo de entrega:* Local\n- *Monto pagado:* USD 12,00\n- *Monto en Bs:* Bs 12.208,80\n\n*Detalle del pago:*\n- *Fecha de pago:* 08/12/2026\n- *Forma de pago:* pago_movil\n- *Banco:* 0128 - Banco Caroni\n- *Referencia:* gfdgdf\n- *CI/RIF:* fgdfg\n- *Titular:* FULATONO DE TAL\n- *Correo:* wilmer_eduardo@hotmail.com\n- *Notas:* dfgdf | Monto Bs: 12.208,80 (Tasa del pedido: 1.017,40)\n\nQuedamos atentos para cualquier consulta.', 0, NULL, '2026-12-08 19:21:53'),
(23, 29, 38, 207, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *KEYRA GONZALEZ YAHOO DSDE VENTAS*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* KEYRA GONZALEZ YAHOO DSDE VENTAS\n- *Pedido:* PED-000207\n- *Factura:* -\n- *Fecha:* 08/12/2026\n- *Tipo de pago:* Credito\n- *Tipo de entrega:* Local\n- *Monto pagado:* USD 21,60\n- *Monto en Bs:* Bs 21.975,84\n\n*Detalle del pago:*\n- *Fecha de pago:* 08/12/2026\n- *Forma de pago:* Zelle\n- *Banco:* 0157 - DelSur Banco Universal\n- *Referencia:* 454545\n- *CI/RIF:* 454545\n- *Titular:* 545454\n- *Correo:* wilmere.vargas@gmail.com\n- *Notas:* Monto Bs: 5.493,96 (Tasa del pedido - Euro BCV: 1.017,40)\n\nQuedamos atentos para cualquier consulta.', 1, '2026-12-08 15:28:44', '2026-12-08 19:24:34'),
(24, 29, 38, 207, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *KEYRA GONZALEZ YAHOO DSDE VENTAS*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* KEYRA GONZALEZ YAHOO DSDE VENTAS\n- *Pedido:* PED-000207\n- *Factura:* -\n- *Fecha:* 08/12/2026\n- *Tipo de pago:* Credito\n- *Tipo de entrega:* Local\n- *Monto pagado:* USD 21,60\n- *Monto en Bs:* Bs 21.975,84\n\n*Detalle del pago:*\n- *Fecha de pago:* 08/12/2026\n- *Forma de pago:* Zelle\n- *Banco:* 0105 - Banco Mercantil\n- *Referencia:* 989898\n- *CI/RIF:* 77665544\n- *Titular:* María díaz\n- *Correo:* wilmere.vargas@gmail.com\n- *Notas:* Monto Bs: 5.493,96 (Euro BCV: 1.017,40)\n\nQuedamos atentos para cualquier consulta.', 1, '2026-12-08 15:30:58', '2026-12-08 19:30:39'),
(25, 29, 38, 208, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *KEYRA GONZALEZ YAHOO DSDE VENTAS*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* KEYRA GONZALEZ YAHOO DSDE VENTAS\n- *Pedido:* PED-000208\n- *Factura:* -\n- *Fecha:* 08/12/2026\n- *Tipo de pago:* Contado\n- *Tipo de entrega:* Local\n- *Monto pagado:* USD 32,40\n- *Monto en Bs:* Bs 32.963,76\n\n*Detalle del pago:*\n- *Fecha de pago:* 08/12/2026\n- *Forma de pago:* punto\n- *Banco:* 0172 - Bancaribe\n- *Referencia:* Jjjjjhh\n- *CI/RIF:* 776-7\n- *Titular:* KEYRA GONZALEZ YAHOO DSDE VENTAS\n- *Correo:* keyragonzalez@yahoo.com\n- *Notas:* Jjjjjhj | Monto Bs: 32.963,76 (Tasa del pedido: 1.017,40)\n\nQuedamos atentos para cualquier consulta.', 1, '2026-12-08 15:34:34', '2026-12-08 19:33:55'),
(26, 31, 40, 215, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *Desconocido*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* Desconocido\n- *Pedido:* PED-000215\n- *Factura:* -\n- *Fecha:* 09/12/2026\n- *Tipo de pago:* Contado\n- *Tipo de entrega:* En Mano\n- *Monto pagado:* USD 12,00\n- *Monto en Bs:* Bs 13.199,64\n\n*Detalle del pago:*\n- *Fecha de pago:* 09/12/2026\n- *Forma de pago:* punto\n- *Banco:* 0191 - Banco Nacional de Credito (BNC)\n- *Referencia:* 766\n- *CI/RIF:* 77666\n- *Titular:* Desconocido\n- *Correo:* wilmere.vargas@yahoo.com\n- *Notas:* Pago | Monto Bs: 13.199,64 (Tasa del pedido: 1.099,97)\n\nQuedamos atentos para cualquier consulta.', 1, '2026-12-09 09:58:16', '2026-12-09 13:57:57'),
(27, 31, 40, 216, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *Desconocido*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* Desconocido\n- *Pedido:* PED-000216\n- *Factura:* -\n- *Fecha:* 09/12/2026\n- *Tipo de pago:* Credito\n- *Tipo de entrega:* Encomienda\n- *Monto pagado:* USD 11,40\n- *Monto en Bs:* Bs 11.597,68\n\n*Detalle del pago:*\n- *Fecha de pago:* 09/12/2026\n- *Forma de pago:* Pago Móvil\n- *Banco:* 0102 - Banco de Venezuela\n- *Referencia:* 123\n- *CI/RIF:* 7144090\n- *Titular:* wilmer\n- *Correo:* wilmere.vargas@yahoo.com\n- *Notas:* Monto Bs: 5.798,84 (Tasa del pedido - Euro BCV: 1.017,34)\n\nQuedamos atentos para cualquier consulta.', 0, NULL, '2026-12-09 14:07:56'),
(28, 29, 38, 220, 'pago', 'Pago confirmado', '*Mia\'s Store*\n\nHola *KEYRA GONZALEZ YAHOO DSDE VENTAS*,\nLe confirmamos que ya registramos su pago. Gracias por su pago!\n\n*Datos del pedido:*\n- *Cliente:* KEYRA GONZALEZ YAHOO DSDE VENTAS\n- *Pedido:* PED-000220\n- *Factura:* -\n- *Fecha:* 11/12/2026\n- *Tipo de pago:* Credito\n- *Tipo de entrega:* Local\n- *Monto pagado:* USD 10,80\n- *Monto en Bs:* Bs 10.951,63\n\n*Detalle del pago:*\n- *Fecha de pago:* 11/12/2026\n- *Forma de pago:* transferencia\n- *Banco:* 0102 - Banco de Venezuela\n- *Referencia:* iuyiuyi\n- *Titular:* KEYRA GONZALEZ YAHOO DSDE VENTAS\n- *Correo:* keyragonzalez@yahoo.com\n- *Notas:* uiuyi | Monto Bs: 5.475,82 (Tasa del pedido - Euro BCV: 1.014,04)\n\nQuedamos atentos para cualquier consulta.', 1, '2026-12-11 09:43:18', '2026-12-11 13:42:50');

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
  `pedido_id` int(10) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `notificaciones_panel`
--

INSERT INTO `notificaciones_panel` (`id`, `tipo`, `titulo`, `mensaje`, `data_json`, `pedido_id`, `created_at`) VALUES
(39, 'pedido_web', 'Nuevo pedido web por validar', 'Pedido #198 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $21.60.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":198,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":21.6,\"origen\":\"tienda_web\"}', 198, '2026-12-08 17:58:56'),
(40, 'pago_confirmacion', 'Confirmacion de pago recibida', 'Cliente: KEYRA GONZALEZ YAHOO DSDE VENTAS (CLI-001)\nTel: 04144979139\nCorreo: keyragonzalez@yahoo.com\nPedido: PED-000001\nMonto: 21,60 EUR\nForma: pago_movil\nBanco: 0102 - Banco de Venezuela\nRef: 123\nTitular: KEYRA GONZALEZ YAHOO DSDE VENTAS\nCI/RIF: 7144090\nNotas: pgao primera', '{\"pedido_id\":198,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"cliente_telefono\":\"04144979139\",\"cliente_email\":\"keyragonzalez@yahoo.com\",\"numero_pedido\":\"PED-000001\",\"monto\":21.6,\"moneda\":\"EUR\",\"forma_pago\":\"pago_movil\",\"referencia\":\"123\"}', 198, '2026-12-08 18:06:42'),
(41, 'pago_confirmacion', 'Confirmacion de pago recibida', 'Cliente: KEYRA GONZALEZ YAHOO DSDE VENTAS (CLI-001)\nTel: 04144979139\nCorreo: keyragonzalez@yahoo.com\nPedido: PED-000001\nMonto: 21,60 EUR\nForma: pago_movil\nBanco: 0102 - Banco de Venezuela\nRef: fgdfgdf\nTitular: KEYRA GONZALEZ YAHOO DSDE VENTAS\nCI/RIF: y654654654\nNotas: 546546', '{\"pedido_id\":198,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"cliente_telefono\":\"04144979139\",\"cliente_email\":\"keyragonzalez@yahoo.com\",\"numero_pedido\":\"PED-000001\",\"monto\":21.6,\"moneda\":\"EUR\",\"forma_pago\":\"pago_movil\",\"referencia\":\"fgdfgdf\"}', 198, '2026-12-08 18:12:35'),
(42, 'pago_confirmacion', 'Confirmacion de pago recibida', 'Cliente: KEYRA GONZALEZ YAHOO DSDE VENTAS (CLI-001)\nTel: 04144979139\nCorreo: keyragonzalez@yahoo.com\nPedido: PED-000001\nMonto: 3,60 EUR\nForma: pago_movil\nBanco: 0102 - Banco de Venezuela\nRef: fgdfgdf\nTitular: KEYRA GONZALEZ YAHOO DSDE VENTAS\nCI/RIF: y654654654\nNotas: 546546', '{\"pedido_id\":198,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"cliente_telefono\":\"04144979139\",\"cliente_email\":\"keyragonzalez@yahoo.com\",\"numero_pedido\":\"PED-000001\",\"monto\":3.6,\"moneda\":\"EUR\",\"forma_pago\":\"pago_movil\",\"referencia\":\"fgdfgdf\"}', 198, '2026-12-08 18:38:38'),
(43, 'cliente_nuevo', 'Nuevo cliente registrado', 'Nombre: FULATONO DE TAL | Correo: wilmer_eduardo@hotmail.com | Teléfono: 04144979139 | Acceso a crédito: pendiente (solo contado).', '{\"cliente_id\":39,\"nombre\":\"FULATONO DE TAL\",\"email\":\"wilmer_eduardo@hotmail.com\",\"telefono\":\"04144979139\",\"origen\":\"web\",\"credito_aprobado\":0}', NULL, '2026-12-08 18:41:18'),
(44, 'pedido_web', 'Nuevo pedido web por validar', 'Pedido #199 del cliente FULATONO DE TAL (contado) por $24.00.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":199,\"cliente_id\":39,\"cliente_nombre\":\"FULATONO DE TAL\",\"tipo_pago\":\"contado\",\"total\":24,\"origen\":\"tienda_web\"}', 199, '2026-12-08 18:41:44'),
(45, 'pedido_web', 'Nuevo pedido web por validar', 'Pedido #200 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (contado) por $21.60.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":200,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"contado\",\"total\":21.6,\"origen\":\"tienda_web\"}', 200, '2026-12-08 18:44:01'),
(46, 'pedido_web', 'Nuevo pedido web por validar', 'Pedido #201 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $21.60.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":201,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":21.6,\"origen\":\"tienda_web\"}', 201, '2026-12-08 18:45:49'),
(47, 'pedido_web', 'Nuevo pedido web por validar', 'Pedido #202 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $32.40.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":202,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":32.4,\"origen\":\"tienda_web\"}', 202, '2026-12-08 18:50:12'),
(48, 'pago_confirmacion', 'Confirmacion de pago recibida', 'Cliente: KEYRA GONZALEZ YAHOO DSDE VENTAS (CLI-001)\nTel: 04144979139\nCorreo: keyragonzalez@yahoo.com\nPedido: PED-000202\nMonto: 16,20 EUR\nForma: pago_movil\nBanco: 0134 - Banesco\nRef: jhkjhk\nTitular: KEYRA GONZALEZ YAHOO DSDE VENTAS\nCI/RIF: jhkjhk\nNotas: hjkjhkhj', '{\"pedido_id\":202,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"cliente_telefono\":\"04144979139\",\"cliente_email\":\"keyragonzalez@yahoo.com\",\"numero_pedido\":\"PED-000202\",\"monto\":16.2,\"moneda\":\"EUR\",\"forma_pago\":\"pago_movil\",\"referencia\":\"jhkjhk\"}', 202, '2026-12-08 18:51:01'),
(49, 'pedido_web', 'Nuevo pedido de vendedor por validar', 'Pedido #203 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $10.80.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":203,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":10.8,\"origen\":\"portal_vendedor\"}', 203, '2026-12-08 18:55:54'),
(50, 'pedido_web', 'Nuevo pedido de vendedor por validar', 'Pedido #204 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $10.80.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":204,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":10.8,\"origen\":\"portal_vendedor\"}', 204, '2026-12-08 18:58:50'),
(51, 'pago_confirmacion', 'Confirmacion de pago recibida', 'Cliente: KEYRA GONZALEZ YAHOO DSDE VENTAS (CLI-001)\nTel: 04144979139\nCorreo: keyragonzalez@yahoo.com\nPedido: PED-000204\nMonto: 3,60 EUR\nForma: pago_movil\nBanco: 0102 - Banco de Venezuela\nRef: 3423423\nTitular: KEYRA GONZALEZ YAHOO DSDE VENTAS\nCI/RIF: 234234\nNotas: 34234', '{\"pedido_id\":204,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"cliente_telefono\":\"04144979139\",\"cliente_email\":\"keyragonzalez@yahoo.com\",\"numero_pedido\":\"PED-000204\",\"monto\":3.6,\"moneda\":\"EUR\",\"forma_pago\":\"pago_movil\",\"referencia\":\"3423423\"}', 204, '2026-12-08 19:02:15'),
(52, 'pedido_web', 'Nuevo pedido de vendedor por validar', 'Pedido #205 del cliente FULATONO DE TAL (contado) por $12.00.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":205,\"cliente_id\":39,\"cliente_nombre\":\"FULATONO DE TAL\",\"tipo_pago\":\"contado\",\"total\":12,\"origen\":\"portal_vendedor\"}', 205, '2026-12-08 19:16:27'),
(53, 'pedido_web', 'Nuevo pedido de vendedor por validar', 'Pedido #206 del cliente FULATONO DE TAL (contado) por $12.00.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":206,\"cliente_id\":39,\"cliente_nombre\":\"FULATONO DE TAL\",\"tipo_pago\":\"contado\",\"total\":12,\"origen\":\"portal_vendedor\"}', 206, '2026-12-08 19:21:35'),
(54, 'pedido_web', 'Nuevo pedido de vendedor por validar', 'Pedido #207 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $21.60.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":207,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":21.6,\"origen\":\"portal_vendedor\"}', 207, '2026-12-08 19:23:14'),
(55, 'pago_confirmacion', 'Confirmacion de pago recibida', 'Cliente: KEYRA GONZALEZ YAHOO DSDE VENTAS (CLI-001)\nTel: 04144979139\nCorreo: keyragonzalez@yahoo.com\nPedido: PED-000207\nMonto: 5,40 EUR\nForma: Zelle\nBanco: 0105 - Banco Mercantil\nRef: 989898\nTitular: María díaz\nCI/RIF: 77665544\nNotas: Monto Bs: 5.493,96 (Tasa del pedido - Euro BCV: 1.017,40)', '{\"pedido_id\":207,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"cliente_telefono\":\"04144979139\",\"cliente_email\":\"keyragonzalez@yahoo.com\",\"numero_pedido\":\"PED-000207\",\"monto\":5.4,\"moneda\":\"EUR\",\"forma_pago\":\"Zelle\",\"referencia\":\"989898\"}', 207, '2026-12-08 19:29:34'),
(56, 'pedido_web', 'Nuevo pedido web por validar', 'Pedido #208 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (contado) por $32.40.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":208,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"contado\",\"total\":32.4,\"origen\":\"tienda_web\"}', 208, '2026-12-08 19:33:10'),
(57, 'pedido_web', 'Nuevo pedido de vendedor por validar', 'Pedido #209 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $21.60.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":209,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":21.6,\"origen\":\"portal_vendedor\"}', 209, '2026-12-09 12:31:42'),
(58, 'pedido_web', 'Nuevo pedido web por validar', 'Pedido #210 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $21.60.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":210,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":21.6,\"origen\":\"tienda_web\"}', 210, '2026-12-09 12:57:39'),
(59, 'pedido_web', 'Nuevo pedido de vendedor por validar', 'Pedido #211 del cliente FULATONO DE TAL (contado) por $12.00.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":211,\"cliente_id\":39,\"cliente_nombre\":\"FULATONO DE TAL\",\"tipo_pago\":\"contado\",\"total\":12,\"origen\":\"portal_vendedor\"}', 211, '2026-12-09 12:58:38'),
(60, 'pedido_web', 'Nuevo pedido de vendedor por validar', 'Pedido #212 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $21.60.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":212,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":21.6,\"origen\":\"portal_vendedor\"}', 212, '2026-12-09 12:59:03'),
(61, 'pedido_web', 'Nuevo pedido de vendedor por validar', 'Pedido #213 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $10.80.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":213,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":10.8,\"origen\":\"portal_vendedor\"}', 213, '2026-12-09 13:25:08'),
(62, 'pedido_web', 'Nuevo pedido de vendedor por validar', 'Pedido #214 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $10.80.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":214,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":10.8,\"origen\":\"portal_vendedor\"}', 214, '2026-12-09 13:35:36'),
(63, 'cliente_nuevo', 'Nuevo cliente registrado', 'Nombre: Desconocido | Correo: wilmere.vargas@yahoo.com | Teléfono: 95144979139 | Acceso a crédito: pendiente (solo contado).', '{\"cliente_id\":40,\"nombre\":\"Desconocido\",\"email\":\"wilmere.vargas@yahoo.com\",\"telefono\":\"95144979139\",\"origen\":\"web\",\"credito_aprobado\":0}', NULL, '2026-12-09 13:51:31'),
(64, 'pedido_web', 'Nuevo pedido web por validar', 'Pedido #215 del cliente Desconocido (contado) por $12.00.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":215,\"cliente_id\":40,\"cliente_nombre\":\"Desconocido\",\"tipo_pago\":\"contado\",\"total\":12,\"origen\":\"tienda_web\"}', 215, '2026-12-09 13:56:59'),
(65, 'pedido_web', 'Nuevo pedido de vendedor por validar', 'Pedido #216 del cliente Desconocido (credito) por $11.40.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":216,\"cliente_id\":40,\"cliente_nombre\":\"Desconocido\",\"tipo_pago\":\"credito\",\"total\":11.4,\"origen\":\"portal_vendedor\"}', 216, '2026-12-09 14:03:58'),
(66, 'pedido_web', 'Nuevo pedido web por validar', 'Pedido #217 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $21.60.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":217,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":21.6,\"origen\":\"tienda_web\"}', 217, '2026-12-11 13:03:52'),
(67, 'pedido_web', 'Nuevo pedido web por validar', 'Pedido #218 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $10.80.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":218,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":10.8,\"origen\":\"tienda_web\"}', 218, '2026-12-11 13:14:17'),
(68, 'pedido_web', 'Nuevo pedido web por validar', 'Pedido #219 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (contado) por $10.80.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":219,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"contado\",\"total\":10.8,\"origen\":\"tienda_web\"}', 219, '2026-12-11 13:15:13'),
(72, 'pedido_web', 'Nuevo pedido web por validar', 'Pedido #220 del cliente KEYRA GONZALEZ YAHOO DSDE VENTAS (credito) por $10.80.\nQueda en borrador para validación, verificación de mercancía y programación de cuotas.', '{\"pedido_id\":220,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"tipo_pago\":\"credito\",\"total\":10.8,\"origen\":\"tienda_web\"}', 220, '2026-12-11 13:40:46'),
(73, 'pedido_whatsapp', 'Nuevo pedido web avisado por WhatsApp', '*Mia\'s Store - Nuevo pedido en la web*\n\nAlguien en la web está haciendo un trámite de Pedidos.\n\n*Datos del cliente:*\n- Nombre: KEYRA GONZALEZ YAHOO DSDE VENTAS\n- RIF/CI: 11354201\n- Teléfono: 04144979139\n- Correo: keyragonzalez@yahoo.com\n\n*Datos del pedido:*\n- Pedido: PED-000220\n- Tipo de pago: Crédito\n- Total: 10,80 EUR\n- Artículos: 1\n- Entrega: Local\n- Fecha: 2026-12-11\n\nVerificar en el panel: Pedidos / Notificaciones.', '{\"pedido_id\":220,\"cliente_id\":38,\"canal\":\"whatsapp\",\"destinos\":[\"584144979139\",\"584244032682\"],\"enviados\":2}', 220, '2026-12-11 13:40:46'),
(74, 'pago_confirmacion', 'Confirmacion de pago recibida', 'Cliente: KEYRA GONZALEZ YAHOO DSDE VENTAS (CLI-001)\nTel: 04144979139\nCorreo: keyragonzalez@yahoo.com\nPedido: PED-000220\nMonto: 5,40 EUR\nForma: transferencia\nBanco: 0102 - Banco de Venezuela\nRef: iuyiuyi\nTitular: KEYRA GONZALEZ YAHOO DSDE VENTAS\nNotas: uiuyi', '{\"pedido_id\":220,\"cliente_id\":38,\"cliente_nombre\":\"KEYRA GONZALEZ YAHOO DSDE VENTAS\",\"cliente_telefono\":\"04144979139\",\"cliente_email\":\"keyragonzalez@yahoo.com\",\"numero_pedido\":\"PED-000220\",\"monto\":5.4,\"moneda\":\"EUR\",\"forma_pago\":\"transferencia\",\"referencia\":\"iuyiuyi\"}', 220, '2026-12-11 13:41:35'),
(75, 'pago_whatsapp', 'Confirmacion de pago avisada por WhatsApp', '*Mia\'s Store - Confirmacion de pago*\n\nUn cliente envio una confirmacion de pago desde la web.\n\n*Datos del cliente:*\n- Nombre: KEYRA GONZALEZ YAHOO DSDE VENTAS\n- Codigo: CLI-001\n- RIF/CI: 11354201\n- Telefono: 04144979139\n- Correo: keyragonzalez@yahoo.com\n- Tipo: Cliente\n\n*Datos del pedido/pago:*\n- Pedido: PED-000220\n- Monto pedido: 10,80 EUR\n- Monto reportado: 5,40 EUR\n- Forma de pago: transferencia\n- Banco: 0102 - Banco de Venezuela\n- Referencia: iuyiuyi\n- Titular: KEYRA GONZALEZ YAHOO DSDE VENTAS\n- Correo pago: keyragonzalez@yahoo.com\n- Fecha pago: 2026-12-11\n- Notas: uiuyi\n\nVerificar en el panel: Deudas y Cobros / Pedidos.', '{\"pedido_id\":220,\"cliente_id\":38,\"canal\":\"whatsapp\",\"enviados\":2}', 220, '2026-12-11 13:41:36'),
(76, 'cobranza_whatsapp', 'Agradecimiento por pago - PED-000220', '*Mia\'s Store*\n\nHola *KEYRA GONZALEZ YAHOO DSDE VENTAS*,\nGracias por su pago! Le compartimos el estado de las cuotas de su pedido *PED-000220*.\n\n*Pago registrado (mas reciente):*\n- #1 - 15/12/2026 - EUR 5,40 - Pagada el 11/12/2026 - transferencia - Banco: 0102 - Banco de Venezuela - Ref: iuyiuyi - Titular: KEYRA GONZALEZ YAHOO DSDE VENTAS\n- *Tasa (Euro):* Bs 1.014,04\n- *Monto en Bs:* Bs 5.475,82\n\n*Cuotas pendientes:*\n- #2 - 30/12/2026 - EUR 5,40 - Pendiente\n\n*Total pendiente:* EUR 5,40\n*Total pendiente en Bs:* Bs 5.475,82\n\nGracias por su preferencia!', '{\"pedido_id\":220,\"cliente_id\":38,\"telefono\":\"584144979139\",\"canal\":\"whatsapp\"}', 220, '2026-12-11 13:42:57');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `notificaciones_panel_lecturas`
--

CREATE TABLE `notificaciones_panel_lecturas` (
  `notificacion_id` int(10) UNSIGNED NOT NULL,
  `usuario_id` int(10) UNSIGNED NOT NULL,
  `leida_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `notificaciones_panel_lecturas`
--

INSERT INTO `notificaciones_panel_lecturas` (`notificacion_id`, `usuario_id`, `leida_at`) VALUES
(45, 1, '2026-12-11 09:34:55'),
(52, 1, '2026-12-11 09:47:34'),
(54, 1, '2026-12-11 09:33:50'),
(55, 1, '2026-12-11 09:33:50'),
(58, 1, '2026-12-11 09:47:31'),
(59, 1, '2026-12-11 09:33:35'),
(60, 1, '2026-12-11 09:33:39'),
(61, 1, '2026-12-11 09:47:14'),
(62, 1, '2026-12-11 09:34:46'),
(65, 1, '2026-12-11 09:34:19'),
(66, 1, '2026-12-11 09:46:48'),
(67, 1, '2026-12-11 09:33:25'),
(68, 1, '2026-12-11 09:33:11'),
(69, 1, '2026-12-11 09:29:17'),
(72, 1, '2026-12-11 09:40:58'),
(73, 1, '2026-12-11 09:40:58'),
(74, 1, '2026-12-11 09:41:48'),
(75, 1, '2026-12-11 09:41:48'),
(76, 1, '2026-12-11 09:43:10');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `pedidos`
--

INSERT INTO `pedidos` (`id`, `numero_pedido`, `cliente_id`, `factura_numero`, `fecha_factura`, `fecha_pedido`, `almacen_id`, `ubicacion_id`, `subtotal`, `descuento`, `descuento_giftcard`, `iva_tasa`, `iva_monto`, `igtf_tasa`, `igtf_monto`, `total`, `observaciones`, `usuario_id`, `procesado_por`, `procesado_at`, `entregado_at`, `entregado_por`, `fecha_despacho`, `es_delivery`, `tipo_entrega`, `motivo_anulacion`, `anulado_por`, `anulado_at`, `estado`, `moneda`, `tasa_cambio`, `modo_tasa`, `tipo_pago`, `num_cuotas`, `periodo_dias`, `direccion_envio`, `tasa_dolar_usada`) VALUES
(198, 'PED-000001', 38, NULL, '2026-12-08', '2026-12-08 04:00:00', NULL, NULL, 24.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 21.60, 'Pedido creado desde la tienda web (pendiente de validación por dashboard). | Nota cliente: gdfgdfgdf | Teléfono contacto: 04144979139', NULL, 1, '2026-12-08 13:59:35', '2026-12-08 14:02:18', 1, '2026-12-08 13:59:35', 1, 'Delivery Gratis', 'rwerwe', 1, '2026-12-08 14:39:27', 'anulada', 'EUR', 1017.400000, 'eur_bcv', 'credito', 6, 15, 'CIUDAD ALIANZA', NULL),
(199, 'PED-000199', 39, NULL, NULL, '2026-12-08 04:00:00', NULL, NULL, 24.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 24.00, 'Pedido creado desde la tienda web (pendiente de validación por dashboard). | Nota cliente: wilmer | Teléfono contacto: 04144979139', NULL, 1, '2026-12-08 14:42:12', '2026-12-08 14:42:32', 1, '2026-12-08 14:42:12', 1, 'Delivery Pago', NULL, NULL, NULL, 'procesada', 'EUR', 1017.400000, 'eur_bcv', 'contado', NULL, NULL, 'CIDAD ALAIZNA', NULL),
(200, 'PED-000200', 38, NULL, '2026-12-08', '2026-12-08 04:00:00', NULL, NULL, 24.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 21.60, 'Pedido creado desde la tienda web (pendiente de validación por dashboard). | Nota cliente: yrtyrtyrty | Teléfono contacto: 04144979139', NULL, 1, '2026-12-08 14:44:33', '2026-12-08 14:44:39', 1, '2026-12-08 14:44:33', 1, 'Encomienda', NULL, NULL, NULL, 'procesada', 'EUR', 1017.400000, 'eur_bcv', 'credito', 2, 15, 'CIUDAD ALIANZA', NULL),
(201, 'PED-000201', 38, NULL, NULL, '2026-12-08 04:00:00', NULL, NULL, 24.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 21.60, 'Pedido creado desde la tienda web (pendiente de validación por dashboard). | Nota cliente: tytryrty | Teléfono contacto: 04144979139', NULL, 1, '2026-12-08 14:46:01', '2026-12-08 14:46:06', 1, '2026-12-08 14:46:01', 1, 'Delivery Gratis', NULL, NULL, NULL, 'procesada', 'EUR', 1017.400000, 'eur_bcv', 'credito', 1, 15, 'CIUDAD ALIANZA', NULL),
(202, 'PED-000202', 38, NULL, NULL, '2026-12-08 04:00:00', NULL, NULL, 36.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 32.40, 'Pedido creado desde la tienda web (pendiente de validación por dashboard). | Nota cliente: dsfsdfsd | Teléfono contacto: 04144979139', NULL, 1, '2026-12-08 14:50:26', '2026-12-08 14:50:31', 1, '2026-12-08 14:50:26', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1017.400000, 'eur_bcv', 'credito', 2, 15, 'CIUDAD ALIANZA', NULL),
(203, 'PED-000203', 38, NULL, NULL, '2026-12-08 04:00:00', NULL, NULL, 12.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 10.80, 'Pedido creado por vendedor desde el portal (pendiente de validación por dashboard). | Nota cliente: gdfgdfgdf | Teléfono contacto: 04144979139', 7, 7, '2026-12-08 14:56:38', '2026-12-08 15:03:15', 1, '2026-12-08 14:56:38', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1017.400000, 'eur_bcv', 'credito', 4, 15, 'CIUDAD ALIANZA', NULL),
(204, 'PED-000204', 38, NULL, NULL, '2026-12-08 04:00:00', NULL, NULL, 12.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 10.80, 'Pedido creado por vendedor desde el portal (pendiente de validación por dashboard). | Nota cliente: dfgdfg | Teléfono contacto: 04144979139', 7, 1, '2026-12-08 14:59:23', '2026-12-08 15:00:00', 1, '2026-12-08 14:59:23', 1, 'Encomienda', NULL, NULL, NULL, 'procesada', 'EUR', 1017.400000, 'eur_bcv', 'credito', 3, 15, 'CIUDAD ALIANZA', NULL),
(205, 'PED-000205', 39, NULL, NULL, '2026-12-08 04:00:00', NULL, NULL, 12.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 12.00, 'Pedido creado por vendedor desde el portal (pendiente de validación por dashboard). | Nota cliente: fsdfsd | Teléfono contacto: 04144979139', 7, 1, '2026-12-08 15:16:43', NULL, NULL, '2026-12-08 15:16:43', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1017.400000, 'eur_bcv', 'contado', NULL, NULL, 'fsdfsdfsd', NULL),
(206, 'PED-000206', 39, NULL, NULL, '2026-12-08 04:00:00', NULL, NULL, 12.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 12.00, 'Pedido creado por vendedor desde el portal (pendiente de validación por dashboard). | Nota cliente: hgjgh | Teléfono contacto: 04144979139', 7, 1, '2026-12-08 15:21:46', NULL, NULL, '2026-12-08 15:21:46', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1017.400000, 'eur_bcv', 'contado', NULL, NULL, 'ghjghj', NULL),
(207, 'PED-000207', 38, NULL, NULL, '2026-12-08 04:00:00', NULL, NULL, 24.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 21.60, 'Pedido creado por vendedor desde el portal (pendiente de validación por dashboard). | Nota cliente: jghjghjgh | Teléfono contacto: 04144979139', 7, 1, '2026-12-08 15:23:27', '2026-12-08 15:23:30', 1, '2026-12-08 15:23:27', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1017.400000, 'eur_bcv', 'credito', 4, 15, 'CIUDAD ALIANZA', NULL),
(208, 'PED-000208', 38, NULL, NULL, '2026-12-08 04:00:00', NULL, NULL, 36.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 32.40, 'Pedido creado desde la tienda web (pendiente de validación por dashboard). | Nota cliente: Jdjdjdjd | Teléfono contacto: 04144979139', NULL, 1, '2026-12-08 15:33:47', '2026-12-08 15:34:01', 1, '2026-12-08 15:33:47', 1, 'Delivery Pago', NULL, NULL, NULL, 'procesada', 'EUR', 1017.400000, 'eur_bcv', 'contado', NULL, NULL, 'CIUDAD ALIANZA', NULL),
(209, 'PED-000209', 38, NULL, NULL, '2026-12-09 04:00:00', NULL, NULL, 24.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 21.60, 'Pedido creado por vendedor desde el portal (pendiente de validación por dashboard). | Nota cliente: vxcvxc | Teléfono contacto: 04144979139', 7, NULL, NULL, NULL, NULL, NULL, 0, 'Local', NULL, NULL, NULL, 'borrador', 'USDT', 1099.970000, 'usdt', 'credito', 2, 15, 'CIUDAD ALIANZA', NULL),
(210, 'PED-000210', 38, NULL, NULL, '2026-12-09 04:00:00', NULL, NULL, 24.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 21.60, 'Pedido creado desde la tienda web (pendiente de validación por dashboard). | Nota cliente: fsdfsdf | Teléfono contacto: 04144979139', NULL, 1, '2026-12-09 20:04:30', NULL, NULL, '2026-12-09 20:04:30', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1017.340000, 'eur_bcv', 'credito', 2, 15, 'CIUDAD ALIANZA', NULL),
(211, 'PED-000211', 39, NULL, NULL, '2026-12-09 04:00:00', NULL, NULL, 12.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 12.00, 'Pedido creado por vendedor desde el portal (pendiente de validación por dashboard). | Nota cliente: cvbxcv | Teléfono contacto: 04144979139', 7, NULL, NULL, NULL, NULL, NULL, 0, 'Local', NULL, NULL, NULL, 'borrador', 'EUR', 1017.340000, 'eur_bcv', 'contado', NULL, NULL, 'cvbcxvb', NULL),
(212, 'PED-000212', 38, NULL, NULL, '2026-12-09 04:00:00', NULL, NULL, 24.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 21.60, 'Pedido creado por vendedor desde el portal (pendiente de validación por dashboard). | Nota cliente: bnvbnvb | Teléfono contacto: 04144979139', 7, 1, '2026-12-09 20:04:15', NULL, NULL, '2026-12-09 20:04:15', 0, 'Local', NULL, NULL, NULL, 'procesada', 'USDT', 1099.970000, 'usdt', 'credito', 2, 15, 'CIUDAD ALIANZA', NULL),
(213, 'PED-000213', 38, NULL, NULL, '2026-12-09 04:00:00', NULL, NULL, 12.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 10.80, 'Pedido creado por vendedor desde el portal (pendiente de validación por dashboard). | Nota cliente: jghjgh | Teléfono contacto: 04144979139', 7, 7, '2026-12-09 09:25:08', '2026-12-09 09:25:08', 7, '2026-12-09 09:25:08', 0, 'Local', NULL, NULL, NULL, 'procesada', 'USDT', 1099.970000, 'usdt', 'credito', 2, 15, 'CIUDAD ALIANZA', NULL),
(214, 'PED-000214', 38, NULL, NULL, '2026-12-09 04:00:00', NULL, NULL, 12.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 10.80, 'Pedido creado por vendedor desde el portal (pendiente de validación por dashboard). | Nota cliente: jhjghj | Teléfono contacto: 04144979139', 7, 7, '2026-12-09 09:36:26', '2026-12-09 09:36:55', 7, '2026-12-09 09:36:26', 1, 'Encomienda', NULL, NULL, NULL, 'procesada', 'EUR', 1017.340000, 'eur_bcv', 'credito', 2, 15, 'CIUDAD ALIANZA', NULL),
(215, 'PED-000215', 40, NULL, NULL, '2026-12-09 04:00:00', NULL, NULL, 12.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 12.00, 'Pedido creado desde la tienda web (pendiente de validación por dashboard). | Nota cliente: Pago | Teléfono contacto: 04144979139', NULL, 1, '2026-12-09 09:57:50', '2026-12-09 09:58:22', 1, '2026-12-09 09:57:50', 1, 'En Mano', NULL, NULL, NULL, 'procesada', 'USDT', 1099.970000, 'usdt', 'contado', NULL, NULL, 'Jddjjdjd', NULL),
(216, 'PED-000216', 40, NULL, NULL, '2026-12-09 04:00:00', NULL, NULL, 12.00, 0.00, 5.00, 0.00, 0.00, 0.00, 0.00, 11.40, 'Pedido creado por vendedor desde el portal (pendiente de validación por dashboard). | Nota cliente: Wilmer | Teléfono contacto: 04144979139', 7, 7, '2026-12-09 10:06:26', '2026-12-09 10:06:41', 7, '2026-12-09 10:06:26', 1, 'Encomienda', NULL, NULL, NULL, 'procesada', 'EUR', 1017.340000, 'eur_bcv', 'credito', 2, 15, NULL, NULL),
(217, 'PED-000217', 38, NULL, NULL, '2026-12-11 04:00:00', NULL, NULL, 24.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 21.60, 'Pedido creado desde la tienda web (pendiente de validación por dashboard). | Nota cliente: fsdfsd | Teléfono contacto: 04144979139', NULL, NULL, NULL, NULL, NULL, NULL, 1, 'En Mano', NULL, NULL, NULL, 'borrador', 'USDT', 1098.220000, 'usdt', 'credito', 2, 15, 'CIUDAD ALIANZA', NULL),
(218, 'PED-000218', 38, NULL, NULL, '2026-12-11 04:00:00', NULL, NULL, 12.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 10.80, 'Pedido creado desde la tienda web (pendiente de validación por dashboard). | Nota cliente: gdftgdfgdf | Teléfono contacto: 04144979139', NULL, NULL, NULL, NULL, NULL, NULL, 0, 'Local', NULL, NULL, NULL, 'borrador', 'EUR', 1014.040000, 'eur_bcv', 'credito', 2, 15, 'CIUDAD ALIANZA', NULL),
(219, 'PED-000219', 38, NULL, NULL, '2026-12-11 04:00:00', NULL, NULL, 12.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 10.80, 'Pedido creado desde la tienda web (pendiente de validación por dashboard). | Nota cliente: mbnm | Teléfono contacto: 04144979139', NULL, NULL, NULL, NULL, NULL, NULL, 0, 'Local', NULL, NULL, NULL, 'borrador', 'EUR', 1014.040000, 'eur_bcv', 'contado', NULL, NULL, 'CIUDAD ALIANZA', NULL),
(220, 'PED-000220', 38, NULL, NULL, '2026-12-11 04:00:00', NULL, NULL, 12.00, 0.00, 10.00, 0.00, 0.00, 0.00, 0.00, 10.80, 'Pedido creado desde la tienda web (pendiente de validación por dashboard). | Nota cliente: utyuty | Teléfono contacto: 04144979139', NULL, 1, '2026-12-11 09:41:18', NULL, NULL, '2026-12-11 09:41:18', 0, 'Local', NULL, NULL, NULL, 'procesada', 'EUR', 1014.040000, 'eur_bcv', 'credito', 2, 15, 'CIUDAD ALIANZA', NULL);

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `pedido_detalle`
--

INSERT INTO `pedido_detalle` (`id`, `pedido_id`, `producto_id`, `tipo_linea`, `combo_id`, `almacen_id`, `ubicacion_id`, `cantidad`, `costo_unitario`, `precio`, `descuento`, `importe`, `lote`, `fecha_vencimiento`, `created_at`, `updated_at`) VALUES
(146, 198, 755, 'producto', NULL, 1, 1, 2, 5.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-08 17:59:30', '2026-12-08 17:59:30'),
(147, 199, 755, 'producto', NULL, 1, 1, 2, 5.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-08 18:41:44', '2026-12-08 18:41:44'),
(149, 200, 755, 'producto', NULL, 1, 1, 2, 5.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-08 18:44:33', '2026-12-08 18:44:33'),
(150, 201, 756, 'producto', NULL, 1, 1, 2, 5.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-08 18:45:49', '2026-12-08 18:45:49'),
(151, 202, 755, 'producto', NULL, 1, 1, 3, 5.00, 12.00, 0.00, 36.00, NULL, NULL, '2026-12-08 18:50:12', '2026-12-08 18:50:12'),
(152, 203, 755, 'producto', NULL, 1, 1, 1, 5.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-08 18:55:54', '2026-12-08 18:55:54'),
(153, 204, 756, 'producto', NULL, 1, 1, 1, 5.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-08 18:58:50', '2026-12-08 18:58:50'),
(154, 205, 756, 'producto', NULL, 1, 1, 1, 5.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-08 19:16:27', '2026-12-08 19:16:27'),
(155, 206, 756, 'producto', NULL, 1, 1, 1, 5.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-08 19:21:35', '2026-12-08 19:21:35'),
(156, 207, 756, 'producto', NULL, 1, 1, 2, 5.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-08 19:23:14', '2026-12-08 19:23:14'),
(157, 208, 756, 'producto', NULL, 1, 1, 3, 5.00, 12.00, 0.00, 36.00, NULL, NULL, '2026-12-08 19:33:10', '2026-12-08 19:33:10'),
(158, 209, 756, 'producto', NULL, 1, 1, 2, 5.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-09 12:31:42', '2026-12-09 12:31:42'),
(159, 210, 756, 'producto', NULL, 1, 1, 2, 5.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-09 12:57:39', '2026-12-09 12:57:39'),
(160, 211, 756, 'producto', NULL, 1, 1, 1, 5.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-09 12:58:38', '2026-12-09 12:58:38'),
(161, 212, 755, 'producto', NULL, 1, 1, 2, 5.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-09 12:59:03', '2026-12-09 12:59:03'),
(162, 213, 756, 'producto', NULL, 1, 1, 1, 5.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-09 13:25:08', '2026-12-09 13:25:08'),
(163, 214, 756, 'producto', NULL, 1, 1, 1, 5.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-09 13:35:36', '2026-12-09 13:35:36'),
(164, 215, 756, 'producto', NULL, 1, 1, 1, 5.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-09 13:56:59', '2026-12-09 13:56:59'),
(165, 216, 755, 'producto', NULL, 1, 1, 1, 5.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-09 14:03:58', '2026-12-09 14:03:58'),
(166, 217, 755, 'producto', NULL, 1, 1, 2, 5.00, 12.00, 0.00, 24.00, NULL, NULL, '2026-12-11 13:03:52', '2026-12-11 13:03:52'),
(167, 218, 755, 'producto', NULL, 1, 1, 1, 5.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-11 13:14:17', '2026-12-11 13:14:17'),
(168, 219, 755, 'producto', NULL, 1, 1, 1, 5.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-11 13:15:13', '2026-12-11 13:15:13'),
(169, 220, 755, 'producto', NULL, 1, 1, 1, 5.00, 12.00, 0.00, 12.00, NULL, NULL, '2026-12-11 13:40:46', '2026-12-11 13:40:46');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `permissions`
--

CREATE TABLE `permissions` (
  `id` int(10) UNSIGNED NOT NULL,
  `code` varchar(80) NOT NULL,
  `module` varchar(50) NOT NULL,
  `description` varchar(255) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `productos`
--

INSERT INTO `productos` (`id`, `producto_base_id`, `es_base`, `idestatus`, `idcategoria`, `idsubcategoria`, `idmarca`, `idmodelo`, `idcolor`, `idtalla`, `idunidad`, `nombre`, `descripcion`, `sku_base`, `codigo_producto`, `codigo_detalle`, `codigo_barras`, `tipo`, `estrellas`, `costo`, `precio`, `preciofull`, `stock`, `stock_inicial`, `stock_minimo`, `stock_maximo`, `unidad_medida`, `imagen`, `created_at`, `updated_at`) VALUES
(647, NULL, 1, 1, 15, 42, 1, 8, 1, 1, 2, 'BODY', 'BODYS', 'P-00647', 'P-00647', NULL, NULL, NULL, '4.0', 5.00, 12.00, 11.00, 0, 0, 1, 100, 'PZA', 'prod_647_928d3e76.jpg', '2026-12-08 16:54:58', '2026-12-09 23:10:05');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `producto_almacen`
--

INSERT INTO `producto_almacen` (`id`, `producto_id`, `almacen_id`, `sku_almacen`, `ubicacion_preferida_id`, `stock_minimo`, `stock_maximo`, `idestatus`, `created_at`, `updated_at`) VALUES
(830, 755, 1, 'ALM01-', 1, 0, NULL, 1, '2026-12-08 16:54:58', '2026-12-08 16:54:58'),
(831, 756, 1, 'ALM01--756', 1, 0, NULL, 1, '2026-12-08 16:55:24', '2026-12-08 16:55:24');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `producto_detalles`
--

INSERT INTO `producto_detalles` (`id`, `producto_id`, `sku`, `codigo_detalle`, `codigo_barras`, `idcolor`, `idtalla`, `costo`, `precio`, `preciofull`, `stock`, `stock_inicial`, `stock_minimo`, `stock_maximo`, `idestatus`, `legacy_producto_id`, `created_at`, `updated_at`) VALUES
(755, 647, 'TMP-5F13B05C-1', 'P-00647-D755', NULL, 11, 3, 5.00, 12.00, 11.00, 8, 20, 1, 100, 1, NULL, '2026-12-08 16:54:58', '2026-12-11 13:41:18'),
(756, 647, 'TMP-1414CFBE-2', 'P-00647-D756', NULL, 13, 4, 5.00, 12.00, 11.00, 0, 15, 1, 100, 1, NULL, '2026-12-08 16:55:24', '2026-12-10 00:04:30');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `producto_imagenes`
--

INSERT INTO `producto_imagenes` (`id`, `producto_id`, `imagen`, `orden`, `created_at`) VALUES
(31, 647, 'prod_647_928d3e76.jpg', 0, '2026-12-09 12:24:07');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `producto_resenas`
--

CREATE TABLE `producto_resenas` (
  `id` int(10) UNSIGNED NOT NULL,
  `producto_id` int(10) UNSIGNED NOT NULL,
  `cliente_id` int(10) UNSIGNED DEFAULT NULL,
  `usuario_id` int(10) UNSIGNED DEFAULT NULL,
  `nombre_autor` varchar(120) NOT NULL DEFAULT '',
  `calificacion` tinyint(3) UNSIGNED DEFAULT NULL,
  `tipo` varchar(20) NOT NULL DEFAULT 'resena',
  `comentario` text NOT NULL,
  `respuesta` text DEFAULT NULL,
  `respuesta_nombre` varchar(120) DEFAULT NULL,
  `respuesta_at` datetime DEFAULT NULL,
  `idestatus` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `producto_resenas`
--

INSERT INTO `producto_resenas` (`id`, `producto_id`, `cliente_id`, `usuario_id`, `nombre_autor`, `calificacion`, `tipo`, `comentario`, `respuesta`, `respuesta_nombre`, `respuesta_at`, `idestatus`, `created_at`, `updated_at`) VALUES
(1, 647, NULL, NULL, 'wiler', 5, 'resena', 'buena tienda', NULL, NULL, NULL, 1, '2026-12-09 23:09:47', '2026-12-09 23:09:47'),
(2, 647, NULL, NULL, 'wiler', 3, 'resena', 'buena tienda', NULL, NULL, NULL, 1, '2026-12-09 23:10:05', '2026-12-09 23:10:05'),
(3, 647, NULL, NULL, 'wiler', 5, 'pregunta', 'tienes eistenia?', NULL, NULL, NULL, 1, '2026-12-09 23:10:32', '2026-12-09 23:10:32'),
(4, 647, NULL, NULL, 'wiler', 5, 'recomendacion', 'ipoipoiepqwoinepoqiwpieqpwlinepowqneq', NULL, NULL, NULL, 1, '2026-12-09 23:10:46', '2026-12-09 23:10:46');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles`
--

CREATE TABLE `roles` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(60) NOT NULL,
  `description` varchar(255) NOT NULL DEFAULT '',
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `subcategorias`
--

INSERT INTO `subcategorias` (`id`, `idcategoria`, `idestatus`, `nombre`) VALUES
(42, 15, 1, 'BODYS'),
(43, 15, 1, 'BLUSAS'),
(44, 16, 1, 'BOLSO CLASICO');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
(103, 'VES', 'AJU', 1020.00, 'ajustada', '2026-12-07 12:28:00', '2026-12-07 12:29:04', '2026-12-07 12:29:04'),
(104, 'VES', 'USDT', 1087.83, 'usdt', '2026-12-08 00:00:00', '2026-12-08 12:20:09', '2026-12-08 12:20:09'),
(105, 'VES', 'USD', 936.96, 'bcv', '2026-12-08 00:00:00', '2026-12-08 12:20:09', '2026-12-08 12:20:09'),
(106, 'VES', 'EUR', 1017.40, 'bcv', '2026-12-08 00:00:00', '2026-12-08 12:20:09', '2026-12-08 12:20:09'),
(107, 'VES', 'AJU', 1020.00, 'ajustada', '2026-12-08 00:00:00', '2026-12-08 12:20:09', '2026-12-08 12:20:09'),
(108, 'VES', 'AJU', 1040.00, 'ajustada', '2026-12-08 15:24:00', '2026-12-08 15:25:04', '2026-12-08 15:25:04'),
(109, 'VES', 'USDT', 1099.97, 'usdt', '2026-12-09 00:00:00', '2026-12-09 12:03:36', '2026-12-09 12:03:36'),
(110, 'VES', 'USD', 937.35, 'bcv', '2026-12-09 00:00:00', '2026-12-09 12:03:37', '2026-12-09 12:03:37'),
(111, 'VES', 'EUR', 1017.34, 'bcv', '2026-12-09 00:00:00', '2026-12-09 12:03:37', '2026-12-09 12:03:37'),
(112, 'VES', 'AJU', 1040.00, 'ajustada', '2026-12-09 00:00:00', '2026-12-09 12:03:37', '2026-12-09 12:03:37'),
(113, 'VES', 'USD', 938.40, 'bcv', '2026-12-10 00:00:00', '2026-12-09 23:07:11', '2026-12-09 23:07:11'),
(114, 'VES', 'EUR', 1021.45, 'bcv', '2026-12-10 00:00:00', '2026-12-09 23:07:11', '2026-12-09 23:07:11'),
(115, 'VES', 'AJU', 1040.00, 'ajustada', '2026-12-10 00:00:00', '2026-12-09 23:07:12', '2026-12-09 23:07:12'),
(116, 'VES', 'USD', 939.32, 'bcv', '2026-12-11 00:00:00', '2026-12-11 12:34:22', '2026-12-11 12:34:22'),
(117, 'VES', 'EUR', 1014.04, 'bcv', '2026-12-11 00:00:00', '2026-12-11 12:34:22', '2026-12-11 12:34:22'),
(118, 'VES', 'USDT', 1098.22, 'usdt', '2026-12-11 00:00:00', '2026-12-11 12:34:23', '2026-12-11 12:34:23'),
(119, 'VES', 'AJU', 1040.00, 'ajustada', '2026-12-11 00:00:00', '2026-12-11 12:34:23', '2026-12-11 12:34:23');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `testimonios_clientes`
--

CREATE TABLE `testimonios_clientes` (
  `id` int(10) UNSIGNED NOT NULL,
  `nombre_cliente` varchar(120) NOT NULL DEFAULT '',
  `opinion` text NOT NULL,
  `calificacion` tinyint(3) UNSIGNED DEFAULT NULL,
  `tipo_media` varchar(10) NOT NULL DEFAULT 'imagen',
  `archivo` varchar(255) DEFAULT NULL,
  `idestatus` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `testimonios_clientes`
--

INSERT INTO `testimonios_clientes` (`id`, `nombre_cliente`, `opinion`, `calificacion`, `tipo_media`, `archivo`, `idestatus`, `created_at`, `updated_at`) VALUES
(1, 'Daria Pia', 'excelente atencion', 4, 'imagen', 'testimonio_20261210_005442_1d81a44e.jpg', 1, '2026-12-09 23:54:42', '2026-12-09 23:54:42');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `ubicaciones`
--

INSERT INTO `ubicaciones` (`id`, `almacen_id`, `vitrina`, `caja`, `posicion`, `nivel`, `estante`, `pasillo`, `sector`, `zona`, `area`, `general`, `idtipo_ubicacion`, `codigo`, `nombre`, `ruta`, `ruta_nombre`, `profundidad`, `es_default`, `idestatus`, `created_at`, `updated_at`) VALUES
(1, 1, '', '', '', '', '', '', '', '', '', 'General', 1, 'GEN', 'General', 'General', 'General', 0, 1, 1, '2026-10-29 22:22:09', '2026-12-01 00:09:50');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
(19, 'Carton de Huevos', 'CTN', 1, '2026-11-30 15:34:32', '2026-11-30 15:34:32'),
(20, 'Pies', 'PIES', 1, '2026-12-08 16:34:28', '2026-12-08 16:34:40'),
(21, 'Pulgadas', 'PLGS', 1, '2026-12-08 16:35:07', '2026-12-08 16:35:07');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `users`
--

INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `telefono`, `pregunta_seguridad`, `respuesta_seguridad_hash`, `is_active`, `is_staff`, `is_superuser`, `last_login`, `created_at`, `updated_at`) VALUES
(1, 'Wilmer Vargas', 'wilmere.vargas@gmail.com', '$argon2id$v=19$m=65536,t=4,p=1$WlNoV3kyUGVqZUJJUklCVg$3YBsArJK1BF3jprph0L2qcXEBy5FHFhmjyOr8pDDlAM', NULL, NULL, NULL, 1, 1, 1, '2026-12-11 09:40:13', '2026-11-23 10:42:59', '2026-12-11 09:40:13'),
(7, 'Michelle Vargas', 'miichevargas46@gmail.com', '$argon2id$v=19$m=65536,t=4,p=1$TDBqeXRocG9ObWpxM0hBdg$sR6LA8ZG23g2KLfSQB///GP0qj0a/LteQ2YdabalFR4', NULL, NULL, NULL, 1, 1, 0, '2026-12-09 19:56:21', '2026-11-30 11:19:30', '2026-12-09 19:56:21'),
(29, 'KEYRA GONZALEZ YAHOO DSDE VENTAS', 'keyragonzalez@yahoo.com', '$2y$10$N4FgwKwcqRjR8ayPiczN5OrZ1ku9JQxKzkF9mmtgGSMWYW6Q/6s0C', '04144979139', NULL, NULL, 1, 0, 0, NULL, '2026-12-08 13:52:30', '2026-12-08 13:54:24'),
(30, 'FULATONO DE TAL', 'wilmer_eduardo@hotmail.com', '$2y$10$gknQPxe2E/tVpebjznsREecgt2lRWMVsp0fbQTemt9bdq1MCk4MEm', '04144979139', '¿En qué ciudad naciste?', '$2y$10$U3ZXHBllpEeOPYwghjq11eDuUTMLbofzCgXBdOcadQKdx2EuMLNwe', 1, 0, 0, NULL, '2026-12-08 14:41:18', '2026-12-08 15:01:53'),
(31, 'Desconocido', 'wilmere.vargas@yahoo.com', '$2y$10$MIgpi32OcDEpwBRql5wSKexlwnPYF5pjPPF.U7BQebXsc/RhkPbAe', '95144979139', '¿En qué ciudad naciste?', '$2y$10$kXQ6DCj4VD2P949KBrc81eauZbuiJTm3uvXb6jqmfhhp0BIzCqzBW', 1, 0, 0, NULL, '2026-12-09 09:51:31', '2026-12-09 09:51:31');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `user_permissions`
--

CREATE TABLE `user_permissions` (
  `user_id` int(10) UNSIGNED NOT NULL,
  `permission_id` int(10) UNSIGNED NOT NULL,
  `allowed` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `user_roles`
--

CREATE TABLE `user_roles` (
  `user_id` int(10) UNSIGNED NOT NULL,
  `role_id` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
(19, 7),
(20, 7),
(21, 7),
(22, 7),
(23, 7),
(24, 7),
(25, 7),
(27, 7),
(28, 7),
(29, 7),
(30, 7),
(31, 7);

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
  ADD KEY `idx_np_created` (`created_at`),
  ADD KEY `idx_np_pedido` (`pedido_id`);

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
-- Indices de la tabla `producto_resenas`
--
ALTER TABLE `producto_resenas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_resena_producto` (`producto_id`,`idestatus`),
  ADD KEY `idx_resena_cliente` (`cliente_id`),
  ADD KEY `idx_resena_tipo` (`tipo`);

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
-- Indices de la tabla `testimonios_clientes`
--
ALTER TABLE `testimonios_clientes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_testimonio_estatus` (`idestatus`);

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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT de la tabla `clientes`
--
ALTER TABLE `clientes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- AUTO_INCREMENT de la tabla `cliente_verificaciones`
--
ALTER TABLE `cliente_verificaciones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=38;

--
-- AUTO_INCREMENT de la tabla `compra_detalle`
--
ALTER TABLE `compra_detalle`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=52;

--
-- AUTO_INCREMENT de la tabla `deudas_cobros`
--
ALTER TABLE `deudas_cobros`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=172;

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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=619;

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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=848;

--
-- AUTO_INCREMENT de la tabla `notificaciones_cliente`
--
ALTER TABLE `notificaciones_cliente`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT de la tabla `notificaciones_panel`
--
ALTER TABLE `notificaciones_panel`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=77;

--
-- AUTO_INCREMENT de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=221;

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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=170;

--
-- AUTO_INCREMENT de la tabla `permissions`
--
ALTER TABLE `permissions`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=191198;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=648;

--
-- AUTO_INCREMENT de la tabla `producto_almacen`
--
ALTER TABLE `producto_almacen`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=832;

--
-- AUTO_INCREMENT de la tabla `producto_detalles`
--
ALTER TABLE `producto_detalles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=757;

--
-- AUTO_INCREMENT de la tabla `producto_imagenes`
--
ALTER TABLE `producto_imagenes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT de la tabla `producto_resenas`
--
ALTER TABLE `producto_resenas`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=45;

--
-- AUTO_INCREMENT de la tabla `tallas`
--
ALTER TABLE `tallas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT de la tabla `tasas_cambio`
--
ALTER TABLE `tasas_cambio`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=120;

--
-- AUTO_INCREMENT de la tabla `testimonios_clientes`
--
ALTER TABLE `testimonios_clientes`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `tipos_ubicacion`
--
ALTER TABLE `tipos_ubicacion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=711;

--
-- AUTO_INCREMENT de la tabla `ubicaciones`
--
ALTER TABLE `ubicaciones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=113;

--
-- AUTO_INCREMENT de la tabla `unidades`
--
ALTER TABLE `unidades`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT de la tabla `users`
--
ALTER TABLE `users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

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
