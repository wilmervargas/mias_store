import io,os
p='backend/models/Empresa.php'
s=open(p,encoding='utf-8').read()
old = """         = \"INSERT INTO empresa
            (id, razon_social, nombre_comercial, rif, representante, direccion, telefono, telefonos, email, eslogan, logo, moneda_base, tasa_cobro, iva_rate, igtf_rate)
            VALUES
            (:id, :razon_social, :nombre_comercial, :rif, :representante, :direccion, :telefono, :telefonos, :email, :eslogan, :logo, :moneda_base, :tasa_cobro, :iva_rate, :igtf_rate)
            ON DUPLICATE KEY UPDATE
            razon_social = VALUES(razon_social),
            nombre_comercial = VALUES(nombre_comercial),
            rif = VALUES(rif),
            representante = VALUES(representante),
            direccion = VALUES(direccion),
            telefono = VALUES(telefono),
            telefonos = VALUES(telefonos),
            email = VALUES(email),
            eslogan = VALUES(eslogan),
            logo = VALUES(logo),
            moneda_base = VALUES(moneda_base),
            tasa_cobro = VALUES(tasa_cobro),
            iva_rate = VALUES(iva_rate),
            igtf_rate = VALUES(igtf_rate)\";

         = ->prepare();
        ->execute([
            ':id' => self::ID,
            ':razon_social' => ,
            ':nombre_comercial' => ,
            ':rif' => ,
            ':representante' => ,
            ':direccion' => ,
            ':telefono' => ,
            ':telefonos' => json_encode(array_values(), JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE),
            ':email' => ,
            ':eslogan' => ,
            ':logo' => ,
            ':moneda_base' => ,
            ':tasa_cobro' => ,
            ':iva_rate' => ,
            ':igtf_rate' => ,
        ]);"""
new = """         = trim((string) (['banco_nombre'] ?? ''));
         = trim((string) (['banco_tipo_cuenta'] ?? ''));
         = trim((string) (['banco_numero_cuenta'] ?? ''));
         = trim((string) (['banco_titular'] ?? ''));
         = trim((string) (['banco_rif'] ?? ''));
         = trim((string) (['pago_movil_banco'] ?? ''));
         = self::normalizarTelefonoOpcional((string) (['pago_movil_telefono'] ?? ''));
         = trim((string) (['pago_movil_cedula'] ?? ''));
         = trim((string) (['zelle'] ?? ''));
         = trim((string) (['paypal'] ?? ''));
         = trim((string) (['binance'] ?? ''));

         = \"INSERT INTO empresa
            (id, razon_social, nombre_comercial, rif, representante, direccion, telefono, telefonos, email, eslogan, logo, moneda_base, tasa_cobro,
             banco_nombre, banco_tipo_cuenta, banco_numero_cuenta, banco_titular, banco_rif,
             pago_movil_banco, pago_movil_telefono, pago_movil_cedula,
             zelle, paypal, binance,
             iva_rate, igtf_rate)
            VALUES
            (:id, :razon_social, :nombre_comercial, :rif, :representante, :direccion, :telefono, :telefonos, :email, :eslogan, :logo, :moneda_base, :tasa_cobro,
             :banco_nombre, :banco_tipo_cuenta, :banco_numero_cuenta, :banco_titular, :banco_rif,
             :pago_movil_banco, :pago_movil_telefono, :pago_movil_cedula,
             :zelle, :paypal, :binance,
             :iva_rate, :igtf_rate)
            ON DUPLICATE KEY UPDATE
            razon_social = VALUES(razon_social),
            nombre_comercial = VALUES(nombre_comercial),
            rif = VALUES(rif),
            representante = VALUES(representante),
            direccion = VALUES(direccion),
            telefono = VALUES(telefono),
            telefonos = VALUES(telefonos),
            email = VALUES(email),
            eslogan = VALUES(eslogan),
            logo = VALUES(logo),
            moneda_base = VALUES(moneda_base),
            tasa_cobro = VALUES(tasa_cobro),
            banco_nombre = VALUES(banco_nombre),
            banco_tipo_cuenta = VALUES(banco_tipo_cuenta),
            banco_numero_cuenta = VALUES(banco_numero_cuenta),
            banco_titular = VALUES(banco_titular),
            banco_rif = VALUES(banco_rif),
            pago_movil_banco = VALUES(pago_movil_banco),
            pago_movil_telefono = VALUES(pago_movil_telefono),
            pago_movil_cedula = VALUES(pago_movil_cedula),
            zelle = VALUES(zelle),
            paypal = VALUES(paypal),
            binance = VALUES(binance),
            iva_rate = VALUES(iva_rate),
            igtf_rate = VALUES(igtf_rate)\";

         = ->prepare();
        ->execute([
            ':id' => self::ID,
            ':razon_social' => ,
            ':nombre_comercial' => ,
            ':rif' => ,
            ':representante' => ,
            ':direccion' => ,
            ':telefono' => ,
            ':telefonos' => json_encode(array_values(), JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE),
            ':email' => ,
            ':eslogan' => ,
            ':logo' => ,
            ':moneda_base' => ,
            ':tasa_cobro' => ,
            ':banco_nombre' => ,
            ':banco_tipo_cuenta' => ,
            ':banco_numero_cuenta' => ,
            ':banco_titular' => ,
            ':banco_rif' => ,
            ':pago_movil_banco' => ,
            ':pago_movil_telefono' => ,
            ':pago_movil_cedula' => ,
            ':zelle' => ,
            ':paypal' => ,
            ':binance' => ,
            ':iva_rate' => ,
            ':igtf_rate' => ,
        ]);"""
assert old in s, 'not found'
open(p,'w',encoding='utf-8').write(s.replace(old,new))
print('ok')
