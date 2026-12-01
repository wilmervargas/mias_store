# Base de datos — Mia's Store

## Archivos

| Archivo | Contenido |
|---|---|
| `schema_completo.sql` | Esquema completo y vigente. El backend lo usa para crear tablas faltantes. |
| `migracion_ubicaciones_niveles.sql` | Migra ubicaciones del modelo de árbol (`padre_id`) al modelo plano por niveles. |
| `mias_store_v2.sql` | Esquema base histórico de la tienda e inventario. |
| `migracion_v2.sql` | Migraciones incrementales históricas del esquema de la tienda. |
| `schema_auth.sql` | Tablas de autenticación, roles, permisos y overrides. |
| `seed_auth.sql` | Roles, catálogo de 43 permisos, asignaciones y superusuario inicial. |

## Orden de ejecución

Para una instalación nueva:

1. Crear la base de datos `mias_store` (utf8mb4 / utf8mb4_unicode_ci).
2. Ejecutar `schema_completo.sql` (o dejar que el backend lo aplique al iniciar).
3. Ejecutar `seed_auth.sql` si se desea el usuario inicial.
4. Si la base viene del modelo anterior de ubicaciones, ejecutar
   `migracion_ubicaciones_niveles.sql` (también se aplica automáticamente al
   conectar).

Los archivos `mias_store_v2.sql` y `migracion_v2.sql` se conservan como
referencia histórica.

Los scripts de autenticación son idempotentes: usan `CREATE TABLE IF NOT EXISTS` e
`INSERT IGNORE`. Se pueden ejecutar varias veces sin duplicar datos.

## Tablas de autenticación

- `users`
- `roles`
- `permissions`
- `user_roles`
- `role_permissions`
- `user_permissions`

La tabla legacy `usuarios` se conserva sin cambios y no se utiliza para el login.

## Credenciales iniciales

- Correo: `wilmere.vargas@gmail.com`
- Contraseña: `Admin2026*`
- Superusuario: sí
- Hash: Argon2id

Cambie la contraseña después del primer acceso.

## Más información

Consulte `GUIA_SEGURIDAD_MIAS_STORE.md` en la raíz del proyecto para el flujo de
autenticación, la matriz de permisos, los endpoints y las reglas de protección.
