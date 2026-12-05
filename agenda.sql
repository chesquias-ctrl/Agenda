-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 05-12-2026 a las 01:42:20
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
-- Base de datos: `agenda`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `calendars`
--

CREATE TABLE `calendars` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(40) NOT NULL,
  `color` varchar(7) NOT NULL DEFAULT '#7C8594',
  `is_focus` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `calendars`
--

INSERT INTO `calendars` (`id`, `user_id`, `name`, `color`, `is_focus`, `created_at`, `updated_at`) VALUES
(1, 1, 'Rutinas y Hábitos', '#4D6C9B', 0, '2026-12-05 04:32:42', '2026-12-05 04:32:42'),
(2, 1, 'Trabajo Profundo', '#DEDEE6', 1, '2026-12-05 04:32:42', '2026-12-05 04:32:42'),
(3, 1, 'Compromisos', '#7C8594', 0, '2026-12-05 04:32:42', '2026-12-05 04:32:42'),
(4, 1, 'Administración', '#C3C3C3', 0, '2026-12-05 04:32:42', '2026-12-05 04:32:42'),
(6, 1, 'GIM', '#6EA8FE', 0, '2026-12-05 04:56:46', '2026-12-05 04:56:46'),
(8, 1, 'AEA', '#FBBF24', 1, '2026-12-05 05:29:10', '2026-12-05 05:29:10'),
(9, 1, 'WAAA', '#FBBF24', 0, '2026-12-05 05:29:18', '2026-12-05 05:29:18'),
(10, 1, 'XD', '#86EFAC', 0, '2026-12-05 05:29:25', '2026-12-05 05:29:25');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `calendar_events`
--

CREATE TABLE `calendar_events` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `date` date NOT NULL,
  `start` varchar(5) NOT NULL,
  `end` varchar(5) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `calendar_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `calendar_events`
--

INSERT INTO `calendar_events` (`id`, `user_id`, `title`, `date`, `start`, `end`, `created_at`, `updated_at`, `calendar_id`) VALUES
(1, 1, 'Rutina de mañana', '2026-11-30', '08:00', '08:30', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 1),
(2, 1, '[FOCO] Estrategia Q4', '2026-11-30', '10:00', '12:00', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 2),
(3, 1, '[1:1] Sync de equipo', '2026-11-30', '12:00', '12:30', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 3),
(4, 1, '[1:1] Revisión de diseño', '2026-11-30', '14:00', '15:30', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 3),
(5, 1, 'Inbox cero', '2026-11-30', '17:00', '18:00', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 4),
(6, 1, '[FOCO] Sprint de producto', '2026-12-01', '08:30', '10:30', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 2),
(7, 1, '[1:1] Revisión de diseño', '2026-12-01', '12:00', '13:00', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 3),
(8, 1, '[FOCO] Explorar ideas', '2026-12-01', '15:00', '17:00', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 2),
(9, 1, 'Plan de mañana', '2026-12-01', '18:00', '19:00', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 1),
(10, 1, 'Lectura diaria', '2026-12-02', '08:00', '09:00', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 1),
(12, 1, '[FOCO] Diseñar sin ruido', '2026-12-02', '15:00', '17:30', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 2),
(13, 1, '[FOCO] Roadmap 2027', '2026-12-03', '09:00', '11:00', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 2),
(14, 1, '[1:1] 1:1 con Ana', '2026-12-03', '13:00', '14:30', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 3),
(15, 1, 'Documentación', '2026-12-03', '16:00', '17:30', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 4),
(16, 1, 'Movimiento', '2026-12-04', '08:00', '09:00', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 1),
(17, 1, '[FOCO] Foco creativo', '2026-12-04', '10:00', '12:00', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 2),
(18, 1, 'Cierre semanal', '2026-12-04', '14:00', '15:30', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 3),
(19, 1, 'Leer y desconectar', '2026-12-05', '09:00', '10:30', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 1),
(20, 1, 'Preparar la semana', '2026-12-06', '17:00', '18:30', '2026-12-03 03:41:15', '2026-12-03 03:41:15', 4),
(25, 1, 'Tarea Agenda', '2026-12-23', '14:00', '23:01', '2026-12-03 05:01:20', '2026-12-03 05:01:20', 3);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `daily_notes`
--

CREATE TABLE `daily_notes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `date` date NOT NULL,
  `body` longtext DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `daily_notes`
--

INSERT INTO `daily_notes` (`id`, `user_id`, `date`, `body`, `created_at`, `updated_at`) VALUES
(1, 1, '2026-12-02', '# Hacer espacio para pensar\n\nNo todo lo urgente merece mi mejor hora del día.\n\nPRIORIDADES DE HOY\n• Aterrizar la estrategia de Q4\n• Compartir feedback con Ana\n• Dejar margen para las ideas\n\n> Una cosa a la vez. Bien hecha.', '2026-12-03 03:41:15', '2026-12-03 03:41:15'),
(2, 1, '2026-12-04', 'Buenas tardes mi nombre es Russel y soy  un fuía explorador de la tribu 54\nguarida 12.', '2026-12-05 02:49:26', '2026-12-05 02:50:53');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2026_12_02_000001_create_calendar_events_table', 1),
(5, '2026_12_02_000002_create_tasks_table', 1),
(6, '2026_12_02_000003_create_daily_notes_table', 1),
(7, '2026_12_05_000001_create_calendars_table', 2),
(8, '2026_12_05_000002_link_events_to_calendars', 2);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
('DtsFvwTPNJmRUrRXxnrNRtV9MOyJxXiavuj8mYMn', 1, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiMThqT3MyWXJ5elF3VUZERlNleU02MHhQbmQ3QTJaeDlGa2liZmJlVCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mjg6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9hZ2VuZGEiO3M6NToicm91dGUiO3M6NjoiYWdlbmRhIjt9czo1MDoibG9naW5fd2ViXzU5YmEzNmFkZGMyYjJmOTQwMTU4MGYwMTRjN2Y1OGVhNGUzMDk4OWQiO2k6MTtzOjE3OiJwYXNzd29yZF9oYXNoX3dlYiI7czo2NDoiZjhmMzMyZDcyZmMyOWQ0NTNlZDhiNDg4NTZkMDZkMGI1OTBiMDg3NGMzMzI0ZTdkZmQ2MTdkMGE1NzY1NmMzYSI7fQ==', 1796430565),
('LcOwDUcpaB9x0YyiI6uMx4xlhHRPyewrR4hdxIVY', 1, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoicG5zeTRYMTlocmk2ZE54R3JFNjJEdHhMb2xBNlJ2UU5rQVZuR2hwaiI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mjg6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9hZ2VuZGEiO3M6NToicm91dGUiO3M6NjoiYWdlbmRhIjt9czo1MDoibG9naW5fd2ViXzU5YmEzNmFkZGMyYjJmOTQwMTU4MGYwMTRjN2Y1OGVhNGUzMDk4OWQiO2k6MTtzOjE3OiJwYXNzd29yZF9oYXNoX3dlYiI7czo2NDoiZjhmMzMyZDcyZmMyOWQ0NTNlZDhiNDg4NTZkMDZkMGI1OTBiMDg3NGMzMzI0ZTdkZmQ2MTdkMGE1NzY1NmMzYSI7fQ==', 1796256295);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tasks`
--

CREATE TABLE `tasks` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `meta` varchar(255) NOT NULL DEFAULT 'Hoy · Personal',
  `done` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `tasks`
--

INSERT INTO `tasks` (`id`, `user_id`, `title`, `meta`, `done`, `created_at`, `updated_at`) VALUES
(1, 1, 'Enviar propuesta a Clara', 'Hoy · Trabajo', 0, '2026-12-03 03:41:15', '2026-12-05 02:49:12'),
(2, 1, 'Preparar revisión de diseño', 'Hoy · Producto', 0, '2026-12-03 03:41:15', '2026-12-05 02:49:11'),
(3, 1, 'Revisar presupuesto Q4', 'Hoy · Administración', 0, '2026-12-03 03:41:15', '2026-12-05 02:49:11'),
(4, 1, 'Reservar bloque de lectura', 'Hoy · Personal', 0, '2026-12-03 03:41:15', '2026-12-05 02:49:10'),
(5, 1, 'Revisar agenda del día', 'Completada', 0, '2026-12-03 03:41:15', '2026-12-05 02:49:09');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Matias Acosta', 'admin@ejemplo.com', NULL, '$2y$12$1.CiMGIiv.ycjyOPctEnw.rvfHeayxBknjQ4KmUYqufmv6xKoEFUO', NULL, '2026-12-03 03:41:15', '2026-12-03 03:41:15');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indices de la tabla `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indices de la tabla `calendars`
--
ALTER TABLE `calendars`
  ADD PRIMARY KEY (`id`),
  ADD KEY `calendars_user_id_foreign` (`user_id`);

--
-- Indices de la tabla `calendar_events`
--
ALTER TABLE `calendar_events`
  ADD PRIMARY KEY (`id`),
  ADD KEY `calendar_events_user_id_date_index` (`user_id`,`date`),
  ADD KEY `calendar_events_calendar_id_foreign` (`calendar_id`);

--
-- Indices de la tabla `daily_notes`
--
ALTER TABLE `daily_notes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `daily_notes_user_id_date_unique` (`user_id`,`date`);

--
-- Indices de la tabla `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indices de la tabla `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indices de la tabla `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indices de la tabla `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indices de la tabla `tasks`
--
ALTER TABLE `tasks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `tasks_user_id_foreign` (`user_id`);

--
-- Indices de la tabla `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `calendars`
--
ALTER TABLE `calendars`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de la tabla `calendar_events`
--
ALTER TABLE `calendar_events`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT de la tabla `daily_notes`
--
ALTER TABLE `daily_notes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `tasks`
--
ALTER TABLE `tasks`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `calendars`
--
ALTER TABLE `calendars`
  ADD CONSTRAINT `calendars_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `calendar_events`
--
ALTER TABLE `calendar_events`
  ADD CONSTRAINT `calendar_events_calendar_id_foreign` FOREIGN KEY (`calendar_id`) REFERENCES `calendars` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `calendar_events_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `daily_notes`
--
ALTER TABLE `daily_notes`
  ADD CONSTRAINT `daily_notes_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `tasks`
--
ALTER TABLE `tasks`
  ADD CONSTRAINT `tasks_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
