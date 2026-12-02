<?php
declare(strict_types=1);
require_once __DIR__ . '/_crm.php';
try {
    $method = crmMethod(['GET', 'POST', 'PATCH']); $user = requireAuth(); $db = getDB();
    if ($method === 'GET') {
        [$where, $params] = crmFilters($_GET); [$page, $limit, $offset] = crmPage($_GET);
        if (isset($_GET['prospecto_id'])) { $where .= ' AND c.prospecto_id = ?'; $params[] = crmId($_GET['prospecto_id']); }
        if (isset($_GET['estado']) && $_GET['estado'] !== 'all') { $where .= ' AND c.estado = ?'; $params[] = crmEnum($_GET, 'estado', CRM_ESTADOS_COTIZACION); }
        $from = ' FROM cotizaciones c INNER JOIN prospectos p ON p.id = c.prospecto_id WHERE ' . $where;
        $query = $db->prepare('SELECT COUNT(*)' . $from); $query->execute($params); $total = (int) $query->fetchColumn();
        $query = $db->prepare('SELECT c.*, p.folio AS prospecto_folio' . $from . " ORDER BY c.creado_en DESC, c.id DESC LIMIT $limit OFFSET $offset"); $query->execute($params);
        jsonResponse(200, ['ok' => true, 'cotizaciones' => $query->fetchAll(), 'total' => $total, 'pagina' => $page, 'por_pagina' => $limit]);
    }
    $data = requestData();
    if ($method === 'POST') {
        $id = crmId($data['prospecto_id'] ?? null);
        $name = crmText($data, 'cliente_nombre', 150);
        $kwp = crmNumber($data, 'sistema_kwp', 999999.99, true);
        $panels = crmNumber($data, 'num_paneles', 1000000, true, true);
        $amount = crmNumber($data, 'monto_total_mxn', 9999999999.99, true);
        $state = crmEnum($data, 'estado', CRM_ESTADOS_COTIZACION, 'borrador');
        $details = $data['detalles_json'] ?? [];
        if (!is_array($details)) crmFail('Los detalles de la cotización deben ser un objeto o una lista.');
        $details = json_encode($details, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        if (strlen($details) > 8000) crmFail('Los detalles de la cotización son demasiado extensos.');
        $result = crmWithFolio($db, 'cotizaciones', function ($folio) use ($db, $id, $user, $name, $kwp, $panels, $amount, $state, $details) {
            $query = $db->prepare('SELECT nombre FROM prospectos WHERE id = ? FOR UPDATE'); $query->execute([$id]); $prospect = $query->fetch();
            if (!$prospect) crmFail('El prospecto no existe.', 404);
            $db->prepare('INSERT INTO cotizaciones (folio, prospecto_id, cliente_nombre, sistema_kwp, num_paneles, monto_total_mxn, estado, detalles_json, creado_por, creado_en, actualizado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())')
                ->execute([$folio, $id, $name ?: $prospect['nombre'], $kwp, $panels, $amount, $state, $details, $user['id']]);
            $quoteId = (int) $db->lastInsertId();
            crmActivity($db, $id, $user['id'], 'cotizacion', 'Cotización ' . $folio . ' creada (' . $state . '), $' . $amount . ' MXN.');
            return ['id' => $quoteId, 'folio' => $folio];
        });
        jsonResponse(201, ['ok' => true, 'cotizacion' => $result]);
    }
    $id = crmId($data['id'] ?? null); $state = crmEnum($data, 'estado', CRM_ESTADOS_COTIZACION);
    crmTransaction($db, function () use ($db, $id, $state, $user) {
        $query = $db->prepare('SELECT prospecto_id, folio, estado FROM cotizaciones WHERE id = ? FOR UPDATE'); $query->execute([$id]); $quote = $query->fetch();
        if (!$quote) crmFail('La cotización no existe.', 404);
        if ($quote['estado'] !== $state) {
            $db->prepare('UPDATE cotizaciones SET estado = ?, actualizado_en = NOW() WHERE id = ?')->execute([$state, $id]);
            crmActivity($db, (int) $quote['prospecto_id'], $user['id'], 'cotizacion', $quote['folio'] . ': ' . $quote['estado'] . ' → ' . $state . '.');
        }
    });
    jsonResponse(200, ['ok' => true]);
} catch (Throwable $error) { crmError($error); }
