<?php
declare(strict_types=1);

function cargarConfiguracion(): void
{
    $directory = __DIR__;
    for ($level = 0; $level <= 6; $level++) {
        $path = $directory . '/config.php';
        if (is_file($path)) {
            require_once $path;
            return;
        }
        $parent = dirname($directory);
        if ($parent === $directory) break;
        $directory = $parent;
    }
    throw new RuntimeException('Configuración no disponible.');
}
