-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 18-03-2026 a las 02:59:00
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `sorteosimmu`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `banners`
--

CREATE TABLE `banners` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `imagen` varchar(255) DEFAULT NULL,
  `enlace` varchar(255) DEFAULT NULL,
  `orden` int(11) NOT NULL DEFAULT 0,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `configuracion_landing`
--

CREATE TABLE `configuracion_landing` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `clave` varchar(255) NOT NULL,
  `valor` text DEFAULT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `configuracion_landing`
--

INSERT INTO `configuracion_landing` (`id`, `clave`, `valor`, `descripcion`, `created_at`, `updated_at`) VALUES
(1, 'site_name', 'IMMU GANA YA', 'Nombre del sitio', '2026-03-07 11:35:51', '2026-03-07 11:35:51'),
(2, 'site_slogan', '¡Participa y gana!', 'Slogan principal', '2026-03-07 11:35:51', '2026-03-07 11:35:51'),
(3, 'facebook_url', '', 'URL Facebook', '2026-03-07 11:35:51', '2026-03-07 11:35:51'),
(4, 'instagram_url', '', 'URL Instagram', '2026-03-07 11:35:51', '2026-03-07 11:35:51'),
(5, 'whatsapp_numero', '', 'Número WhatsApp', '2026-03-07 11:35:51', '2026-03-07 11:35:51'),
(6, 'email_contacto', 'contacto@imusorteos.com', 'Email de contacto', '2026-03-07 11:35:51', '2026-03-07 11:35:51');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `contactos`
--

CREATE TABLE `contactos` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tipo` varchar(50) NOT NULL,
  `etiqueta` varchar(255) NOT NULL,
  `valor` varchar(255) NOT NULL,
  `icono` varchar(50) DEFAULT NULL,
  `orden` smallint(5) UNSIGNED NOT NULL DEFAULT 0,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `faqs`
--

CREATE TABLE `faqs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `pregunta` varchar(255) NOT NULL,
  `respuesta` text NOT NULL,
  `orden` int(11) NOT NULL DEFAULT 0,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `faqs`
--

INSERT INTO `faqs` (`id`, `pregunta`, `respuesta`, `orden`, `activo`, `created_at`, `updated_at`) VALUES
(1, '¿Cómo participo en un sorteo?', 'Selecciona el sorteo, completa el formulario con tus datos, elige la cantidad de tickets y sube el comprobante de pago.', 1, 1, '2026-03-07 11:35:51', '2026-03-07 11:35:51'),
(2, '¿Cuáles son los métodos de pago?', 'Aceptamos Yape, Plin y transferencias bancarias. Los datos aparecen al momento del registro.', 2, 1, '2026-03-07 11:35:51', '2026-03-07 11:35:51'),
(3, '¿Cuándo se realizan los sorteos?', 'Los sorteos se realizan en la fecha indicada en cada evento, mediante un proceso en vivo y transmitido por redes sociales.', 3, 1, '2026-03-07 11:35:51', '2026-03-07 11:35:51'),
(4, '¿Cómo sé si gané?', 'Los ganadores son publicados en nuestra sección de ganadores y notificados directamente.', 4, 1, '2026-03-07 11:35:51', '2026-03-07 11:35:51');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ganadores`
--

CREATE TABLE `ganadores` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `sorteo_id` bigint(20) UNSIGNED NOT NULL,
  `usuario_id` bigint(20) UNSIGNED NOT NULL,
  `ticket_ganador` varchar(255) DEFAULT NULL,
  `premio` varchar(255) NOT NULL,
  `imagen` varchar(255) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `ganadores`
--

INSERT INTO `ganadores` (`id`, `sorteo_id`, `usuario_id`, `ticket_ganador`, `premio`, `imagen`, `activo`, `created_at`, `updated_at`) VALUES
(1, 7, 14, '0024', 'IPhone 17', '/storage/uploads/ganadores/d2rRGNZZ6rNvPGyWZaPuEdflUS5gz3sy3f1uNIY2.png', 1, '2026-03-16 02:22:59', '2026-03-16 03:46:23');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `mensajes`
--

CREATE TABLE `mensajes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `correo` varchar(255) NOT NULL,
  `celular` varchar(20) DEFAULT NULL,
  `asunto` varchar(255) DEFAULT NULL,
  `mensaje` text NOT NULL,
  `leido` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `mensajes`
--

INSERT INTO `mensajes` (`id`, `nombre`, `correo`, `celular`, `asunto`, `mensaje`, `leido`, `created_at`, `updated_at`) VALUES
(1, 'flicitas', 'filicitas@gmai.com', '915107935', 'sonsulta de ticket', 'nc que comentar', 0, '2026-03-16 04:05:18', '2026-03-16 04:05:18');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `metodos_pago`
--

CREATE TABLE `metodos_pago` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `numero` varchar(255) DEFAULT NULL,
  `titular` varchar(255) DEFAULT NULL,
  `qr_imagen` varchar(255) DEFAULT NULL,
  `instrucciones` varchar(255) DEFAULT NULL,
  `orden` int(11) NOT NULL DEFAULT 0,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `metodos_pago`
--

INSERT INTO `metodos_pago` (`id`, `nombre`, `numero`, `titular`, `qr_imagen`, `instrucciones`, `orden`, `activo`, `created_at`, `updated_at`) VALUES
(1, 'Yape', '999-888-777', 'IMMU GANA YA', NULL, 'Yape al número indicado y sube el captura como comprobante.', 1, 1, '2026-03-07 11:35:51', '2026-03-07 11:35:51'),
(2, 'Plin', '999-888-777', 'IMMU GANA YA', NULL, 'Plin al número indicado y sube el captura como comprobante.', 2, 1, '2026-03-07 11:35:51', '2026-03-07 11:35:51');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '2026_01_19_033651_create_usuarios_table', 1),
(2, '2026_01_19_034703_create_sorteos_table', 1),
(3, '2026_01_19_044057_create_participaciones_table', 1),
(4, '2026_01_19_044117_create_pagos_table', 1),
(5, '2026_01_24_055656_create_users_table', 1),
(6, '2026_01_24_055657_create_roles_table', 1),
(7, '2026_01_24_055657_create_user_roles_table', 1),
(8, '2026_02_08_004622_create_personal_access_tokens_table', 1),
(9, '2026_02_28_000001_create_banners_table', 1),
(10, '2026_02_28_000002_create_ganadores_table', 1),
(11, '2026_02_28_000003_create_sponsors_table', 1),
(12, '2026_02_28_000004_create_faqs_table', 1),
(13, '2026_02_28_000005_create_metodos_pago_table', 1),
(14, '2026_02_28_000006_create_contactos_table', 1),
(15, '2026_02_28_000007_create_configuracion_landing_table', 1),
(16, '2026_03_07_035926_create_sessions_table', 1),
(17, '2026_03_14_000001_create_tickets_table', 2),
(18, '2026_03_14_000002_add_ticket_ganador_to_ganadores_table', 3),
(19, '2026_03_15_000001_create_promociones_table', 4),
(20, '2026_03_15_000001_update_contactos_add_celular_rename_email', 5),
(21, '2026_03_15_000002_rename_contactos_to_mensajes', 6),
(22, '2026_03_15_000003_create_contactos_table', 6);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pagos`
--

CREATE TABLE `pagos` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `participacion_id` bigint(20) UNSIGNED NOT NULL,
  `metodo` varchar(255) NOT NULL,
  `comprobante` varchar(255) DEFAULT NULL,
  `estado` enum('pendiente','validado','rechazado') NOT NULL DEFAULT 'pendiente',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `pagos`
--

INSERT INTO `pagos` (`id`, `participacion_id`, `metodo`, `comprobante`, `estado`, `created_at`, `updated_at`) VALUES
(15, 15, 'transferencia', 'comprobantes/1773600458_WhatsApp Image 2026-03-10 at 11.20.27 AM.jpeg', 'validado', '2026-03-15 23:47:38', '2026-03-16 02:20:49'),
(16, 16, 'transferencia', 'comprobantes/1773600992_WhatsApp Image 2026-03-10 at 11.20.27 AM.jpeg', 'validado', '2026-03-15 23:56:32', '2026-03-16 02:20:45'),
(17, 17, 'transferencia', 'comprobantes/1773601055_agustin.png', 'validado', '2026-03-15 23:57:35', '2026-03-16 02:20:41'),
(18, 18, 'transferencia', 'comprobantes/1773601204_agustin.png', 'validado', '2026-03-16 00:00:04', '2026-03-16 00:00:28'),
(19, 19, 'transferencia', 'comprobantes/1773601732_WhatsApp Image 2026-03-10 at 11.20.27 AM.jpeg', 'validado', '2026-03-16 00:08:52', '2026-03-16 02:20:36'),
(20, 20, 'transferencia', 'comprobantes/1773601788_footer.png', 'validado', '2026-03-16 00:09:48', '2026-03-16 02:20:33'),
(21, 21, 'transferencia', 'comprobantes/1773602627_WhatsApp Image 2026-03-10 at 11.20.27 AM.jpeg', 'validado', '2026-03-16 00:23:47', '2026-03-16 02:20:30');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `participaciones`
--

CREATE TABLE `participaciones` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `usuario_id` bigint(20) UNSIGNED NOT NULL,
  `sorteo_id` bigint(20) UNSIGNED NOT NULL,
  `cantidad_tickets` int(11) NOT NULL,
  `total` decimal(8,2) NOT NULL,
  `estado` enum('pendiente','validado','rechazado') NOT NULL DEFAULT 'pendiente',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `participaciones`
--

INSERT INTO `participaciones` (`id`, `usuario_id`, `sorteo_id`, `cantidad_tickets`, `total`, `estado`, `created_at`, `updated_at`) VALUES
(15, 8, 7, 3, 7.50, 'validado', '2026-03-15 23:47:38', '2026-03-16 02:20:49'),
(16, 14, 7, 3, 7.50, 'validado', '2026-03-15 23:56:32', '2026-03-16 02:20:45'),
(17, 16, 7, 1, 2.50, 'validado', '2026-03-15 23:57:35', '2026-03-16 02:20:41'),
(18, 17, 7, 4, 10.00, 'validado', '2026-03-16 00:00:04', '2026-03-16 00:00:28'),
(19, 18, 7, 6, 7.50, 'validado', '2026-03-16 00:08:52', '2026-03-16 02:20:36'),
(20, 20, 7, 5, 12.50, 'validado', '2026-03-16 00:09:48', '2026-03-16 02:20:33'),
(21, 16, 7, 5, 7.50, 'validado', '2026-03-16 00:23:47', '2026-03-16 02:20:30');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` text NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `promociones`
--

CREATE TABLE `promociones` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `sorteo_id` bigint(20) UNSIGNED NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `cantidad_tickets` int(10) UNSIGNED NOT NULL,
  `precio_promo` decimal(8,2) NOT NULL,
  `fecha_inicio` datetime NOT NULL,
  `fecha_fin` datetime NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `promociones`
--

INSERT INTO `promociones` (`id`, `sorteo_id`, `nombre`, `cantidad_tickets`, `precio_promo`, `fecha_inicio`, `fecha_fin`, `activo`, `created_at`, `updated_at`) VALUES
(2, 8, 'Proyecto', 2, 2.50, '2026-03-15 00:00:00', '2026-03-16 15:00:00', 1, '2026-03-15 23:55:20', '2026-03-15 23:58:54');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles`
--

CREATE TABLE `roles` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `roles`
--

INSERT INTO `roles` (`id`, `nombre`, `descripcion`, `created_at`, `updated_at`) VALUES
(1, 'super_admin', 'Super Administrador - Acceso total al sistema', '2026-03-07 09:02:03', '2026-03-07 09:02:03'),
(2, 'admin', 'Administrador - Gestiona sorteos y participaciones', '2026-03-07 09:02:03', '2026-03-07 09:02:03'),
(3, 'verificador', 'Verificador - Valida pagos y comprobantes', '2026-03-07 09:02:03', '2026-03-07 09:02:03'),
(4, 'operador', 'Operador del sistema', '2026-03-07 11:35:49', '2026-03-07 11:35:49');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('DYVN0t30JdQVCxT7N4DCdNoxkIAiM23tQFPb9s3c', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiTHVuOVdhQ3ZRMHhlWXF4VTA3OGxvOHlidGsxMXBiV0RlWWVVVk9DNiI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1772856130);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sorteos`
--

CREATE TABLE `sorteos` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `ticket_price` decimal(8,2) NOT NULL,
  `total_tickets` int(11) DEFAULT NULL,
  `draw_date` datetime NOT NULL,
  `status` enum('active','inactive','finished') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `sorteos`
--

INSERT INTO `sorteos` (`id`, `title`, `description`, `image_url`, `ticket_price`, `total_tickets`, `draw_date`, `status`, `created_at`, `updated_at`) VALUES
(7, 'Retorno a clases', 'IPhone y dinero en efectivo', '/storage/uploads/sorteos/3mCxxMDzuHXHYtq1wCnF74mHXw5KagdhsZSOYNBe.jpg', 2.50, 2973, '2026-03-15 20:00:00', 'finished', '2026-03-15 23:41:24', '2026-03-16 02:21:53'),
(8, 'DINÁMICA – DE VUELTA A CLASES', 'IPhone y dinero en Efectivo', '/storage/uploads/sorteos/xNaqsVGU3uXyZbpM25r62T47eV4lMHLFNt67lH7Q.jpg', 2.50, 3500, '2026-04-05 20:00:00', 'active', '2026-03-16 04:03:01', '2026-03-16 04:03:01');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sponsors`
--

CREATE TABLE `sponsors` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `enlace` varchar(255) DEFAULT NULL,
  `orden` int(11) NOT NULL DEFAULT 0,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tickets`
--

CREATE TABLE `tickets` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `participacion_id` bigint(20) UNSIGNED NOT NULL,
  `sorteo_id` bigint(20) UNSIGNED NOT NULL,
  `numero` int(10) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `tickets`
--

INSERT INTO `tickets` (`id`, `participacion_id`, `sorteo_id`, `numero`, `created_at`, `updated_at`) VALUES
(1026, 18, 7, 1, '2026-03-16 00:00:28', '2026-03-16 00:00:28'),
(1027, 18, 7, 2, '2026-03-16 00:00:28', '2026-03-16 00:00:28'),
(1028, 18, 7, 3, '2026-03-16 00:00:28', '2026-03-16 00:00:28'),
(1029, 18, 7, 4, '2026-03-16 00:00:28', '2026-03-16 00:00:28'),
(1030, 21, 7, 5, '2026-03-16 02:20:30', '2026-03-16 02:20:30'),
(1031, 21, 7, 6, '2026-03-16 02:20:30', '2026-03-16 02:20:30'),
(1032, 21, 7, 7, '2026-03-16 02:20:30', '2026-03-16 02:20:30'),
(1033, 21, 7, 8, '2026-03-16 02:20:30', '2026-03-16 02:20:30'),
(1034, 21, 7, 9, '2026-03-16 02:20:30', '2026-03-16 02:20:30'),
(1035, 20, 7, 10, '2026-03-16 02:20:33', '2026-03-16 02:20:33'),
(1036, 20, 7, 11, '2026-03-16 02:20:33', '2026-03-16 02:20:33'),
(1037, 20, 7, 12, '2026-03-16 02:20:33', '2026-03-16 02:20:33'),
(1038, 20, 7, 13, '2026-03-16 02:20:33', '2026-03-16 02:20:33'),
(1039, 20, 7, 14, '2026-03-16 02:20:33', '2026-03-16 02:20:33'),
(1040, 19, 7, 15, '2026-03-16 02:20:36', '2026-03-16 02:20:36'),
(1041, 19, 7, 16, '2026-03-16 02:20:36', '2026-03-16 02:20:36'),
(1042, 19, 7, 17, '2026-03-16 02:20:36', '2026-03-16 02:20:36'),
(1043, 19, 7, 18, '2026-03-16 02:20:36', '2026-03-16 02:20:36'),
(1044, 19, 7, 19, '2026-03-16 02:20:36', '2026-03-16 02:20:36'),
(1045, 19, 7, 20, '2026-03-16 02:20:36', '2026-03-16 02:20:36'),
(1046, 17, 7, 21, '2026-03-16 02:20:41', '2026-03-16 02:20:41'),
(1047, 16, 7, 22, '2026-03-16 02:20:45', '2026-03-16 02:20:45'),
(1048, 16, 7, 23, '2026-03-16 02:20:45', '2026-03-16 02:20:45'),
(1049, 16, 7, 24, '2026-03-16 02:20:45', '2026-03-16 02:20:45'),
(1050, 15, 7, 25, '2026-03-16 02:20:49', '2026-03-16 02:20:49'),
(1051, 15, 7, 26, '2026-03-16 02:20:49', '2026-03-16 02:20:49'),
(1052, 15, 7, 27, '2026-03-16 02:20:49', '2026-03-16 02:20:49');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `users`
--

INSERT INTO `users` (`id`, `nombre`, `email`, `password`, `activo`, `email_verified_at`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Administrador', 'admin@imusorteos.com', '$2y$12$UA269Cz9hEUNGD0.BRZKAuS9uZnpE63q4NWwZi3YW9.iiflyxD4NW', 1, NULL, NULL, '2026-03-07 11:35:50', '2026-03-07 11:35:50'),
(2, 'Operador', 'operador@imusorteos.com', '$2y$12$y7pzf6x2vkZLjQ85KvjJG.RLStXzuMq8mcCXT6Lm.POqOx/ogpyrC', 1, NULL, NULL, '2026-03-07 11:35:51', '2026-03-07 11:35:51');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `user_roles`
--

CREATE TABLE `user_roles` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `role_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `user_roles`
--

INSERT INTO `user_roles` (`id`, `user_id`, `role_id`, `created_at`, `updated_at`) VALUES
(1, 1, 2, '2026-03-07 11:35:50', '2026-03-07 11:35:50'),
(2, 2, 4, '2026-03-07 11:35:51', '2026-03-07 11:35:51');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nombres` varchar(255) NOT NULL,
  `apellidos` varchar(255) NOT NULL,
  `tipo_documento` varchar(255) NOT NULL,
  `numero_documento` varchar(255) NOT NULL,
  `correo` varchar(255) NOT NULL,
  `celular` varchar(255) NOT NULL,
  `departamento` varchar(255) NOT NULL,
  `provincia` varchar(255) NOT NULL,
  `distrito` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `nombres`, `apellidos`, `tipo_documento`, `numero_documento`, `correo`, `celular`, `departamento`, `provincia`, `distrito`, `created_at`, `updated_at`) VALUES
(3, 'Maria', 'Chavez', 'DNI', '78945621', 'roquemamanialfonsovidal@gmail.com', '915107935', 'Lima', 'Lima', 'Lima', '2026-03-07 12:36:07', '2026-03-07 12:36:07'),
(4, 'YENYFER', 'Cajavilca', 'DNI', '77705958', 'roquesheng3@gmail.com', '915107935', 'Lima', 'Lima', 'Magdalena', '2026-03-13 21:14:25', '2026-03-13 21:14:25'),
(6, 'ALFONSO', 'MAMANI', 'DNI', '5645487', 'roquemamaniasslfonsovidals@gmail.com', '915107935', 'Lima', 'Lima', 'Lima', '2026-03-14 09:52:27', '2026-03-14 11:11:42'),
(7, 'Mariana', 'perez', 'DNI', '1235789', 'roquemamanialfonsevidal@gmail.com', '915107935', 'Lima', 'Lima', 'Lima', '2026-03-14 10:11:00', '2026-03-14 10:11:00'),
(8, 'ALFONSO', 'MAMANI', 'DNI', '12457836', 'roquemamanialfonsoaavidal@gmail.com', '587545254', 'Lima', 'LIMA', 'LIMA', '2026-03-14 11:05:21', '2026-03-15 23:47:38'),
(9, 'raw', 'renata', 'CE', '846521', 'roquemamanialfonsaaaovidal@gmail.com', '915107935', 'Lima', 'Lima', 'Lima', '2026-03-14 11:12:31', '2026-03-14 11:12:31'),
(10, 'MARIA', 'SALA', 'DNI', '134488', 'CORREO@GMAIL.COM', '1564897', 'LIMA', 'LIMA', 'LIMA', '2026-03-14 12:03:50', '2026-03-14 12:03:50'),
(11, 'DIANA', 'MAR', 'DNI', '23154878', 'correo01@gmail.com', '987654122', 'Puerto', 'Maldonado', 'Iberia', '2026-03-15 22:08:00', '2026-03-15 22:08:00'),
(12, 'juan', 'carlos', 'DNI', '7845126', 'correofss@gmail.com', '987321654', 'Mag', 'Dalena', 'Mar', '2026-03-15 22:08:59', '2026-03-15 22:08:59'),
(13, 'samuel', 'salazar', 'DNI', '455987878', 'Correoa@gmail.com', '963852741', 'mag', 'da', 'lena', '2026-03-15 23:12:26', '2026-03-15 23:12:26'),
(14, 'Yenyfer', 'Cajavilca', 'DNI', '77907066', 'shinacajavilca@gmail.com', '915107935', 'Lima', 'Lima', 'Lima', '2026-03-15 23:56:32', '2026-03-15 23:56:32'),
(16, 'nombre', 'apellidos', 'DNI', '583934583458', 'correooooo@gmail.com', '987654213', 'LIma', 'l', 'L', '2026-03-15 23:57:35', '2026-03-16 00:23:47'),
(17, 'Katy', 'sifuentes', 'DNI', '12345566', 'correo@gmial.com', '987456421', 'Lima', 'Lima', 'Lima', '2026-03-16 00:00:04', '2026-03-16 00:00:04'),
(18, 'pelao', 'om', 'DNI', '3196867', 'correee@gmail.com', '974232333', 'Lima', 'Lima', 'Lima', '2026-03-16 00:08:52', '2026-03-16 00:08:52'),
(20, 'rene', 'ondori', 'DNI', '51878956', 'correoq2@gmail.com', '98461213', 'Lima', 'lllll', 'lllll', '2026-03-16 00:09:48', '2026-03-16 00:09:48');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `banners`
--
ALTER TABLE `banners`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `configuracion_landing`
--
ALTER TABLE `configuracion_landing`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `configuracion_landing_clave_unique` (`clave`);

--
-- Indices de la tabla `contactos`
--
ALTER TABLE `contactos`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `faqs`
--
ALTER TABLE `faqs`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `ganadores`
--
ALTER TABLE `ganadores`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ganadores_sorteo_id_foreign` (`sorteo_id`),
  ADD KEY `ganadores_usuario_id_foreign` (`usuario_id`);

--
-- Indices de la tabla `mensajes`
--
ALTER TABLE `mensajes`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `metodos_pago`
--
ALTER TABLE `metodos_pago`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `pagos`
--
ALTER TABLE `pagos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `pagos_participacion_id_foreign` (`participacion_id`);

--
-- Indices de la tabla `participaciones`
--
ALTER TABLE `participaciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `participaciones_usuario_id_foreign` (`usuario_id`),
  ADD KEY `participaciones_sorteo_id_foreign` (`sorteo_id`);

--
-- Indices de la tabla `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  ADD KEY `personal_access_tokens_expires_at_index` (`expires_at`);

--
-- Indices de la tabla `promociones`
--
ALTER TABLE `promociones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `promociones_sorteo_id_foreign` (`sorteo_id`);

--
-- Indices de la tabla `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `roles_nombre_unique` (`nombre`);

--
-- Indices de la tabla `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indices de la tabla `sorteos`
--
ALTER TABLE `sorteos`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `sponsors`
--
ALTER TABLE `sponsors`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `tickets`
--
ALTER TABLE `tickets`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `tickets_sorteo_id_numero_unique` (`sorteo_id`,`numero`),
  ADD KEY `tickets_participacion_id_foreign` (`participacion_id`);

--
-- Indices de la tabla `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- Indices de la tabla `user_roles`
--
ALTER TABLE `user_roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_roles_user_id_role_id_unique` (`user_id`,`role_id`),
  ADD KEY `user_roles_role_id_foreign` (`role_id`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `usuarios_numero_documento_unique` (`numero_documento`),
  ADD UNIQUE KEY `usuarios_correo_unique` (`correo`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `banners`
--
ALTER TABLE `banners`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `configuracion_landing`
--
ALTER TABLE `configuracion_landing`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `contactos`
--
ALTER TABLE `contactos`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `faqs`
--
ALTER TABLE `faqs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `ganadores`
--
ALTER TABLE `ganadores`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `mensajes`
--
ALTER TABLE `mensajes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `metodos_pago`
--
ALTER TABLE `metodos_pago`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT de la tabla `pagos`
--
ALTER TABLE `pagos`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT de la tabla `participaciones`
--
ALTER TABLE `participaciones`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT de la tabla `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=47;

--
-- AUTO_INCREMENT de la tabla `promociones`
--
ALTER TABLE `promociones`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `roles`
--
ALTER TABLE `roles`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `sorteos`
--
ALTER TABLE `sorteos`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `sponsors`
--
ALTER TABLE `sponsors`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `tickets`
--
ALTER TABLE `tickets`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1053;

--
-- AUTO_INCREMENT de la tabla `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `user_roles`
--
ALTER TABLE `user_roles`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `ganadores`
--
ALTER TABLE `ganadores`
  ADD CONSTRAINT `ganadores_sorteo_id_foreign` FOREIGN KEY (`sorteo_id`) REFERENCES `sorteos` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `ganadores_usuario_id_foreign` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `pagos`
--
ALTER TABLE `pagos`
  ADD CONSTRAINT `pagos_participacion_id_foreign` FOREIGN KEY (`participacion_id`) REFERENCES `participaciones` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `participaciones`
--
ALTER TABLE `participaciones`
  ADD CONSTRAINT `participaciones_sorteo_id_foreign` FOREIGN KEY (`sorteo_id`) REFERENCES `sorteos` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `participaciones_usuario_id_foreign` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `promociones`
--
ALTER TABLE `promociones`
  ADD CONSTRAINT `promociones_sorteo_id_foreign` FOREIGN KEY (`sorteo_id`) REFERENCES `sorteos` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `tickets`
--
ALTER TABLE `tickets`
  ADD CONSTRAINT `tickets_participacion_id_foreign` FOREIGN KEY (`participacion_id`) REFERENCES `participaciones` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `tickets_sorteo_id_foreign` FOREIGN KEY (`sorteo_id`) REFERENCES `sorteos` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `user_roles`
--
ALTER TABLE `user_roles`
  ADD CONSTRAINT `user_roles_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_roles_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
