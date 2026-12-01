<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth.php';
try {
    requireMethod('POST');
    iniciarSesionSegura();
    $_SESSION = [];
    $params = session_get_cookie_params();
    setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => $params['path'], 'secure' => $params['secure'], 'httponly' => true, 'samesite' => 'Lax']);
    session_destroy();
    jsonResponse(200, ['ok' => true]);
} catch (Throwable $error) { authError($error); }
