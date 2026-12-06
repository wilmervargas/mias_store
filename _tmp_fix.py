path = r'backend/models/DeudaCobro.php'
t = open(path, encoding='utf-8').read()
old = '''    /** Columnas requeridas por el modulo. */
    private const COLUMNAS = [
        'monto_pagado' => \"DECIMAL(18,2) NOT NULL DEFAULT 0.00 AFTER monto\",
        'banco' => \"VARCHAR(100) NULL DEFAULT NULL AFTER orma_pago\",
        'cedula' => \"VARCHAR(30) NULL DEFAULT NULL AFTER anco\",
        'titular' => \"VARCHAR(150) NULL DEFAULT NULL AFTER cedula\",
        'correo' => \"VARCHAR(150) NULL DEFAULT NULL AFTER 	itular\",
        'moneda' => \"VARCHAR(10) NOT NULL DEFAULT 'USD' AFTER 
otas\",
        'tasa_cambio' => \"DECIMAL(18,6) NOT NULL DEFAULT 1.000000 AFTER moneda\",
        'registrado_por' => \"INT(11) NULL DEFAULT NULL AFTER 	asa_cambio\",
    ];'''
new = '''    /** Columnas requeridas por el modulo. */
    private const COLUMNAS = [
        'monto_pagado' => \"DECIMAL(18,2) NOT NULL DEFAULT 0.00 AFTER monto\",
        'banco' => \"VARCHAR(100) NULL DEFAULT NULL AFTER orma_pago\",
        'cedula' => \"VARCHAR(30) NULL DEFAULT NULL AFTER anco\",
        'titular' => \"VARCHAR(150) NULL DEFAULT NULL AFTER cedula\",
        'correo' => \"VARCHAR(150) NULL DEFAULT NULL AFTER 	itular\",
        'moneda' => \"VARCHAR(10) NOT NULL DEFAULT 'USD' AFTER 
otas\",
        'tasa_cambio' => \"DECIMAL(18,6) NOT NULL DEFAULT 1.000000 AFTER moneda\",
        'registrado_por' => \"INT(11) NULL DEFAULT NULL AFTER 	asa_cambio\",
        'comprobante' => \"VARCHAR(255) NULL DEFAULT NULL AFTER 
otas\",
    ];'''
assert old in t, 'cols'
t=t.replace(old,new)
old='''            referencia VARCHAR(100) NULL,
            notas TEXT NULL,
            moneda VARCHAR(10) NOT NULL DEFAULT 'USD','''
new='''            referencia VARCHAR(100) NULL,
            notas TEXT NULL,
            comprobante VARCHAR(255) NULL,
            moneda VARCHAR(10) NOT NULL DEFAULT 'USD','''
assert old in t, 'create'
t=t.replace(old,new)
old='''         = [
            ':estado' => ,
            ':monto_pagado' => ,
            ':forma_pago' =>  ? null : self::textoOVacio(['forma_pago'] ?? null),
            ':banco' =>  ? null : self::textoOVacio(['banco'] ?? null),
            ':cedula' =>  ? null : self::textoOVacio(['cedula'] ?? null),
            ':titular' =>  ? null : self::textoOVacio(['titular'] ?? null),
            ':correo' =>  ? null : self::textoOVacio(['correo'] ?? null),
            ':referencia' =>  ? null : self::textoOVacio(['referencia'] ?? null),
            ':notas' => self::textoOVacio(['notas'] ?? null),
            ':fecha_pago' =>  !== '' ?  : null,
            ':registrado_por' => isset(['usuario_id']) && (int) ['usuario_id'] > 0 ? (int) ['usuario_id'] : null,
            ':id' => ,
        ];

        ->prepare(\"UPDATE deudas_cobros SET
                estado = :estado,
                monto_pagado = :monto_pagado,
                forma_pago = :forma_pago,
                banco = :banco,
                cedula = :cedula,
                titular = :titular,
                correo = :correo,
                referencia = :referencia,
                notas = :notas,
                fecha_pago = :fecha_pago,
                registrado_por = :registrado_por
            WHERE id = :id\")
            ->execute();'''
new='''        // Comprobante (captura): null = conservar existente, '' = quitar, valor = nuevo nombre.
         = self::textoOVacio(['comprobante'] ?? null);
         = ;
        if (array_key_exists('comprobante', )) {
             =  ? null : self::textoOVacio(['comprobante'] ?? null);
        } elseif () {
             = null;
        }

         = [
            ':estado' => ,
            ':monto_pagado' => ,
            ':forma_pago' =>  ? null : self::textoOVacio(['forma_pago'] ?? null),
            ':banco' =>  ? null : self::textoOVacio(['banco'] ?? null),
            ':cedula' =>  ? null : self::textoOVacio(['cedula'] ?? null),
            ':titular' =>  ? null : self::textoOVacio(['titular'] ?? null),
            ':correo' =>  ? null : self::textoOVacio(['correo'] ?? null),
            ':referencia' =>  ? null : self::textoOVacio(['referencia'] ?? null),
            ':notas' => self::textoOVacio(['notas'] ?? null),
            ':comprobante' => ,
            ':fecha_pago' =>  !== '' ?  : null,
            ':registrado_por' => isset(['usuario_id']) && (int) ['usuario_id'] > 0 ? (int) ['usuario_id'] : null,
            ':id' => ,
        ];

        ->prepare(\"UPDATE deudas_cobros SET
                estado = :estado,
                monto_pagado = :monto_pagado,
                forma_pago = :forma_pago,
                banco = :banco,
                cedula = :cedula,
                titular = :titular,
                correo = :correo,
                referencia = :referencia,
                notas = :notas,
                comprobante = :comprobante,
                fecha_pago = :fecha_pago,
                registrado_por = :registrado_por
            WHERE id = :id\")
            ->execute();'''
assert old in t, 'update'
t=t.replace(old,new)
open(path,'w',encoding='utf-8').write(t)
print('ok')