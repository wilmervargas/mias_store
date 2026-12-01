<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/Database.php';

/**
 * Ubicaciones fisicas planas dentro de un almacen.
 *
 * Cada ubicacion guarda un campo independiente por nivel:
 *   general, area, zona, sector, pasillo, estante, nivel, posicion, caja, vitrina
 *
 * No hay arbol ni padre_id: una fila representa una direccion completa. Los
 * niveles se llenan en orden desde Area hasta el nivel mas profundo usado.
 * General es un nivel terminal y exclusivo: si esta lleno, los demas quedan vacios.
 */
class Ubicacion
{
    /** Niveles canonicos, en el orden en que se piden al crear una ubicacion. */
    public const NIVELES = [
        'general'  => ['prefijo' => 'GEN', 'label' => 'General'],
        'area'     => ['prefijo' => 'ARE', 'label' => 'Area'],
        'zona'     => ['prefijo' => 'ZON', 'label' => 'Zona'],
        'sector'   => ['prefijo' => 'SEC', 'label' => 'Sector'],
        'pasillo'  => ['prefijo' => 'PAS', 'label' => 'Pasillo'],
        'estante'  => ['prefijo' => 'EST', 'label' => 'Estante'],
        'nivel'    => ['prefijo' => 'NIV', 'label' => 'Nivel'],
        'posicion' => ['prefijo' => 'POS', 'label' => 'Posicion'],
        'caja'     => ['prefijo' => 'CAJ', 'label' => 'Caja'],
        'vitrina'  => ['prefijo' => 'VIT', 'label' => 'Vitrina'],
    ];

    private const SEPARADOR_RUTA = ' › ';
    private const MAX_VALOR = 60;

    /** Lista de campos de nivel en orden. */
    public static function campos(): array
    {
        return array_keys(self::NIVELES);
    }

    public static function etiqueta(string $campo): string
    {
        return self::NIVELES[$campo]['label'] ?? ucfirst($campo);
    }

    /**
     * Listado plano de ubicaciones con filtros: q, tipo, estatus.
     * Incluye stock directo y stock acumulado de las ubicaciones que comparten
     * la misma ruta (misma combinacion de niveles llenos).
     */
    public static function obtenerTodas(?int $almacenId = null, bool $soloActivas = true, array $f = []): array
    {
        $db     = Database::conectar();
        $where  = ['1 = 1'];
        $params = [];

        if ($almacenId !== null && $almacenId > 0) {
            $where[]        = 'u.almacen_id = :alm';
            $params[':alm'] = $almacenId;
        }

        if (isset($f['estatus']) && $f['estatus'] !== '') {
            $where[]            = 'u.idestatus = :estatus';
            $params[':estatus'] = (int) $f['estatus'];
        } elseif ($soloActivas) {
            $where[] = 'u.idestatus = 1';
        }

        if (!empty($f['tipo'])) {
            $where[]        = 'u.idtipo_ubicacion = :tipo';
            $params[':tipo'] = (int) $f['tipo'];
        }

        if (!empty($f['q'])) {
            $where[]       = "CONCAT_WS(' ', u.codigo, u.nombre, u.ruta, u.ruta_nombre,
                                u.general, u.area, u.zona, u.sector, u.pasillo,
                                u.estante, u.nivel, u.posicion, u.caja, u.vitrina) LIKE :q";
            $params[':q']  = '%' . trim((string) $f['q']) . '%';
        }

        $whereSql = implode(' AND ', $where);
        $condH    = self::condicionRuta('h');
        $condH2   = self::condicionRuta('h2');

        $sql = "SELECT u.*, a.codigo AS almacen_codigo, a.nombre AS almacen,
                       t.nombre AS tipo_ubicacion, t.orden AS tipo_orden,
                       t.prefijo AS tipo_prefijo, t.descripcion AS tipo_descripcion,
                       (SELECT COALESCE(SUM(i.cantidad), 0)
                          FROM inventario i WHERE i.ubicacion_id = u.id) AS unidades,
                       (SELECT COUNT(DISTINCT i.producto_id)
                          FROM inventario i WHERE i.ubicacion_id = u.id) AS productos_directos,
                       (SELECT COUNT(*)
                          FROM inventario i WHERE i.ubicacion_id = u.id AND i.cantidad <> 0) AS total_inventario_uso,
                       (SELECT COUNT(*)
                          FROM producto_almacen pa WHERE pa.ubicacion_preferida_id = u.id) AS total_preferida,
                       (SELECT COALESCE(SUM(i.cantidad), 0)
                          FROM inventario i
                          JOIN ubicaciones h ON h.id = i.ubicacion_id
                         WHERE h.almacen_id = u.almacen_id AND {$condH}) AS unidades_acumuladas,
                       (SELECT COUNT(DISTINCT i.producto_id)
                          FROM inventario i
                          JOIN ubicaciones h ON h.id = i.ubicacion_id
                         WHERE h.almacen_id = u.almacen_id AND {$condH}) AS productos_acumulados,
                       (SELECT COUNT(*)
                          FROM ubicaciones h2
                         WHERE h2.almacen_id = u.almacen_id AND h2.id <> u.id AND {$condH2}) AS total_derivadas
                FROM ubicaciones u
                JOIN almacenes a ON a.id = u.almacen_id
                LEFT JOIN tipos_ubicacion t ON t.id = u.idtipo_ubicacion
                WHERE {$whereSql}
                ORDER BY a.codigo, u.profundidad, u.ruta";

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $filas = $stmt->fetchAll();

        foreach ($filas as &$fila) {
            self::decorar($fila);
        }

        return $filas;
    }

    /** Condicion SQL que empareja las ubicaciones con la misma ruta que `u`. */
    private static function condicionRuta(string $alias): string
    {
        $partes = [];
        foreach (self::campos() as $campo) {
            $partes[] = "(u.`{$campo}` = '' OR {$alias}.`{$campo}` = u.`{$campo}`)";
        }
        return implode(' AND ', $partes);
    }

    public static function obtenerPorId(int $id): ?array
    {
        $db = Database::conectar();
        $stmt = $db->prepare("SELECT * FROM ubicaciones WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $fila = $stmt->fetch();
        if (!$fila) return null;
        self::decorar($fila, false);
        return $fila;
    }

    /** Agrega campos derivados (niveles, es_general, permisos) a una fila. */
    private static function decorar(array &$fila, bool $conMetricas = true): void
    {
        $niveles = [];
        foreach (self::NIVELES as $campo => $meta) {
            $fila[$campo] = trim((string) ($fila[$campo] ?? ''));
            if ($fila[$campo] !== '') {
                $niveles[] = ['campo' => $campo, 'label' => $meta['label'], 'valor' => $fila[$campo]];
            }
        }

        $fila['niveles']    = $niveles;
        $fila['es_general'] = self::filaEsGeneral($fila);
        $fila['es_default'] = (int) ($fila['es_default'] ?? 0);
        $fila['profundidad'] = (int) ($fila['profundidad'] ?? 0);

        if (trim((string) ($fila['ruta_nombre'] ?? '')) === '') {
            $fila['ruta_nombre'] = (string) ($fila['ruta'] ?? '');
        }

        if (!$conMetricas) return;

        foreach (['unidades', 'productos_directos', 'total_inventario_uso', 'total_preferida',
                  'unidades_acumuladas', 'productos_acumulados', 'total_derivadas'] as $clave) {
            $fila[$clave] = (int) ($fila[$clave] ?? 0);
        }

        // Compatibilidad con consumidores anteriores del API.
        $fila['unidades_subarbol']  = $fila['unidades_acumuladas'];
        $fila['productos_subarbol'] = $fila['productos_acumulados'];
        $fila['total_descendientes'] = $fila['total_derivadas'];

        $fila['puede_crear_dentro'] = !$fila['es_general'] && $fila['profundidad'] < count(self::NIVELES) - 1;
        $fila['puede_desactivar']   = !$fila['es_general']
            && $fila['total_inventario_uso'] === 0
            && $fila['total_preferida'] === 0;
        $fila['puede_eliminar']     = !$fila['es_general']
            && $fila['total_inventario_uso'] === 0
            && $fila['total_preferida'] === 0;
    }

    /** Tipos de ubicacion ordenados, con el campo plano que les corresponde. */
    public static function tipos(): array
    {
        $db = Database::conectar();
        $filas = $db->query(
            "SELECT id, nombre, idestatus, orden, prefijo, descripcion
             FROM tipos_ubicacion
             WHERE idestatus = 1
             ORDER BY COALESCE(orden, 999), id"
        )->fetchAll();

        $porPrefijo = [];
        foreach (self::NIVELES as $campo => $meta) {
            $porPrefijo[$meta['prefijo']] = $campo;
        }

        foreach ($filas as &$fila) {
            $prefijo = strtoupper(trim((string) ($fila['prefijo'] ?? '')));
            $fila['campo'] = $porPrefijo[$prefijo] ?? self::campoPorNombre((string) ($fila['nombre'] ?? ''));
        }

        return $filas;
    }

    public static function obtenerTipo(int $id): ?array
    {
        $db = Database::conectar();
        $stmt = $db->prepare("SELECT * FROM tipos_ubicacion WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $id]);
        $fila = $stmt->fetch();
        return $fila ?: null;
    }

    /** Devuelve el tipo configurado para un campo de nivel. */
    public static function obtenerTipoPorCampo(string $campo): ?array
    {
        $prefijo = self::NIVELES[$campo]['prefijo'] ?? null;
        if ($prefijo === null) return null;

        $db = Database::conectar();
        $stmt = $db->prepare("SELECT * FROM tipos_ubicacion WHERE UPPER(TRIM(prefijo)) = :p LIMIT 1");
        $stmt->execute([':p' => $prefijo]);
        $fila = $stmt->fetch();
        if ($fila) return $fila;

        $stmt = $db->prepare("SELECT * FROM tipos_ubicacion WHERE LOWER(TRIM(nombre)) = :n LIMIT 1");
        $stmt->execute([':n' => strtolower(self::etiqueta($campo))]);
        $fila = $stmt->fetch();
        return $fila ?: null;
    }

    public static function crear(array $d): int
    {
        $db = Database::conectar();
        $almacenId = (int) ($d['almacen_id'] ?? 0);
        if ($almacenId <= 0) {
            throw new InvalidArgumentException('Debes indicar el almacen');
        }

        $valores = self::leerNiveles($d);
        $info    = self::analizarNiveles($valores);

        $tipo = self::obtenerTipoPorCampo($info['campo']);
        if (!$tipo) {
            throw new InvalidArgumentException('El nivel ' . self::etiqueta($info['campo']) . ' no esta configurado.');
        }

        if ($info['es_general'] && self::existeGeneral($almacenId)) {
            throw new RuntimeException('Ya existe una ubicacion General en este almacen.');
        }

        $codigo = self::normalizarCodigo((string) ($d['codigo'] ?? ''));
        if ($codigo === '') {
            $codigo = self::siguienteCodigo($almacenId, $tipo);
        }
        self::verificarCodigoDisponible($almacenId, $codigo);
        self::verificarRutaDisponible($almacenId, $valores);

        $columnas = self::campos();
        $sets     = implode(', ', array_map(static fn (string $c): string => "`{$c}`", $columnas));
        $marcas   = implode(', ', array_map(static fn (string $c): string => ":{$c}", $columnas));

        $sql = "INSERT INTO ubicaciones
                    (almacen_id, {$sets}, idtipo_ubicacion, codigo, nombre, ruta, ruta_nombre,
                     profundidad, es_default, idestatus)
                VALUES
                    (:almacen, {$marcas}, :tipo, :codigo, :nombre, :ruta, :ruta_nombre,
                     :prof, :es_default, 1)";

        $params = [
            ':almacen'     => $almacenId,
            ':tipo'        => (int) $tipo['id'],
            ':codigo'      => $codigo,
            ':nombre'      => $info['nombre'],
            ':ruta'        => $info['ruta'],
            ':ruta_nombre' => $info['ruta_nombre'],
            ':prof'        => $info['profundidad'],
            ':es_default'  => $info['es_general'] ? 1 : 0,
        ];
        foreach ($columnas as $campo) {
            $params[':' . $campo] = $valores[$campo];
        }

        try {
            $stmt = $db->prepare($sql);
            $stmt->execute($params);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') {
                throw new RuntimeException('Ya existe una ubicacion con esa ruta o codigo en este almacen.');
            }
            throw $e;
        }

        return (int) $db->lastInsertId();
    }

    public static function actualizar(int $id, array $d): bool
    {
        $db = Database::conectar();
        $actual = self::obtenerPorId($id);
        if (!$actual) {
            throw new InvalidArgumentException('Ubicacion no encontrada');
        }

        $almacenId = (int) $actual['almacen_id'];
        $valores   = self::leerNiveles($d, $actual);
        $info      = self::analizarNiveles($valores);

        $tipo = self::obtenerTipoPorCampo($info['campo']);
        if (!$tipo) {
            throw new InvalidArgumentException('El nivel ' . self::etiqueta($info['campo']) . ' no esta configurado.');
        }

        $eraGeneral = self::filaEsGeneral($actual);
        if ($eraGeneral && !$info['es_general']) {
            throw new RuntimeException('La ubicacion General del almacen no puede cambiar a otro nivel.');
        }
        if ($info['es_general'] && !$eraGeneral && self::existeGeneral($almacenId, $id)) {
            throw new RuntimeException('Ya existe una ubicacion General en este almacen.');
        }

        $codigo = array_key_exists('codigo', $d)
            ? self::normalizarCodigo((string) $d['codigo'])
            : (string) $actual['codigo'];
        if ($codigo === '') $codigo = (string) $actual['codigo'];
        self::verificarCodigoDisponible($almacenId, $codigo, $id);
        self::verificarRutaDisponible($almacenId, $valores, $id);

        $idestatus = (int) ($d['idestatus'] ?? $actual['idestatus']);
        if ($info['es_general'] && $idestatus !== 1) {
            throw new RuntimeException('La ubicacion General del almacen no se puede desactivar.');
        }

        $columnas = self::campos();
        $sets = implode(', ', array_map(static fn (string $c): string => "`{$c}` = :{$c}", $columnas));

        $sql = "UPDATE ubicaciones
                   SET {$sets},
                       idtipo_ubicacion = :tipo,
                       codigo = :codigo,
                       nombre = :nombre,
                       ruta = :ruta,
                       ruta_nombre = :ruta_nombre,
                       profundidad = :prof,
                       es_default = :es_default,
                       idestatus = :estatus
                 WHERE id = :id";

        $params = [
            ':id'          => $id,
            ':tipo'        => (int) $tipo['id'],
            ':codigo'      => $codigo,
            ':nombre'      => $info['nombre'],
            ':ruta'        => $info['ruta'],
            ':ruta_nombre' => $info['ruta_nombre'],
            ':prof'        => $info['profundidad'],
            ':es_default'  => $info['es_general'] ? 1 : 0,
            ':estatus'     => $idestatus,
        ];
        foreach ($columnas as $campo) {
            $params[':' . $campo] = $valores[$campo];
        }

        try {
            $stmt = $db->prepare($sql);
            return $stmt->execute($params);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') {
                throw new RuntimeException('Ya existe una ubicacion con esa ruta o codigo en este almacen.');
            }
            throw $e;
        }
    }

    /**
     * Sugiere el codigo para un nuevo nivel.
     * El nombre ya no se sugiere: cada nivel lo escribe el usuario.
     */
    public static function sugerir(int $almacenId, int $tipoId): array
    {
        if ($almacenId <= 0) throw new InvalidArgumentException('Debes indicar el almacen');
        $tipo = self::obtenerTipo($tipoId);
        if (!$tipo) throw new InvalidArgumentException('El tipo de ubicacion no existe');

        return [
            'codigo' => self::siguienteCodigo($almacenId, $tipo),
            'nombre' => '',
        ];
    }

    public static function eliminar(int $id): bool
    {
        $db = Database::conectar();
        $actual = self::obtenerPorId($id);
        if (!$actual) {
            throw new InvalidArgumentException('Ubicacion no encontrada');
        }
        if (self::filaEsGeneral($actual)) {
            throw new RuntimeException('La ubicacion General del almacen no se puede desactivar.');
        }

        $vinculos = self::vinculos($id);
        if ($vinculos['inventario'] > 0 || $vinculos['preferida'] > 0) {
            throw new RuntimeException(
                "No se puede desactivar la ubicacion: tiene {$vinculos['inventario']} registro(s) de inventario "
                . "y {$vinculos['preferida']} referencia(s) como ubicacion preferida."
            );
        }

        $stmt = $db->prepare("UPDATE ubicaciones SET idestatus = 2 WHERE id = :id");
        return $stmt->execute([':id' => $id]);
    }

    /** Borrado fisico de una ubicacion que no esta en uso (sin stock ni referencias). */
    public static function eliminarFisico(int $id): array
    {
        $db = Database::conectar();
        $db->beginTransaction();

        try {
            $actual = self::obtenerPorId($id);
            if (!$actual) {
                $db->rollBack();
                return ['ok' => false, 'codigo' => 404, 'error' => "Ubicacion #{$id} no encontrada"];
            }
            if (self::filaEsGeneral($actual)) {
                $db->rollBack();
                return [
                    'ok'     => false,
                    'codigo' => 409,
                    'error'  => 'La ubicacion General del almacen no se puede eliminar.',
                ];
            }

            $stmtUso = $db->prepare(
                "SELECT
                    (SELECT COUNT(*) FROM inventario WHERE ubicacion_id = :u1 AND cantidad <> 0) AS stock,
                    (SELECT COUNT(*) FROM inventario WHERE ubicacion_id = :u2 AND cantidad = 0) AS cero,
                    (SELECT COUNT(*) FROM producto_almacen WHERE ubicacion_preferida_id = :u3) AS preferidas"
            );
            $stmtUso->execute([':u1' => $id, ':u2' => $id, ':u3' => $id]);
            $uso = $stmtUso->fetch() ?: [];

            $stock      = (int) ($uso['stock'] ?? 0);
            $cero       = (int) ($uso['cero'] ?? 0);
            $preferidas = (int) ($uso['preferidas'] ?? 0);

            if ($stock > 0 || $preferidas > 0) {
                $db->rollBack();
                $detalles = [];
                if ($stock > 0) $detalles[] = "{$stock} registro(s) con stock";
                if ($preferidas > 0) $detalles[] = "{$preferidas} referencia(s) como ubicacion preferida";
                return [
                    'ok'     => false,
                    'codigo' => 409,
                    'error'  => 'No se puede eliminar la ubicacion: tiene ' . implode(' y ', $detalles) . '.',
                ];
            }

            // Los registros de inventario en cero no representan uso real.
            if ($cero > 0) {
                $stmtCero = $db->prepare("DELETE FROM inventario WHERE ubicacion_id = :u AND cantidad = 0");
                $stmtCero->execute([':u' => $id]);
            }

            $stmtDel = $db->prepare("DELETE FROM ubicaciones WHERE id = :id");
            $stmtDel->execute([':id' => $id]);

            $db->commit();

            return [
                'ok'              => true,
                'eliminadas'      => 1,
                'inventario_cero' => $cero,
            ];
        } catch (Throwable $e) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            return [
                'ok'     => false,
                'codigo' => 409,
                'error'  => 'No se pudo eliminar la ubicacion porque tiene registros vinculados.',
            ];
        }
    }

    private static function vinculos(int $id): array
    {
        $db = Database::conectar();
        $stmt = $db->prepare(
            "SELECT
                (SELECT COUNT(*) FROM inventario      WHERE ubicacion_id = :u1) AS inventario,
                (SELECT COUNT(*) FROM producto_almacen WHERE ubicacion_preferida_id = :u2) AS preferida"
        );
        $stmt->execute([':u1' => $id, ':u2' => $id]);
        $v = $stmt->fetch() ?: [];
        return [
            'inventario' => (int) ($v['inventario'] ?? 0),
            'preferida'  => (int) ($v['preferida'] ?? 0),
        ];
    }

    /** Lee y limpia los campos de nivel desde el payload. */
    private static function leerNiveles(array $d, ?array $actual = null): array
    {
        $valores = [];
        foreach (self::campos() as $campo) {
            if (array_key_exists($campo, $d)) {
                $valores[$campo] = self::limpiarValor($d[$campo]);
            } elseif ($actual !== null) {
                $valores[$campo] = self::limpiarValor($actual[$campo] ?? '');
            } else {
                $valores[$campo] = '';
            }
        }
        return $valores;
    }

    /** Valida la combinacion de niveles y calcula nombre, ruta y profundidad. */
    private static function analizarNiveles(array $valores): array
    {
        $general = $valores['general'];

        $otros = [];
        foreach (self::campos() as $campo) {
            if ($campo !== 'general' && $valores[$campo] !== '') {
                $otros[$campo] = $valores[$campo];
            }
        }

        if ($general !== '') {
            if ($otros) {
                throw new InvalidArgumentException('El nivel General no puede combinarse con otros niveles.');
            }
            return [
                'es_general'  => true,
                'profundidad' => 0,
                'campo'       => 'general',
                'nombre'      => $general,
                'ruta'        => $general,
                'ruta_nombre' => $general,
            ];
        }

        if (!$otros) {
            throw new InvalidArgumentException('Debes indicar al menos el nivel Area.');
        }

        $orden = [];
        foreach (self::campos() as $campo) {
            if ($campo !== 'general') $orden[] = $campo;
        }

        $ultimo = -1;
        foreach ($orden as $i => $campo) {
            if ($valores[$campo] !== '') $ultimo = $i;
        }

        for ($i = 0; $i <= $ultimo; $i++) {
            if ($valores[$orden[$i]] === '') {
                throw new InvalidArgumentException(
                    'Completa los niveles en orden: falta ' . self::etiqueta($orden[$i]) . '.'
                );
            }
        }

        $rellenos = [];
        for ($i = 0; $i <= $ultimo; $i++) {
            $rellenos[] = $valores[$orden[$i]];
        }

        return [
            'es_general'  => false,
            'profundidad' => $ultimo + 1,
            'campo'       => $orden[$ultimo],
            'nombre'      => $rellenos[count($rellenos) - 1],
            'ruta'        => implode('/', $rellenos),
            'ruta_nombre' => implode(self::SEPARADOR_RUTA, $rellenos),
        ];
    }

    private static function limpiarValor($valor): string
    {
        $valor = trim((string) $valor);
        $valor = preg_replace('/\s+/u', ' ', $valor) ?? $valor;
        // El separador de ruta no debe aparecer dentro de un valor.
        $valor = str_replace(['/', '›'], '-', $valor);
        return function_exists('mb_substr')
            ? mb_substr($valor, 0, self::MAX_VALOR, 'UTF-8')
            : substr($valor, 0, self::MAX_VALOR);
    }

    private static function filaEsGeneral(array $fila): bool
    {
        if (trim((string) ($fila['general'] ?? '')) !== '') return true;
        if ((int) ($fila['es_default'] ?? 0) === 1) return true;

        $prefijo = strtoupper(trim((string) ($fila['tipo_prefijo'] ?? '')));
        if ($prefijo === 'GEN') return true;

        return strcasecmp(trim((string) ($fila['tipo_ubicacion'] ?? '')), 'General') === 0;
    }

    private static function esGeneralTipo(array $tipo): bool
    {
        return strtoupper(trim((string) ($tipo['prefijo'] ?? ''))) === 'GEN'
            || strcasecmp(trim((string) ($tipo['nombre'] ?? '')), 'General') === 0;
    }

    private static function campoPorNombre(string $nombre): ?string
    {
        $buscado = strtolower(trim($nombre));
        foreach (self::NIVELES as $campo => $meta) {
            if (strtolower($meta['label']) === $buscado) return $campo;
        }
        return null;
    }

    private static function existeGeneral(int $almacenId, ?int $excluirId = null): bool
    {
        $db = Database::conectar();
        $sql = "SELECT 1
                FROM ubicaciones u
                LEFT JOIN tipos_ubicacion t ON t.id = u.idtipo_ubicacion
                WHERE u.almacen_id = :a
                  AND (u.general <> ''
                       OR UPPER(TRIM(COALESCE(t.prefijo, ''))) = 'GEN'
                       OR LOWER(TRIM(COALESCE(t.nombre, ''))) = 'general')";
        $params = [':a' => $almacenId];
        if ($excluirId !== null) {
            $sql .= " AND u.id <> :id";
            $params[':id'] = $excluirId;
        }
        $sql .= " LIMIT 1";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        return (bool) $stmt->fetchColumn();
    }

    private static function normalizarCodigo(string $codigo): string
    {
        $codigo = strtoupper(trim($codigo));
        $codigo = preg_replace('/\s+/', ' ', $codigo) ?? $codigo;
        return $codigo;
    }

    private static function verificarCodigoDisponible(int $almacenId, string $codigo, ?int $excluirId = null): void
    {
        $db = Database::conectar();
        $sql = "SELECT id FROM ubicaciones WHERE almacen_id = :a AND codigo = :c";
        $params = [':a' => $almacenId, ':c' => $codigo];
        if ($excluirId !== null) {
            $sql .= " AND id <> :id";
            $params[':id'] = $excluirId;
        }
        $sql .= " LIMIT 1";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        if ($stmt->fetchColumn()) {
            throw new RuntimeException("Ya existe una ubicacion con el codigo «{$codigo}» en este almacen.");
        }
    }

    private static function verificarRutaDisponible(int $almacenId, array $valores, ?int $excluirId = null): void
    {
        $db = Database::conectar();
        $sql = "SELECT id FROM ubicaciones WHERE almacen_id = :a";
        $params = [':a' => $almacenId];
        foreach (self::campos() as $campo) {
            $sql .= " AND `{$campo}` = :{$campo}";
            $params[':' . $campo] = $valores[$campo];
        }
        if ($excluirId !== null) {
            $sql .= " AND id <> :id";
            $params[':id'] = $excluirId;
        }
        $sql .= " LIMIT 1";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        if ($stmt->fetchColumn()) {
            throw new RuntimeException('Ya existe una ubicacion con esa misma ruta en este almacen.');
        }
    }

    private static function siguienteCodigo(int $almacenId, array $tipo): string
    {
        $prefijo = strtoupper(trim((string) ($tipo['prefijo'] ?? '')));
        if ($prefijo === '') {
            $prefijo = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) ($tipo['nombre'] ?? '')) ?? '');
            $prefijo = substr($prefijo, 0, 3);
        }
        if ($prefijo === '') $prefijo = 'UBI';

        if (self::esGeneralTipo($tipo)) {
            if (!self::codigoExiste($almacenId, 'GEN')) return 'GEN';
            $prefijo = 'GEN';
        }

        $db = Database::conectar();
        $stmt = $db->prepare("SELECT codigo FROM ubicaciones WHERE almacen_id = :a AND codigo LIKE :p");
        $stmt->execute([':a' => $almacenId, ':p' => $prefijo . '%']);

        $max = 0;
        foreach ($stmt->fetchAll(PDO::FETCH_COLUMN) as $codigo) {
            if (preg_match('/^' . preg_quote($prefijo, '/') . '-(\d+)$/i', (string) $codigo, $m)) {
                $max = max($max, (int) $m[1]);
            }
        }

        $n = $max + 1;
        do {
            $candidato = $prefijo . '-' . str_pad((string) $n, 2, '0', STR_PAD_LEFT);
            $n++;
        } while (self::codigoExiste($almacenId, $candidato));

        return $candidato;
    }

    private static function codigoExiste(int $almacenId, string $codigo): bool
    {
        $db = Database::conectar();
        $stmt = $db->prepare("SELECT 1 FROM ubicaciones WHERE almacen_id = :a AND codigo = :c LIMIT 1");
        $stmt->execute([':a' => $almacenId, ':c' => $codigo]);
        return (bool) $stmt->fetchColumn();
    }
}
