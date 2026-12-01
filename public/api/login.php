<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth.php';
try {
    requireMethod('POST');
    $data = requestData();
    $correo = is_string($data['correo'] ?? null) ? trim($data['correo']) : '';
    $password = is_string($data['password'] ?? null) ? $data['password'] : '';
    if (!filter_var($correo, FILTER_VALIDATE_EMAIL) || strlen($correo) > 160 || $password === '' || strlen($password) > 4096) {
        jsonResponse(401, ['ok' => false, 'message' => 'Correo o contraseña incorrectos.']);
    }
    iniciarSesionSegura();
    $query = getDB()->prepare("SELECT id, nombre, correo, rol, password_hash FROM usuarios WHERE correo = ? AND estado = 'activo' LIMIT 1");
    $query->execute([$correo]);
    $user = $query->fetch();
    $hash = $user['password_hash'] ?? '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.';
    $verified = password_verify($password, $hash);
    if (!$user || !$verified || !in_array($user['rol'], ['ti_editor', 'admin'], true)) {
        jsonResponse(401, ['ok' => false, 'message' => 'Correo o contraseña incorrectos.']);
    }
    getDB()->prepare('UPDATE usuarios SET ultimo_acceso = NOW() WHERE id = ?')->execute([$user['id']]);
    if (!session_regenerate_id(true)) throw new RuntimeException('No se pudo renovar la sesión.');
    $_SESSION = ['user_id' => (int) $user['id'], 'nombre' => $user['nombre'], 'correo' => $user['correo'], 'rol' => $user['rol'], 'expires_at' => time() + 86400];
    jsonResponse(200, ['ok' => true, 'usuario' => usuarioPublico($user)]);
} catch (Throwable $error) { authError($error); }
