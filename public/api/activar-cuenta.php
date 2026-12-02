<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth.php';
try {
    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    if (!in_array($method, ['GET', 'POST'], true)) {
        header('Allow: GET, POST');
        jsonResponse(405, ['ok' => false, 'message' => 'Método no permitido.']);
    }
    requireMethod($method);
    $data = $method === 'GET' ? $_GET : requestData();
    $token = $data['token'] ?? null;
    $invalid = ['ok' => false, 'message' => 'El enlace caducó, no es válido o ya fue utilizado. Solicita una nueva invitación al área de TI.'];
    if (!is_string($token) || !preg_match('/^[a-f0-9]{64}$/D', $token)) jsonResponse(400, $invalid);
    $db = getDB();
    if ($method === 'GET') {
        $query = $db->prepare("SELECT nombre, correo, rol FROM usuarios WHERE invite_token = ? AND estado = 'pendiente' AND invite_expires_at > NOW() LIMIT 1");
        $query->execute([$token]);
        $user = $query->fetch();
        if (!$user) jsonResponse(400, $invalid);
        jsonResponse(200, ['ok' => true] + $user);
    }
    $password = $data['password'] ?? null;
    if (!is_string($password) || preg_match('//u', $password) !== 1 || str_contains($password, "\0")
        || preg_match_all('/./us', $password) < 8 || strlen($password) > 72) {
        jsonResponse(422, ['ok' => false, 'message' => 'Usa al menos 8 caracteres y un máximo de 72 bytes en la contraseña.']);
    }
    // Actualización condicional atómica: un enlace no puede activarse dos veces.
    $query = $db->prepare("UPDATE usuarios SET password_hash = ?, estado = 'activo', invite_token = NULL, invite_expires_at = NULL WHERE invite_token = ? AND estado = 'pendiente' AND invite_expires_at > NOW()");
    $query->execute([password_hash($password, PASSWORD_DEFAULT), $token]);
    if ($query->rowCount() !== 1) jsonResponse(400, $invalid);
    jsonResponse(200, ['ok' => true]);
} catch (Throwable $error) { authError($error); }
