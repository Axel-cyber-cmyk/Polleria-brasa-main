<?php
declare(strict_types=1);

require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/helpers.php';

header('Content-Type: application/json; charset=utf-8');
header('Vary: Origin');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (preg_match('/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/', $origin)) {
    header('Access-Control-Allow-Origin: ' . $origin);
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$archivos = [
    'health' => 'health.php',
    'imagenes' => 'imagenes.php',
    'mesas' => 'mesas.php',
    'productos' => 'carta.php',
    'movimientos_economicos' => 'gastos_empresa.php',
    'clientes' => 'clientes.php',
    'consumos' => 'consumos.php',
    'reservas' => 'reservas.php',
    'metricas' => 'metricas.php'
];

$funciones = [
    'health' => 'api_health',
    'imagenes' => 'api_imagenes',
    'mesas' => 'api_mesas',
    'productos' => 'api_productos',
    'movimientos_economicos' => 'api_movimientos_economicos',
    'clientes' => 'api_clientes',
    'consumos' => 'api_consumos',
    'reservas' => 'api_reservas',
    'metricas' => 'api_metricas'
];

try {
    $db = conectar_base_datos();
    $metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $recurso = (string)($_GET['resource'] ?? 'health');
    $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

    if (in_array($recurso, ['reporte_mensual', 'ventas_mensuales'], true)) {
        require_once __DIR__ . '/economia.php';

        if (economia_api_rutas($db, $recurso, $metodo)) {
            exit;
        }

        error_api('Recurso o método no disponible.', 404);
    }

    if (!isset($archivos[$recurso], $funciones[$recurso])) {
        error_api('Recurso o método no disponible.', 404);
    }

    require_once __DIR__ . '/' . $archivos[$recurso];
    $funcion = $funciones[$recurso];

    if (!$funcion($db, $recurso, $metodo, $id)) {
        error_api('Recurso o método no disponible.', 404);
    }
} catch (PDOException $fallo) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }

    if ($fallo->getCode() === '23000') {
        error_api('El registro coincide con otro ya guardado.', 409);
    }

    error_api(
        'No se pudo completar la operación con la base de datos. '
        . 'Revisa que MySQL esté activo y que brasa_peru esté importada.',
        500
    );
} catch (Throwable $fallo) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }

    error_api('Ocurrió un error al procesar la solicitud.', 500);
}