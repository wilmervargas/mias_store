<?php
declare(strict_types=1);

class Mailer
{
    public static function enviar(string $para, string $asunto, string $html, ?string $textoPlano = null): array
    {
        $cfg = self::config();
        if (empty($cfg['enabled'])) return ['ok' => false, 'error' => 'Correo deshabilitado en configuración.'];
        if (empty($cfg['password'])) return ['ok' => false, 'error' => 'Falta la contraseña SMTP en backend/config/mail.php.'];

        $host = (string) ($cfg['host'] ?? '');
        $port = (int) ($cfg['port'] ?? 587);
        $secure = strtolower((string) ($cfg['secure'] ?? 'tls'));
        $user = (string) ($cfg['username'] ?? '');
        $pass = (string) ($cfg['password'] ?? '');
        $fromEmail = (string) ($cfg['from_email'] ?? $user);
        $fromName = (string) ($cfg['from_name'] ?? "Mia's Store");
        $timeout = (int) ($cfg['timeout'] ?? 20);

        $socketHost = ($secure === 'ssl') ? "ssl://{$host}" : $host;
        $fp = @stream_socket_client($socketHost . ':' . $port, $errno, $errstr, $timeout, STREAM_CLIENT_CONNECT);
        if (!$fp) return ['ok' => false, 'error' => "No se pudo conectar SMTP: {$errstr} ({$errno})"];
        stream_set_timeout($fp, $timeout);

        $leer = function () use ($fp): string {
            $data = '';
            while (!feof($fp)) {
                $line = fgets($fp, 515);
                if ($line === false) break;
                $data .= $line;
                // línea final SMTP: "250 " (espacio) o similar
                if (preg_match('/^\d{3} /', $line)) break;
            }
            return $data;
        };
        $cmd = function (string $command, $esperado = [250]) use ($fp, $leer): array {
            fwrite($fp, $command . "\r\n");
            $resp = $leer();
            $code = (int) substr($resp, 0, 3);
            $ok = is_array($esperado) ? in_array($code, $esperado, true) : $code === (int) $esperado;
            return ['ok' => $ok, 'code' => $code, 'resp' => $resp];
        };
        $expect = function (array $r, string $paso) {
            if (!$r['ok']) throw new RuntimeException($paso . ' falló: ' . trim($r['resp']));
        };

        try {
            $resp = $leer(); // banner
            if ((int) substr($resp, 0, 3) !== 220) throw new RuntimeException('Banner SMTP inválido: ' . trim($resp));

            $expect($cmd('EHLO localhost', [250]), 'EHLO');

            if ($secure === 'tls') {
                $expect($cmd('STARTTLS', [220]), 'STARTTLS');
                $crypto = @stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
                if ($crypto !== true) throw new RuntimeException('No se pudo iniciar TLS.');
                $expect($cmd('EHLO localhost', [250]), 'EHLO TLS');
            }

            $expect($cmd('AUTH LOGIN', [334]), 'AUTH LOGIN');
            $expect($cmd(base64_encode($user), [334]), 'AUTH USER');
            $expect($cmd(base64_encode($pass), [235]), 'AUTH PASS');

            $expect($cmd('MAIL FROM: <' . $fromEmail . '>', [250]), 'MAIL FROM');
            $expect($cmd('RCPT TO: <' . $para . '>', [250, 251]), 'RCPT TO');
            $expect($cmd('DATA', [354]), 'DATA');

            $limite = 'b_' . bin2hex(random_bytes(8));
            $textoPlano = $textoPlano ?: trim(strip_tags(str_replace(['<br>', '<br/>', '<br />', '</p>'], "\n", $html)));
            $headers = [];
            $headers[] = 'Date: ' . date('r');
            $headers[] = 'From: ' . self::nombreEmail($fromName, $fromEmail);
            $headers[] = 'To: <' . $para . '>';
            $headers[] = 'Subject: =?UTF-8?B?' . base64_encode($asunto) . '?=';
            $headers[] = 'MIME-Version: 1.0';
            $headers[] = 'Content-Type: multipart/alternative; boundary="' . $limite . '"';
            $headers[] = 'X-Mailer: MiasStore';

            $cuerpo = '--' . $limite . "\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n" . $textoPlano . "\r\n";
            $cuerpo .= '--' . $limite . "\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n" . $html . "\r\n";
            $cuerpo .= '--' . $limite . "--\r\n";

            $mensaje = implode("\r\n", $headers) . "\r\n\r\n" . $cuerpo;
            // dot-stuffing
            $mensaje = str_replace("\n.", "\n..", str_replace("\r\n", "\n", $mensaje));
            $mensaje = str_replace("\n", "\r\n", $mensaje);

            fwrite($fp, $mensaje . "\r\n.\r\n");
            $respData = $leer();
            if ((int) substr($respData, 0, 3) !== 250) throw new RuntimeException('DATA fin falló: ' . trim($respData));

            $cmd('QUIT', [221]);
            fclose($fp);
            return ['ok' => true];
        } catch (Throwable $e) {
            @fclose($fp);
            return ['ok' => false, 'error' => $e->getMessage()];
        }
    }

    private static function config(): array
    {
        $local = __DIR__ . '/../config/mail.local.php';
        $base = __DIR__ . '/../config/mail.php';
        $cfg = is_file($base) ? (require $base) : [];
        if (is_file($local)) {
            $localCfg = require $local;
            if (is_array($localCfg)) $cfg = array_merge(is_array($cfg) ? $cfg : [], $localCfg);
        }
        return is_array($cfg) ? $cfg : [];
    }

    private static function nombreEmail(string $nombre, string $email): string
    {
        $nombre = trim(str_replace(["\r", "\n", '"'], '', $nombre));
        return '=?UTF-8?B?' . base64_encode($nombre) . '?= <' . $email . '>';
    }
}
