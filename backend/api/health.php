<?php
declare(strict_types=1);

function api_health(PDO $db, string $recurso, string $metodo, int $id): bool
{
        if ($recurso === 'health' && $metodo === 'GET') {
            correcto([
                'servicio' => 'Brasa Perú API',
                'baseDeDatos' => 'conectada'
            ]);
        }

    return false;
}
