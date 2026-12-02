<?php
declare(strict_types=1);
ini_set('display_errors', '0');
require_once __DIR__ . '/_config.php';

function jsonResponse(int $status, array $data): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}

function getDB(): PDO
{
    static $db;
    if ($db instanceof PDO) return $db;
    cargarConfiguracion();
    foreach (['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASS'] as $key) {
        if (!defined($key) || !is_string(constant($key)) || constant($key) === '') {
            throw new RuntimeException('Configuración de base de datos incompleta.');
        }
    }
    if (preg_match('/[;\x00-\x1f]/', DB_HOST . DB_NAME)) throw new RuntimeException('Configuración inválida.');
    $db = new PDO('mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $db;
}

function iniciarSesionSegura(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) return;
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_name('puntosolar_session');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['SERVER_PORT'] ?? '') == 443 || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https', 'httponly' => true, 'samesite' => 'Lax']);
    if (!session_start()) throw new RuntimeException('Sesión no disponible.');
}

function validarOrigenPermitido(): bool
{
    $origin = trim($_SERVER['HTTP_ORIGIN'] ?? '');
    $fromReferer = $origin === '';
    if ($fromReferer) $origin = trim($_SERVER['HTTP_REFERER'] ?? '');
    if ($origin === '') return ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') !== 'cross-site';

    if (preg_match('/[\x00-\x20\x7f\\\\]/', $origin)) return false;
    $parts = parse_url($origin);
    if ($parts === false || empty($parts['scheme']) || empty($parts['host'])
        || isset($parts['user']) || isset($parts['pass'])) return false;
    $scheme = strtolower($parts['scheme']);
    if (!in_array($scheme, ['http', 'https'], true)) return false;
    if (!$fromReferer && (trim($parts['path'] ?? '', '/') !== '' || isset($parts['query']) || isset($parts['fragment']))) return false;
    $host = strtolower($parts['host']);
    $port = $parts['port'] ?? ($scheme === 'https' ? 443 : 80);
    $authority = $host . ($port === ($scheme === 'https' ? 443 : 80) ? '' : ':' . $port);
    if (in_array($scheme . '://' . $authority, ['https://puntosolarmexico.com', 'https://www.puntosolarmexico.com'], true)) return true;

    foreach (['HTTP_X_FORWARDED_HOST', 'HTTP_HOST'] as $key) {
        $requestHost = strtolower(rtrim(trim($_SERVER[$key] ?? ''), '/'));
        if ($requestHost === '') continue;
        if (in_array($requestHost, [$authority, $host . ':' . $port], true)) return true;
        // Permitir ambos nombres de loopback únicamente en un entorno local.
        if ($scheme === 'http' && in_array($host, ['localhost', '127.0.0.1'], true)
            && preg_match('/^(localhost|127\.0\.0\.1)(:\d+)?$/', $requestHost)) return true;
    }
    return false;
}

function requireMethod(string $method): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== $method) {
        header('Allow: ' . $method);
        jsonResponse(405, ['ok' => false, 'message' => 'Método no permitido.']);
    }
    if (in_array($method, ['POST', 'PATCH', 'PUT', 'DELETE'], true) && !validarOrigenPermitido()) {
        jsonResponse(403, ['ok' => false, 'message' => 'Origen no permitido.']);
    }
}

function requestData(): array
{
    if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 16384) jsonResponse(413, ['ok' => false, 'message' => 'Solicitud demasiado grande.']);
    if (str_contains(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) {
        try { $data = json_decode(file_get_contents('php://input'), true, 16, JSON_THROW_ON_ERROR); }
        catch (JsonException $error) { jsonResponse(400, ['ok' => false, 'message' => 'JSON inválido.']); }
        if (!is_array($data)) jsonResponse(400, ['ok' => false, 'message' => 'Solicitud inválida.']);
        return $data;
    }
    return $_POST;
}

function usuarioPublico(array $user): array
{
    return ['id' => (int) $user['id'], 'nombre' => $user['nombre'], 'correo' => $user['correo'], 'rol' => $user['rol']];
}

function requireAuth(?string $rol = null): array
{
    iniciarSesionSegura();
    if (empty($_SESSION['user_id']) || ($_SESSION['expires_at'] ?? 0) <= time()) {
        $_SESSION = [];
        jsonResponse(401, ['ok' => false, 'authenticated' => false]);
    }
    $query = getDB()->prepare("SELECT id, nombre, correo, rol FROM usuarios WHERE id = ? AND estado = 'activo'");
    $query->execute([$_SESSION['user_id']]);
    $user = $query->fetch();
    if (!$user || !in_array($user['rol'], ['ti_editor', 'admin'], true)) {
        $_SESSION = [];
        jsonResponse(401, ['ok' => false, 'authenticated' => false]);
    }
    if ($rol !== null && $user['rol'] !== $rol) jsonResponse(403, ['ok' => false, 'message' => 'No tienes permisos para esta operación.']);
    return usuarioPublico($user);
}

function authError(Throwable $error): void
{
    error_log('Punto Solar: fallo de autenticación (' . get_class($error) . ').');
    jsonResponse(500, ['ok' => false, 'message' => 'No se pudo completar la solicitud. Intenta nuevamente más tarde.']);
}
