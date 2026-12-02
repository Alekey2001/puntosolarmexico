<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth.php';

const CRM_ETAPAS = ['nuevo', 'contactado', 'cotizado', 'negociacion', 'ganado', 'descartado'];
const CRM_TIPOS = ['residencial', 'comercial', 'industrial', 'otro'];
const CRM_ESTADOS_COTIZACION = ['borrador', 'enviada', 'aceptada', 'rechazada', 'vencida'];

class CrmException extends RuntimeException {}
function crmFail(string $message, int $status = 422): void { throw new CrmException($message, $status); }
function crmError(Throwable $error): void
{
    if ($error instanceof CrmException) jsonResponse($error->getCode(), ['ok' => false, 'message' => $error->getMessage()]);
    authError($error);
}
function crmMethod(array $allowed): string
{
    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    if (!in_array($method, $allowed, true)) {
        header('Allow: ' . implode(', ', $allowed));
        crmFail('Método no permitido.', 405);
    }
    requireMethod($method);
    if ($method === 'PATCH' && !str_contains(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) crmFail('Envía los cambios en formato JSON.', 415);
    return $method;
}
function crmText(array $data, string $key, int $max, bool $required = false): string
{
    $value = $data[$key] ?? '';
    if (!is_string($value)) crmFail('Campo inválido: ' . $key . '.');
    $value = trim($value);
    if (($required && $value === '') || preg_match('//u', $value) !== 1 || preg_match('/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/', $value)
        || preg_match_all('/./us', $value) > $max) crmFail('Revisa el campo ' . $key . '.');
    return $value;
}
function crmEnum(array $data, string $key, array $values, string $default = ''): string
{
    $value = $data[$key] ?? $default;
    if (!is_string($value) || !in_array($value, $values, true)) crmFail('Selecciona un valor válido para ' . $key . '.');
    return $value;
}
function crmId($value): int
{
    if ((!is_string($value) && !is_int($value)) || !preg_match('/^[1-9][0-9]*$/D', (string) $value) || (float) $value > PHP_INT_MAX) crmFail('Identificador inválido.');
    return (int) $value;
}
function crmNumber(array $data, string $key, float $max, bool $required = false, bool $integer = false): ?string
{
    $value = $data[$key] ?? null;
    if (($value === null || $value === '') && !$required) return null;
    if ((!is_string($value) && !is_int($value) && !is_float($value)) || !preg_match($integer ? '/^[0-9]+$/D' : '/^[0-9]+(?:\.[0-9]{1,2})?$/D', (string) $value)
        || (float) $value > $max || ($required && (float) $value <= 0)) crmFail('Revisa el valor de ' . $key . '.');
    return (string) $value;
}
function crmProspectData(array $data): array
{
    $correo = crmText($data, 'correo', 160, true);
    if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) crmFail('Ingresa un correo válido.');
    $telefono = crmText($data, 'telefono', 25);
    if ($telefono !== '' && (!preg_match('/^[+0-9(). -]+$/D', $telefono) || strlen(preg_replace('/\D/', '', $telefono)) < 10 || strlen(preg_replace('/\D/', '', $telefono)) > 15)) crmFail('Ingresa un teléfono de entre 10 y 15 dígitos.');
    return [
        'nombre' => crmText($data, 'nombre', 150, true), 'empresa' => crmText($data, 'empresa', 150),
        'correo' => $correo, 'telefono' => $telefono, 'tipo_proyecto' => crmEnum($data, 'tipo_proyecto', CRM_TIPOS, 'otro'),
        'ciudad_estado' => crmText($data, 'ciudad_estado', 120), 'consumo_kwh' => crmNumber($data, 'consumo_kwh', 99999999.99),
        'recibo_cfe_mxn' => crmNumber($data, 'recibo_cfe_mxn', 99999999.99), 'notas' => crmText($data, 'notas', 4000),
    ];
}
function crmActivity(PDO $db, int $prospecto, ?int $usuario, string $tipo, string $descripcion): void
{
    $db->prepare('INSERT INTO crm_actividad (prospecto_id, usuario_id, tipo, descripcion, creado_en) VALUES (?, ?, ?, ?, NOW())')->execute([$prospecto, $usuario, $tipo, $descripcion]);
}
function crmTransaction(PDO $db, callable $operation)
{
    $db->beginTransaction();
    try { $result = $operation(); $db->commit(); return $result; }
    catch (Throwable $error) { if ($db->inTransaction()) $db->rollBack(); throw $error; }
}
// Serializa la asignación de folios entre peticiones sin agregar tablas ni columnas.
function crmWithFolio(PDO $db, string $table, callable $operation)
{
    if (!in_array($table, ['prospectos', 'cotizaciones'], true)) throw new LogicException('Tabla no admitida.');
    $lock = 'psm:' . substr(hash('sha256', DB_NAME . ':' . $table), 0, 40);
    $query = $db->prepare('SELECT GET_LOCK(?, 10)'); $query->execute([$lock]);
    if ((int) $query->fetchColumn() !== 1) crmFail('El CRM está ocupado. Intenta nuevamente.', 503);
    try {
        return crmTransaction($db, function () use ($db, $table, $operation) {
            $year = $db->query('SELECT YEAR(NOW())')->fetchColumn();
            $prefix = ($table === 'prospectos' ? 'PSM-' : 'COT-') . $year . '-';
            $query = $db->prepare("SELECT COALESCE(MAX(CAST(SUBSTRING_INDEX(folio, '-', -1) AS UNSIGNED)), 0) FROM $table WHERE folio LIKE ?");
            $query->execute([$prefix . '%']);
            $folio = $prefix . str_pad((string) ((int) $query->fetchColumn() + 1), 4, '0', STR_PAD_LEFT);
            return $operation($folio);
        });
    } finally { $db->prepare('SELECT RELEASE_LOCK(?)')->execute([$lock]); }
}
function crmCreateProspect(PDO $db, array $data, ?int $user, string $origin): array
{
    $fields = crmProspectData($data);
    return crmWithFolio($db, 'prospectos', function ($folio) use ($db, $fields, $user, $origin) {
        $db->prepare("INSERT INTO prospectos (folio, nombre, empresa, correo, telefono, tipo_proyecto, ciudad_estado, consumo_kwh, recibo_cfe_mxn, origen, etapa, notas, asignado_a, creado_en, actualizado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'nuevo', ?, ?, NOW(), NOW())")
            ->execute([$folio, $fields['nombre'], $fields['empresa'], $fields['correo'], $fields['telefono'], $fields['tipo_proyecto'], $fields['ciudad_estado'], $fields['consumo_kwh'], $fields['recibo_cfe_mxn'], $origin, $fields['notas'], $user]);
        $id = (int) $db->lastInsertId();
        crmActivity($db, $id, $user, $user === null ? 'entrada_web' : 'nota', 'Alta de prospecto desde ' . $origin . '.');
        if ($fields['notas'] !== '') crmActivity($db, $id, $user, 'nota', $fields['notas']);
        return ['id' => $id, 'folio' => $folio];
    });
}
function crmFilters(array $input): array
{
    $conditions = ['1 = 1']; $params = [];
    $period = crmEnum($input, 'periodo', ['all', 'today', 'week', 'month'], 'all');
    $dates = ['today' => 'CURDATE()', 'week' => 'DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY)', 'month' => 'DATE_SUB(CURDATE(), INTERVAL 29 DAY)'];
    if ($period !== 'all') $conditions[] = 'p.creado_en >= ' . $dates[$period] . ' AND p.creado_en <= NOW()';
    foreach (['etapa' => CRM_ETAPAS, 'tipo_proyecto' => CRM_TIPOS] as $key => $values) {
        if (isset($input[$key]) && $input[$key] !== '' && $input[$key] !== 'all') { $conditions[] = 'p.' . $key . ' = ?'; $params[] = crmEnum($input, $key, $values); }
    }
    $search = crmText($input, 'q', 150);
    if ($search !== '') {
        $conditions[] = "CONCAT_WS(' ', p.folio, p.nombre, p.empresa, p.correo, p.telefono) LIKE ? ESCAPE '!'";
        $params[] = '%' . strtr($search, ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
    }
    return [implode(' AND ', $conditions), $params];
}
function crmPage(array $input): array
{
    $page = isset($input['pagina']) ? crmId($input['pagina']) : 1;
    if ($page > 1000000) crmFail('Página inválida.');
    return [$page, 25, ($page - 1) * 25];
}
