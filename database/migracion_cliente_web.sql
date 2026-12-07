-- ==============================================================
-- Migracion: cuentas de la tienda web (rol CLIENTEWEB)
--
-- Los registros del frontend pasan a guardarse en `users` con el rol
-- CLIENTEWEB, manteniendo una fila vinculada en `clientes` para que los
-- pedidos sigan funcionando. Esa fila queda oculta del modulo Clientes.
--
-- Ejecutar UNA sola vez sobre la base mias_store.
-- ==============================================================

-- 1. Rol CLIENTEWEB (sin permisos del panel).
INSERT INTO roles (name, description)
SELECT 'CLIENTEWEB', 'Cliente registrado desde la tienda web. No accede al panel administrativo.'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'CLIENTEWEB');

-- 2. Datos de contacto y seguridad en users.
ALTER TABLE users
    ADD COLUMN telefono VARCHAR(30) NULL AFTER password_hash,
    ADD COLUMN pregunta_seguridad VARCHAR(255) NULL AFTER telefono,
    ADD COLUMN respuesta_seguridad_hash VARCHAR(255) NULL AFTER pregunta_seguridad;

-- 3. Vinculo con users y origen en clientes.
ALTER TABLE clientes
    ADD COLUMN usuario_id INT(10) UNSIGNED NULL AFTER idestatus,
    ADD COLUMN origen VARCHAR(20) NULL AFTER usuario_id,
    ADD INDEX idx_clientes_usuario (usuario_id),
    ADD INDEX idx_clientes_origen (origen);

-- 4. Desactivar las cuentas web antiguas conservando sus pedidos.
--    (Se les quita el acceso y se ocultan del modulo Clientes.)
UPDATE clientes
SET password_hash = NULL,
    pregunta_seguridad = NULL,
    respuesta_seguridad_hash = NULL,
    idestatus = 2,
    origen = 'CLIENTEWEB'
WHERE (email IS NOT NULL AND email <> '')
  AND password_hash IS NOT NULL
  AND password_hash <> '';
