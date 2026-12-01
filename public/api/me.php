<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth.php';
try {
    requireMethod('GET');
    jsonResponse(200, ['ok' => true, 'authenticated' => true, 'usuario' => requireAuth()]);
} catch (Throwable $error) { authError($error); }
