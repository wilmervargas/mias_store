-- Migracion: ubicaciones planas con un campo independiente por nivel
-- Fecha: 2026-11-30
--
-- Convierte el antiguo arbol (padre_id) en columnas planas:
--   general, area, zona, sector, pasillo, estante, nivel, posicion, caja, vitrina
--
-- Ejecutar una sola vez sobre bases existentes:
--   mysql -u root mias_store < database/migracion_ubicaciones_niveles.sql
--
-- Nota: el backend aplica esta misma estructura de forma idempotente en
-- DbBootstrap::asegurarUbicaciones, por lo que no es obligatorio ejecutarla a
-- mano si se inicia el sistema despues de actualizar el codigo.

SET NAMES utf8mb4;

-- ---------------------------------------------------------------
-- 1. Columnas planas
-- ---------------------------------------------------------------
ALTER TABLE `ubicaciones`
  ADD COLUMN IF NOT EXISTS `general`  varchar(60) NOT NULL DEFAULT '' AFTER `almacen_id`,
  ADD COLUMN IF NOT EXISTS `area`     varchar(60) NOT NULL DEFAULT '' AFTER `general`,
  ADD COLUMN IF NOT EXISTS `zona`     varchar(60) NOT NULL DEFAULT '' AFTER `area`,
  ADD COLUMN IF NOT EXISTS `sector`   varchar(60) NOT NULL DEFAULT '' AFTER `zona`,
  ADD COLUMN IF NOT EXISTS `pasillo`  varchar(60) NOT NULL DEFAULT '' AFTER `sector`,
  ADD COLUMN IF NOT EXISTS `estante`  varchar(60) NOT NULL DEFAULT '' AFTER `pasillo`,
  ADD COLUMN IF NOT EXISTS `nivel`    varchar(60) NOT NULL DEFAULT '' AFTER `estante`,
  ADD COLUMN IF NOT EXISTS `posicion` varchar(60) NOT NULL DEFAULT '' AFTER `nivel`,
  ADD COLUMN IF NOT EXISTS `caja`     varchar(60) NOT NULL DEFAULT '' AFTER `posicion`,
  ADD COLUMN IF NOT EXISTS `vitrina`  varchar(60) NOT NULL DEFAULT '' AFTER `caja`;

ALTER TABLE `ubicaciones`
  MODIFY COLUMN `ruta` varchar(600) NOT NULL,
  MODIFY COLUMN `ruta_nombre` varchar(600) DEFAULT NULL;

-- ---------------------------------------------------------------
-- 2. Volcar el arbol anterior en las columnas planas
--    (solo si todavia existe padre_id)
-- ---------------------------------------------------------------
DROP PROCEDURE IF EXISTS `_mias_migrar_ubicaciones`;
DELIMITER $$
CREATE PROCEDURE `_mias_migrar_ubicaciones`()
BEGIN
  DECLARE v_fk VARCHAR(64) DEFAULT NULL;

  IF EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'ubicaciones'
       AND COLUMN_NAME = 'padre_id'
  ) THEN
    UPDATE `ubicaciones` u
    JOIN (
      WITH RECURSIVE cadena AS (
        SELECT h.id AS raiz_id, h.id AS nodo_id, h.padre_id,
               h.idtipo_ubicacion, h.nombre, h.codigo, 0 AS dist
          FROM `ubicaciones` h
        UNION ALL
        SELECT c.raiz_id, p.id, p.padre_id, p.idtipo_ubicacion, p.nombre, p.codigo, c.dist + 1
          FROM cadena c
          JOIN `ubicaciones` p ON p.id = c.padre_id
      ),
      marcada AS (
        SELECT c.raiz_id, c.dist, c.nombre, c.codigo,
               UPPER(TRIM(COALESCE(t.prefijo, ''))) AS prefijo
          FROM cadena c
          LEFT JOIN `tipos_ubicacion` t ON t.id = c.idtipo_ubicacion
      ),
      numerada AS (
        SELECT raiz_id, dist, prefijo,
               COALESCE(NULLIF(TRIM(nombre), ''), codigo) AS valor,
               CASE WHEN prefijo <> 'GEN'
                    THEN SUM(CASE WHEN prefijo <> 'GEN' THEN 1 ELSE 0 END)
                         OVER (PARTITION BY raiz_id ORDER BY dist DESC) - 1
               END AS pos
          FROM marcada
      )
      SELECT raiz_id,
             MAX(CASE WHEN prefijo = 'GEN' AND dist = 0 THEN valor END) AS general,
             MAX(CASE WHEN pos = 0 THEN valor END) AS area,
             MAX(CASE WHEN pos = 1 THEN valor END) AS zona,
             MAX(CASE WHEN pos = 2 THEN valor END) AS sector,
             MAX(CASE WHEN pos = 3 THEN valor END) AS pasillo,
             MAX(CASE WHEN pos = 4 THEN valor END) AS estante,
             MAX(CASE WHEN pos = 5 THEN valor END) AS nivel,
             MAX(CASE WHEN pos = 6 THEN valor END) AS posicion,
             MAX(CASE WHEN pos = 7 THEN valor END) AS caja,
             MAX(CASE WHEN pos = 8 THEN valor END) AS vitrina
        FROM numerada
       GROUP BY raiz_id
    ) x ON x.raiz_id = u.id
    SET u.general  = COALESCE(x.general, ''),
        u.area     = COALESCE(x.area, ''),
        u.zona     = COALESCE(x.zona, ''),
        u.sector   = COALESCE(x.sector, ''),
        u.pasillo  = COALESCE(x.pasillo, ''),
        u.estante  = COALESCE(x.estante, ''),
        u.nivel    = COALESCE(x.nivel, ''),
        u.posicion = COALESCE(x.posicion, ''),
        u.caja     = COALESCE(x.caja, ''),
        u.vitrina  = COALESCE(x.vitrina, '');

    -- Quitar la llave foranea y la columna del arbol anterior.
    SELECT CONSTRAINT_NAME INTO v_fk
      FROM information_schema.KEY_COLUMN_USAGE
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'ubicaciones'
       AND COLUMN_NAME = 'padre_id'
       AND REFERENCED_TABLE_NAME IS NOT NULL
     LIMIT 1;

    IF v_fk IS NOT NULL THEN
      SET @sql = CONCAT('ALTER TABLE `ubicaciones` DROP FOREIGN KEY `', v_fk, '`');
      PREPARE st FROM @sql;
      EXECUTE st;
      DEALLOCATE PREPARE st;
    END IF;

    ALTER TABLE `ubicaciones` DROP COLUMN `padre_id`;
  END IF;
END$$
DELIMITER ;

CALL `_mias_migrar_ubicaciones`();
DROP PROCEDURE `_mias_migrar_ubicaciones`;

-- ---------------------------------------------------------------
-- 3. Recalcular nombre, ruta, ruta legible y profundidad
-- ---------------------------------------------------------------
UPDATE `ubicaciones`
SET `area`     = IF(`general` <> '', '', `area`),
    `zona`     = IF(`general` <> '', '', `zona`),
    `sector`   = IF(`general` <> '', '', `sector`),
    `pasillo`  = IF(`general` <> '', '', `pasillo`),
    `estante`  = IF(`general` <> '', '', `estante`),
    `nivel`    = IF(`general` <> '', '', `nivel`),
    `posicion` = IF(`general` <> '', '', `posicion`),
    `caja`     = IF(`general` <> '', '', `caja`),
    `vitrina`  = IF(`general` <> '', '', `vitrina`),
    `nombre`   = COALESCE(
        NULLIF(`vitrina`, ''), NULLIF(`caja`, ''), NULLIF(`posicion`, ''),
        NULLIF(`nivel`, ''), NULLIF(`estante`, ''), NULLIF(`pasillo`, ''),
        NULLIF(`sector`, ''), NULLIF(`zona`, ''), NULLIF(`area`, ''),
        NULLIF(`general`, ''), `codigo`
    ),
    `ruta` = COALESCE(
        NULLIF(CONCAT_WS('/', NULLIF(`general`, ''), NULLIF(`area`, ''), NULLIF(`zona`, ''),
                         NULLIF(`sector`, ''), NULLIF(`pasillo`, ''), NULLIF(`estante`, ''),
                         NULLIF(`nivel`, ''), NULLIF(`posicion`, ''), NULLIF(`caja`, ''),
                         NULLIF(`vitrina`, '')), ''),
        `codigo`
    ),
    `ruta_nombre` = COALESCE(
        NULLIF(CONCAT_WS(' › ', NULLIF(`general`, ''), NULLIF(`area`, ''), NULLIF(`zona`, ''),
                         NULLIF(`sector`, ''), NULLIF(`pasillo`, ''), NULLIF(`estante`, ''),
                         NULLIF(`nivel`, ''), NULLIF(`posicion`, ''), NULLIF(`caja`, ''),
                         NULLIF(`vitrina`, '')), ''),
        `codigo`
    ),
    `profundidad` = CASE
        WHEN `general` <> '' THEN 0
        WHEN `vitrina` <> '' THEN 9
        WHEN `caja` <> '' THEN 8
        WHEN `posicion` <> '' THEN 7
        WHEN `nivel` <> '' THEN 6
        WHEN `estante` <> '' THEN 5
        WHEN `pasillo` <> '' THEN 4
        WHEN `sector` <> '' THEN 3
        WHEN `zona` <> '' THEN 2
        WHEN `area` <> '' THEN 1
        ELSE 0
    END;

UPDATE `ubicaciones` u
JOIN `tipos_ubicacion` t ON UPPER(TRIM(t.prefijo)) = (
    CASE
        WHEN u.general <> '' THEN 'GEN'
        WHEN u.vitrina <> '' THEN 'VIT'
        WHEN u.caja <> '' THEN 'CAJ'
        WHEN u.posicion <> '' THEN 'POS'
        WHEN u.nivel <> '' THEN 'NIV'
        WHEN u.estante <> '' THEN 'EST'
        WHEN u.pasillo <> '' THEN 'PAS'
        WHEN u.sector <> '' THEN 'SEC'
        WHEN u.zona <> '' THEN 'ZON'
        WHEN u.area <> '' THEN 'ARE'
        ELSE 'GEN'
    END
)
SET u.idtipo_ubicacion = t.id;

UPDATE `ubicaciones` SET `es_default` = IF(`general` <> '', 1, 0);

-- ---------------------------------------------------------------
-- 4. Garantizar una General por almacen
-- ---------------------------------------------------------------
INSERT INTO `ubicaciones`
    (`almacen_id`, `general`, `area`, `zona`, `sector`, `pasillo`, `estante`,
     `nivel`, `posicion`, `caja`, `vitrina`, `idtipo_ubicacion`, `codigo`,
     `nombre`, `ruta`, `ruta_nombre`, `profundidad`, `es_default`, `idestatus`)
SELECT a.id, 'General', '', '', '', '', '', '', '', '', '', t.id,
       CONCAT('GEN', IF(EXISTS (
           SELECT 1 FROM `ubicaciones` x
            WHERE x.almacen_id = a.id AND x.codigo = 'GEN'
       ), CONCAT('-', a.id), '')),
       'General', 'General', 'General', 0, 1, 1
  FROM `almacenes` a
  JOIN `tipos_ubicacion` t ON UPPER(TRIM(t.prefijo)) = 'GEN'
 WHERE NOT EXISTS (
     SELECT 1
       FROM `ubicaciones` u
      WHERE u.almacen_id = a.id
        AND (u.general <> '' OR u.idtipo_ubicacion = t.id)
 );

UPDATE `ubicaciones` SET `es_default` = 0 WHERE `general` = '';

-- ---------------------------------------------------------------
-- 5. Una sola ubicacion por ruta dentro de cada almacen
-- ---------------------------------------------------------------
ALTER TABLE `ubicaciones`
  ADD UNIQUE KEY IF NOT EXISTS `uq_ubicacion_ruta`
    (`almacen_id`, `general`, `area`, `zona`, `sector`, `pasillo`,
     `estante`, `nivel`, `posicion`, `caja`, `vitrina`);
