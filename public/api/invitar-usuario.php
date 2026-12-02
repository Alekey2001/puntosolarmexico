<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth.php';
try {
    requireMethod('POST');
    requireAuth('ti_editor');
    $data = requestData();
    $nombre = is_string($data['nombre'] ?? null) ? trim($data['nombre']) : '';
    $correo = is_string($data['correo'] ?? null) ? trim($data['correo']) : '';
    $rol = $data['rol'] ?? null;
    if ($nombre === '' || strlen($nombre) > 150 || preg_match('//u', $nombre) !== 1
        || preg_match('/[\x00-\x1f\x7f]/', $nombre) || strlen($correo) > 160
        || !filter_var($correo, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $correo)
        || !in_array($rol, ['admin', 'ti_editor'], true)) {
        jsonResponse(422, ['ok' => false, 'message' => 'Completa un nombre, correo y rol válidos.']);
    }
    $db = getDB();
    $db->beginTransaction();
    $query = $db->prepare('SELECT id, estado FROM usuarios WHERE correo = ? FOR UPDATE');
    $query->execute([$correo]);
    $user = $query->fetch();
    if ($user && $user['estado'] !== 'pendiente') {
        $db->rollBack();
        jsonResponse(409, ['ok' => false, 'message' => 'El correo ya está registrado y no admite una nueva invitación.']);
    }
    $token = bin2hex(random_bytes(32));
    if ($user) {
        $db->prepare("UPDATE usuarios SET nombre = ?, rol = ?, invite_token = ?, invite_expires_at = DATE_ADD(NOW(), INTERVAL 48 HOUR) WHERE id = ? AND estado = 'pendiente'")
            ->execute([$nombre, $rol, $token, $user['id']]);
    } else {
        // Credencial aleatoria inutilizable; solo la activación habilita el acceso.
        $db->prepare("INSERT INTO usuarios (nombre, correo, password_hash, rol, estado, invite_token, invite_expires_at) VALUES (?, ?, ?, ?, 'pendiente', ?, DATE_ADD(NOW(), INTERVAL 48 HOUR))")
            ->execute([$nombre, $correo, password_hash(bin2hex(random_bytes(32)), PASSWORD_DEFAULT), $rol, $token]);
    }
    $safeName = htmlspecialchars($nombre, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $link = 'https://puntosolarmexico.com/crm/activar?token=' . $token;
    $html = '<!doctype html><html lang="es"><head><meta charset="UTF-8"></head><body style="font-family:Roboto,sans-serif;background:#f8fafc;color:#172d5b;padding:24px">'
        . '<main style="max-width:520px;margin:auto;background:white;padding:32px;border-top:5px solid #f48020">'
        . '<img src="https://puntosolarmexico.com/brand/punto-solar-mexico.webp" alt="Punto Solar México" width="80" height="80" style="display:block;width:80px;height:80px;border:0;margin-bottom:20px">'
        . '<h1>Punto Solar México</h1><h2>Activa tu acceso al CRM</h2><p>Hola, ' . $safeName . '.</p>'
        . '<p>Te invitamos a formar parte de nuestro CRM. Crea tu contraseña para activar tu cuenta.</p>'
        . '<p style="margin:32px 0"><a style="background:#f48020;color:#172d5b;padding:14px 20px;border-radius:8px;text-decoration:none;font-weight:bold" href="' . $link . '">Activar mi cuenta</a></p>'
        . '<p>El enlace vence en 48 horas y solo puede utilizarse una vez. Si caduca, solicita otra invitación al área de TI.</p>'
        . '<p>También puedes copiar este enlace en tu navegador:</p><p style="overflow-wrap:anywhere">' . $link . '</p>'
        . '<p style="color:#4a8b2c">Energía que transforma.</p></main></body></html>';
    $headers = implode("\r\n", ['From: Punto Solar Mexico <contacto@puntosolarmexico.com>', 'MIME-Version: 1.0', 'Content-Type: text/html; charset=UTF-8', 'Content-Transfer-Encoding: base64']);
    // Usa el transporte mail() del servidor, igual que enviar-correo.php.
    if (!mail($correo, 'Activa tu acceso - Punto Solar Mexico', chunk_split(base64_encode($html)), $headers)) {
        throw new RuntimeException('El servidor no aceptó el correo.');
    }
    $db->commit();
    jsonResponse(200, ['ok' => true, 'message' => 'Invitación enviada. El enlace es válido durante 48 horas.']);
} catch (Throwable $error) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    if ($error instanceof PDOException && $error->getCode() === '23000') {
        jsonResponse(409, ['ok' => false, 'message' => 'El correo ya está registrado. Actualiza e intenta nuevamente.']);
    }
    authError($error);
}
