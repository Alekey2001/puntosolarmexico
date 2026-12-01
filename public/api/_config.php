<?php
declare(strict_types=1);

function cargarConfiguracion(): void
{
    $documentRoot = rtrim($_SERVER['DOCUMENT_ROOT'] ?? '', '/\\');
    foreach ([__DIR__ . '/config.php', $documentRoot . '/api/config.php', $documentRoot . '/config.php'] as $path) {
        if (@is_readable($path)) {
            require_once $path;
            return;
        }
    }

    $directory = dirname(__DIR__);
    for ($level = 0; $level < 6; $level++) {
        $path = $directory . '/config.php';
        if (@is_readable($path)) {
            require_once $path;
            return;
        }
        $parent = dirname($directory);
        if ($parent === $directory) break;
        $directory = $parent;
    }
    throw new RuntimeException('No se encontró config.php en las rutas permitidas');
}
