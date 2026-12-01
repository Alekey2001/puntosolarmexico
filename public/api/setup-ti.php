<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth.php';
try {
    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    if (!in_array($method, ['GET', 'POST'], true)) {
        header('Allow: GET, POST');
        jsonResponse(405, ['ok' => false, 'message' => 'Método no permitido.']);
    }
    $db = getDB();
    if ((int) $db->query('SELECT COUNT(*) FROM usuarios')->fetchColumn() > 0) jsonResponse(403, ['ok' => false, 'message' => 'La configuración inicial ya está cerrada.']);
    if ($method === 'POST') {
        requireMethod('POST');
        $data = requestData();
        if (!is_string($data['setup_key'] ?? null) || !hash_equals(DB_PASS, $data['setup_key'])) jsonResponse(403, ['ok' => false, 'message' => 'Clave de configuración inválida.']);
        $nombre = is_string($data['nombre'] ?? null) ? trim($data['nombre']) : '';
        $correo = is_string($data['correo'] ?? null) ? trim($data['correo']) : '';
        $password = is_string($data['password'] ?? null) ? $data['password'] : '';
        if ($nombre === '' || preg_match('//u', $nombre) !== 1 || preg_match_all('/./us', $nombre) > 120 || !filter_var($correo, FILTER_VALIDATE_EMAIL) || strlen($correo) > 160 || strlen($password) < 12 || strlen($password) > 72) {
            jsonResponse(422, ['ok' => false, 'message' => 'Revisa los datos; la contraseña debe tener entre 12 y 72 bytes.']);
        }
        $lockName = 'puntosolar-setup-' . substr(hash('sha256', DB_NAME), 0, 32);
        $lock = $db->prepare('SELECT GET_LOCK(?, 10)');
        $lock->execute([$lockName]);
        if ((int) $lock->fetchColumn() !== 1) throw new RuntimeException('Configuración ocupada.');
        $created = false;
        try {
            if ((int) $db->query('SELECT COUNT(*) FROM usuarios')->fetchColumn() === 0) {
                $query = $db->prepare("INSERT INTO usuarios (nombre, correo, password_hash, rol, estado) VALUES (?, ?, ?, 'ti_editor', 'activo')");
                $query->execute([$nombre, $correo, password_hash($password, PASSWORD_DEFAULT)]);
                $created = true;
            }
        } finally {
            $db->prepare('SELECT RELEASE_LOCK(?)')->execute([$lockName]);
        }
        jsonResponse($created ? 201 : 403, ['ok' => $created, 'message' => $created ? 'Usuario TI creado. Ya puedes iniciar sesión en /crm.' : 'La configuración inicial ya está cerrada.']);
    }
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');
    header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
} catch (Throwable $e) {
    error_log('Punto Solar: fallo de configuración inicial (' . get_class($e) . ').');
    jsonResponse(500, [
        'ok' => false,
        'message' => 'No se pudo completar la solicitud. Intenta nuevamente más tarde.',
        // Diagnóstico temporal de configuración y conexión PDO.
        'error' => $e->getMessage(),
    ]);
}
?>
<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Alta inicial · Punto Solar México</title><style>body{font-family:Roboto,sans-serif;background:#f8fafc;color:#172d5b;margin:0;padding:24px}main{max-width:440px;margin:40px auto;padding:28px;background:#fff;border-radius:16px}label{display:block;margin:18px 0}input{display:block;box-sizing:border-box;width:100%;padding:12px;border:1px solid #172d5b;border-radius:8px;font:inherit}button{background:#f48020;color:#172d5b;padding:14px;border:0;border-radius:8px;font:inherit;font-weight:bold;width:100%}a{color:#4a8b2c}</style></head><body><main><h1>Crear primer usuario TI</h1><form method="post" autocomplete="off"><label>Nombre<input name="nombre" required maxlength="120" autocomplete="name"></label><label>Correo<input name="correo" type="email" required maxlength="160" autocomplete="username"></label><label>Contraseña<input name="password" type="password" required minlength="12" maxlength="72" autocomplete="new-password"></label><label>Clave de configuración<input name="setup_key" type="password" required autocomplete="off"></label><button>Crear usuario TI</button></form><p><a href="/crm">Volver al Login</a></p></main></body></html>
