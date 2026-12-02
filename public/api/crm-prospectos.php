<?php
declare(strict_types=1);
require_once __DIR__ . '/_crm.php';
try {
    $method = crmMethod(['GET', 'POST', 'PATCH']);
    $user = requireAuth(); $db = getDB();
    if ($method === 'GET') {
        if (isset($_GET['id'])) {
            $id = crmId($_GET['id']);
            $query = $db->prepare('SELECT * FROM prospectos WHERE id = ?'); $query->execute([$id]); $prospect = $query->fetch();
            if (!$prospect) crmFail('El prospecto no existe.', 404);
            $query = $db->prepare('SELECT a.*, u.nombre AS usuario_nombre FROM crm_actividad a LEFT JOIN usuarios u ON u.id = a.usuario_id WHERE a.prospecto_id = ? ORDER BY a.creado_en DESC, a.id DESC');
            $query->execute([$id]);
            jsonResponse(200, ['ok' => true, 'prospecto' => $prospect, 'actividad' => $query->fetchAll()]);
        }
        [$where, $params] = crmFilters($_GET); [$page, $limit, $offset] = crmPage($_GET);
        $query = $db->prepare('SELECT COUNT(*) FROM prospectos p WHERE ' . $where); $query->execute($params); $total = (int) $query->fetchColumn();
        $query = $db->prepare("SELECT p.* FROM prospectos p WHERE $where ORDER BY p.creado_en DESC, p.id DESC LIMIT $limit OFFSET $offset"); $query->execute($params);
        jsonResponse(200, ['ok' => true, 'prospectos' => $query->fetchAll(), 'total' => $total, 'pagina' => $page, 'por_pagina' => $limit]);
    }
    $data = requestData();
    if ($method === 'POST') jsonResponse(201, ['ok' => true, 'prospecto' => crmCreateProspect($db, $data, $user['id'], 'crm_manual')]);
    $id = crmId($data['id'] ?? null);
    $stage = array_key_exists('etapa', $data) ? crmEnum($data, 'etapa', CRM_ETAPAS) : null;
    $reason = $stage === 'descartado' ? crmText($data, 'motivo_descarte', 500, true) : '';
    $note = crmText($data, 'nota', 4000);
    if ($stage === null && $note === '') crmFail('Indica una etapa o una nota para guardar.');
    crmTransaction($db, function () use ($db, $id, $user, $stage, $reason, $note) {
        $query = $db->prepare('SELECT etapa, motivo_descarte FROM prospectos WHERE id = ? FOR UPDATE'); $query->execute([$id]); $previous = $query->fetch();
        if (!$previous) crmFail('El prospecto no existe.', 404);
        if ($stage !== null && ($stage !== $previous['etapa'] || $reason !== ($previous['motivo_descarte'] ?? ''))) {
            $db->prepare('UPDATE prospectos SET etapa = ?, motivo_descarte = ?, actualizado_en = NOW() WHERE id = ?')->execute([$stage, $stage === 'descartado' ? $reason : null, $id]);
            crmActivity($db, $id, $user['id'], 'cambio_etapa', $previous['etapa'] . ' → ' . $stage . ($reason !== '' ? ': ' . $reason : ''));
        }
        if ($note !== '') {
            $db->prepare("UPDATE prospectos SET notas = CONCAT_WS('\n\n', NULLIF(notas, ''), ?), actualizado_en = NOW() WHERE id = ?")->execute([$note, $id]);
            crmActivity($db, $id, $user['id'], 'nota', $note);
        }
    });
    jsonResponse(200, ['ok' => true]);
} catch (Throwable $error) { crmError($error); }
