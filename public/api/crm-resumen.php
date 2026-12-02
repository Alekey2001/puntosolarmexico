<?php
declare(strict_types=1);
require_once __DIR__ . '/_crm.php';
try {
    crmMethod(['GET']); requireAuth(); $db = getDB();
    [$where, $params] = crmFilters($_GET);
    $result = crmTransaction($db, function () use ($db, $where, $params) {
        $query = $db->prepare("SELECT COUNT(*) AS total, COALESCE(SUM(etapa = 'nuevo'),0) AS nuevas, COALESCE(SUM(etapa IN ('contactado','cotizado','negociacion')),0) AS seguimiento, COALESCE(SUM(etapa = 'cotizado'),0) AS cotizadas, COALESCE(SUM(etapa = 'ganado'),0) AS ganadas, COALESCE(SUM(etapa = 'descartado'),0) AS descartadas FROM prospectos p WHERE $where");
        $query->execute($params); $counts = array_map('intval', $query->fetch());
        $query = $db->prepare("SELECT COUNT(*) AS total_cotizaciones, COALESCE(SUM(c.monto_total_mxn),0) AS total_cotizado FROM cotizaciones c INNER JOIN prospectos p ON p.id = c.prospecto_id WHERE $where");
        $query->execute($params); $quotes = $query->fetch();
        $query = $db->prepare("SELECT tipo_proyecto, COUNT(*) AS total, SUM(etapa IN ('contactado','cotizado','negociacion','ganado')) AS contactados FROM prospectos p WHERE $where GROUP BY tipo_proyecto");
        $query->execute($params); $segments = $query->fetchAll();
        $query = $db->prepare("SELECT COALESCE(NULLIF(motivo_descarte,''),'Sin motivo registrado') AS motivo, COUNT(*) AS total FROM prospectos p WHERE $where AND etapa = 'descartado' GROUP BY motivo ORDER BY total DESC");
        $query->execute($params); $reasons = $query->fetchAll();
        $query = $db->prepare("SELECT a.*, p.nombre AS prospecto_nombre, p.folio AS prospecto_folio, u.nombre AS usuario_nombre FROM crm_actividad a INNER JOIN prospectos p ON p.id = a.prospecto_id LEFT JOIN usuarios u ON u.id = a.usuario_id WHERE $where ORDER BY a.creado_en DESC, a.id DESC LIMIT 20");
        $query->execute($params);
        return ['contadores' => $counts + ['total_cotizaciones' => (int) $quotes['total_cotizaciones'], 'total_cotizado' => $quotes['total_cotizado']], 'segmentos' => $segments, 'motivos_descarte' => $reasons, 'actividad' => $query->fetchAll()];
    });
    jsonResponse(200, ['ok' => true] + $result);
} catch (Throwable $error) { crmError($error); }
