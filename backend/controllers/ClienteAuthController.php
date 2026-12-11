<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../models/ClienteAuth.php';
require_once __DIR__ . '/../models/NotificacionPanel.php';
require_once __DIR__ . '/../core/Auth.php';

class ClienteAuthController
{
    private function iniciarSesion(): void
    {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            Auth::iniciar('mias_store_cliente_sid');
        }
    }

    private function emailValido(string $email): bool
    {
        return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }

    public function registrar(): void
    {
        $d = cuerpoJson();
        $email = ClienteAuth::normalizarEmail((string) ($d['email'] ?? ''));
        $nombre = trim((string) ($d['nombre'] ?? ''));
        $telefono = trim((string) ($d['telefono'] ?? ''));
        $password = (string) ($d['password'] ?? '');
        $pregunta = trim((string) ($d['pregunta_seguridad'] ?? ''));
        $respuesta = trim((string) ($d['respuesta_seguridad'] ?? ''));

        if ($email === '' || !$this->emailValido($email)) responder(false, 'Ingresa un correo electrónico válido.', 422);
        if ($nombre === '') responder(false, 'El nombre es obligatorio.', 422);
        if ($telefono === '') responder(false, 'El número de teléfono es obligatorio.', 422);
        if (strlen($password) < 6) responder(false, 'La contraseña debe tener al menos 6 caracteres.', 422);
        if ($pregunta === '') responder(false, 'Selecciona o escribe una pregunta de seguridad.', 422);
        if (trim($respuesta) === '') responder(false, 'La respuesta de seguridad es obligatoria.', 422);

        try {
            ClienteAuth::asegurarTabla();
            $res = ClienteAuth::registrarCliente([
                'email' => $email,
                'nombre' => $nombre,
                'telefono' => $telefono,
                'password' => $password,
                'pregunta_seguridad' => $pregunta,
                'respuesta_seguridad' => $respuesta,
            ]);

            $this->iniciarSesion();
            session_regenerate_id(true);
            $_SESSION['cliente_id'] = (int) $res['cliente_id'];
            $_SESSION['tienda_user_id'] = (int) $res['usuario_id'];
            unset($_SESSION['user_id']);

            // Notificar al panel (admin/vendedores) y por WhatsApp (best-effort).
            $this->notificarNuevoCliente([
                'cliente_id' => (int) $res['cliente_id'],
                'nombre' => $nombre,
                'email' => $email,
                'telefono' => $telefono,
            ]);

            responder(true, ['cliente' => $res['cliente'], 'mensaje' => 'Cuenta creada correctamente.'], 201);
        } catch (Throwable $e) {
            responder(false, $e->getMessage() ?: 'No se pudo registrar.', 422);
        }
    }

    public function login(): void
    {
        $d = cuerpoJson();
        $email = ClienteAuth::normalizarEmail((string) ($d['email'] ?? ''));
        $password = (string) ($d['password'] ?? '');

        if ($email === '' || $password === '') responder(false, 'Correo y contraseña son obligatorios.', 422);

        try {
            ClienteAuth::asegurarTabla();
            $res = ClienteAuth::loginCliente($email, $password);
            if (!$res) responder(false, 'Correo o contraseña incorrectos.', 401);

            $this->iniciarSesion();
            session_regenerate_id(true);
            $_SESSION['cliente_id'] = (int) $res['cliente_id'];
            $_SESSION['tienda_user_id'] = (int) $res['usuario_id'];
            unset($_SESSION['user_id']);
            responder(true, ['cliente' => $res['cliente']], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudo iniciar sesión: ' . $e->getMessage(), 500);
        }
    }

    public function me(): void
    {
        $this->iniciarSesion();
        $id = (int) ($_SESSION['cliente_id'] ?? 0);
        $usuarioId = (int) ($_SESSION['tienda_user_id'] ?? 0);
        if ($id <= 0) responder(false, 'No hay sesión de cliente activa.', 401);

        ClienteAuth::asegurarTabla();
        $cliente = ClienteAuth::validarSesionCliente($id, $usuarioId);
        if (!$cliente) {
            unset($_SESSION['cliente_id'], $_SESSION['tienda_user_id']);
            responder(false, 'Sesión inválida.', 401);
        }
        responder(true, ['cliente' => $cliente], 200);
    }

    public function logout(): void
    {
        $this->iniciarSesion();
        unset($_SESSION['cliente_id'], $_SESSION['tienda_user_id']);
        responder(true, ['mensaje' => 'Sesión cerrada.'], 200);
    }

    public function preguntaSeguridad(): void
    {
        $d = cuerpoJson();
        $email = ClienteAuth::normalizarEmail((string) ($d['email'] ?? ($d['correo'] ?? '')));
        if ($email === '' || !$this->emailValido($email)) responder(false, 'Ingresa un correo válido.', 422);

        try {
            ClienteAuth::asegurarTabla();
            $pregunta = ClienteAuth::obtenerPregunta($email);
            if (!$pregunta) responder(false, 'No se encontró una cuenta con pregunta de seguridad para este correo.', 404);
            responder(true, ['email' => $email, 'pregunta_seguridad' => $pregunta], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudo consultar la pregunta: ' . $e->getMessage(), 500);
        }
    }

    public function recuperarClave(): void
    {
        $d = cuerpoJson();
        $email = ClienteAuth::normalizarEmail((string) ($d['email'] ?? ''));
        $respuesta = trim((string) ($d['respuesta_seguridad'] ?? ''));
        $nueva = (string) ($d['password'] ?? ($d['nueva_clave'] ?? ''));
        $nuevoTelefono = trim((string) ($d['nuevo_telefono'] ?? ($d['telefono'] ?? '')));

        if ($email === '' || !$this->emailValido($email)) responder(false, 'Correo inválido.', 422);
        if ($respuesta === '') responder(false, 'Debes responder la pregunta de seguridad.', 422);
        if (strlen($nueva) < 6) responder(false, 'La nueva contraseña debe tener al menos 6 caracteres.', 422);

        try {
            ClienteAuth::asegurarTabla();
            $res = ClienteAuth::recuperarClave($email, $respuesta, $nueva, $nuevoTelefono !== '' ? $nuevoTelefono : null);
            if (empty($res['ok'])) responder(false, $res['error'] ?? 'No se pudo recuperar la clave.', 422);
            responder(true, ['mensaje' => 'Contraseña actualizada. Ya puedes iniciar sesión.'], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudo recuperar la clave: ' . $e->getMessage(), 500);
        }
    }

    private function notificarNuevoCliente(array $cliente): void
    {
        $nombre = trim((string) ($cliente['nombre'] ?? 'Cliente'));
        $email = trim((string) ($cliente['email'] ?? ''));
        $telefono = trim((string) ($cliente['telefono'] ?? ''));
        $clienteId = (int) ($cliente['cliente_id'] ?? 0);

        // 1) Notificación en panel (dashboard/vendedores)
        try {
            $partes = ["Nombre: {$nombre}"];
            if ($email !== '') $partes[] = "Correo: {$email}";
            if ($telefono !== '') $partes[] = "Teléfono: {$telefono}";
            $partes[] = 'Acceso a crédito: pendiente (solo contado).';
            NotificacionPanel::crear(
                'cliente_nuevo',
                'Nuevo cliente registrado',
                implode(' | ', $partes),
                [
                    'cliente_id' => $clienteId,
                    'nombre' => $nombre,
                    'email' => $email,
                    'telefono' => $telefono,
                    'origen' => 'web',
                    'credito_aprobado' => 0,
                ]
            );
        } catch (Throwable $e) {
            error_log('[ClienteAuth][notif_panel] ' . $e->getMessage());
        }

        // 2) WhatsApp a administradores/vendedores (best-effort)
        try {
            $destinos = NotificacionPanel::telefonosDestinatariosStaff();
            if (!$destinos) return;

            $lineas = [
                "*Mia's Store*",
                '',
                'Nuevo cliente registrado en la web:',
                "- Nombre: {$nombre}",
            ];
            if ($email !== '') $lineas[] = "- Correo: {$email}";
            if ($telefono !== '') $lineas[] = "- Teléfono: {$telefono}";
            $lineas[] = '- Estado: Nuevo (solo contado hasta aprobar crédito)';
            $lineas[] = '';
            $lineas[] = 'Ingresa al panel de Clientes para revisar y aprobar crédito si corresponde.';
            $mensaje = implode("\n", $lineas);

            foreach ($destinos as $tel) {
                $r = $this->enviarWhatsApp($tel, $mensaje);
                if (empty($r['ok'])) {
                    error_log('[ClienteAuth][whatsapp] No se pudo notificar a ' . $tel . ': ' . ($r['error'] ?? 'error'));
                }
            }
        } catch (Throwable $e) {
            error_log('[ClienteAuth][whatsapp] ' . $e->getMessage());
        }
    }

    private function enviarWhatsApp(string $telefono, string $mensaje): array
    {
        $base = getenv('WHATSAPP_WS_URL') ?: 'http://127.0.0.1:3001';
        $url = rtrim($base, '/') . '/api/whatsapp/send';
        $payload = json_encode(['to' => $telefono, 'message' => $mensaje], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $payload,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Accept: application/json'],
            CURLOPT_TIMEOUT => 20,
            CURLOPT_CONNECTTIMEOUT => 5,
        ]);
        $body = curl_exec($ch);
        $errno = curl_errno($ch);
        $error = curl_error($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        if ($errno !== 0 || $body === false) {
            return ['ok' => false, 'error' => 'No se pudo conectar con WhatsApp. Verifica que el servicio ws esté activo. ' . $error];
        }
        $data = json_decode((string) $body, true);
        $ok = $status >= 200 && $status < 300 && (!isset($data['success']) || $data['success'] === true);
        return ['ok' => $ok, 'error' => $ok ? '' : ($data['error'] ?? 'No se pudo enviar por WhatsApp.'), 'data' => $data];
    }

    public function solicitarCodigoTelefono(): void
    {
        $d = cuerpoJson();
        $telefono = trim((string) ($d['telefono'] ?? ''));
        $telNorm = ClienteAuth::normalizarTelefono($telefono);
        if ($telNorm === '' || strlen($telNorm) < 8) responder(false, 'Ingresa un número de teléfono válido.', 422);

        try {
            ClienteAuth::asegurarTabla();
            $usuario = ClienteAuth::buscarUsuarioPorTelefono($telefono);
            if (!$usuario) responder(false, 'No se encontró una cuenta con ese número de teléfono.', 404);

            $codigo = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
            $destino = 'tel:' . $telNorm;
            ClienteAuth::guardarCodigoRecuperacion($destino, (string) ($usuario['full_name'] ?? ''), $codigo);

            $mensaje = "Mia's Store: tu código de recuperación es {$codigo}. Vence en 15 minutos. Si no lo solicitaste, ignora este mensaje.";
            $envio = $this->enviarWhatsApp($telefono, $mensaje);

            // Log respaldo
            try {
                $dir = dirname(__DIR__) . '/logs';
                if (!is_dir($dir)) @mkdir($dir, 0777, true);
                $linea = date('c') . "\t" . $telefono . "\t" . (!empty($envio['ok']) ? 'WA_OK' : 'WA_FAIL') . "\t" . $codigo . (!empty($envio['error']) ? "\t" . str_replace(["\r","\n","\t"], ' ', $envio['error']) : '') . PHP_EOL;
                @file_put_contents($dir . '/codigos_verificacion.log', $linea, FILE_APPEND);
            } catch (Throwable $e) {}

            if (empty($envio['ok'])) {
                responder(false, 'No se pudo enviar el código por WhatsApp. ' . ($envio['error'] ?? ''), 503);
            }

            responder(true, ['mensaje' => 'Código enviado por WhatsApp al número registrado.', 'telefono' => $telefono], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudo enviar el código: ' . $e->getMessage(), 500);
        }
    }

    public function confirmarRecuperacionTelefono(): void
    {
        $d = cuerpoJson();
        $telefono = trim((string) ($d['telefono'] ?? ''));
        $codigo = trim((string) ($d['codigo'] ?? ''));
        $nueva = (string) ($d['password'] ?? ($d['nueva_clave'] ?? ''));
        $telNorm = ClienteAuth::normalizarTelefono($telefono);

        if ($telNorm === '' || strlen($telNorm) < 8) responder(false, 'Teléfono inválido.', 422);
        if (!preg_match('/^\d{6}$/', $codigo)) responder(false, 'El código debe tener 6 dígitos.', 422);
        if (strlen($nueva) < 6) responder(false, 'La nueva contraseña debe tener al menos 6 caracteres.', 422);

        try {
            ClienteAuth::asegurarTabla();
            $usuario = ClienteAuth::buscarUsuarioPorTelefono($telefono);
            if (!$usuario) responder(false, 'No se encontró una cuenta con ese número de teléfono.', 404);

            $destino = 'tel:' . $telNorm;
            $val = ClienteAuth::validarCodigoRecuperacion($destino, $codigo);
            if (empty($val['ok'])) responder(false, $val['error'] ?? 'Código inválido.', 422);

            $nuevoTelefono = trim((string) ($d['nuevo_telefono'] ?? ''));
            ClienteAuth::cambiarClaveUsuario((int) $usuario['id'], $nueva, $nuevoTelefono !== '' ? $nuevoTelefono : null);
            responder(true, ['mensaje' => 'Contraseña actualizada. Ya puedes iniciar sesión.'], 200);
        } catch (Throwable $e) {
            responder(false, 'No se pudo recuperar la clave: ' . $e->getMessage(), 500);
        }
    }
}
