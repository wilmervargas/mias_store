<?php
declare(strict_types=1);

// Configuración SMTP para envío de correos.
// IMPORTANTE: coloca aquí tu contraseña de aplicación de Gmail.
return [
    'enabled' => true,
    'host' => 'smtp.gmail.com',
    'port' => 587,
    'secure' => 'tls', // tls (587) o ssl (465)
    'username' => 'wilmere.vargas@gmail.com',
    'password' => '', // PON AQUÍ la contraseña de aplicación de 16 caracteres (NO tu clave normal)
    'from_email' => 'wilmere.vargas@gmail.com',
    'from_name' => "Mia's Store",
    'timeout' => 20,
];
