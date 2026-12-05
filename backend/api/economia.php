<?php
declare(strict_types=1);

/*
 * Rutas económicas para backend/api/index.php.
 * Ejecuta economia_api_rutas($db, $recurso, $metodo) después de inicializar
 * la conexión, las variables de ruta y las funciones correcto(), error_api() y datos_entrada().
 */

function economia_api_periodo(mixed $mes): string
{
    if (!is_string($mes) || preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $mes) !== 1) {
        error_api('El mes debe tener el formato AAAA-MM.');
    }

    return $mes . '-01';
}

function economia_api_cerrado(PDO $db, string $periodo): bool
{
    $consulta = $db->prepare(
        'SELECT periodo FROM economia_cierres_mensuales WHERE periodo = ?'
    );
    $consulta->execute([$periodo]);

    return (bool)$consulta->fetchColumn();
}

function economia_api_ventas(PDO $db, string $periodo): array
{
    $montos = array_fill(1, 12, 0.0);

    $consulta = $db->prepare(
        'SELECT mesa_numero, monto
         FROM economia_ventas_mesa
         WHERE periodo = ?
         ORDER BY mesa_numero'
    );
    $consulta->execute([$periodo]);

    foreach ($consulta->fetchAll() as $fila) {
        $numero = (int)$fila['mesa_numero'];

        if ($numero >= 1 && $numero <= 12) {
            $montos[$numero] = (float)$fila['monto'];
        }
    }

    $ventas = [];

    for ($numero = 1; $numero <= 12; $numero++) {
        $ventas[] = [
            'mesa' => $numero,
            'monto' => $montos[$numero]
        ];
    }

    return $ventas;
}

function economia_api_planilla(PDO $db): array
{
    $consulta = $db->query(
        'SELECT id, cargo, cantidad, sueldo_mensual
         FROM economia_planilla
         WHERE activo = 1
         ORDER BY id'
    );

    return array_map(static function (array $fila): array {
        return [
            'id' => (int)$fila['id'],
            'cargo' => $fila['cargo'],
            'cantidad' => (int)$fila['cantidad'],
            'sueldo' => (float)$fila['sueldo_mensual']
        ];
    }, $consulta->fetchAll());
}

function economia_api_gastos(PDO $db, string $periodo): array
{
    $inicio = new DateTimeImmutable($periodo);
    $fin = $inicio->modify('+1 month')->format('Y-m-d');

    $consulta = $db->prepare(
        "SELECT id, tipo, concepto, categoria, monto, fecha, notas
         FROM movimientos_economicos
         WHERE tipo = 'gasto' AND fecha >= ? AND fecha < ?
         ORDER BY fecha DESC, id DESC"
    );
    $consulta->execute([$periodo, $fin]);

    return array_map(static function (array $fila): array {
        $meta = json_decode((string)($fila['notas'] ?? ''), true);

        if (!is_array($meta)) {
            $meta = [];
        }

        $categoriaUi = (string)($meta['categoriaUi'] ?? $fila['concepto']);
        $esOtro = $categoriaUi === 'Otro gasto';

        return [
            'id' => (int)$fila['id'],
            'tipo' => $fila['tipo'],
            'concepto' => $esOtro ? $fila['concepto'] : $categoriaUi,
            'categoria' => $fila['categoria'],
            'detalle' => (string)($meta['detalle'] ?? ''),
            'frecuencia' => (string)($meta['frecuencia'] ?? 'Registrado'),
            'esRetencion' => (bool)($meta['esRetencion'] ?? false),
            'monto' => (float)$fila['monto'],
            'fecha' => $fila['fecha']
        ];
    }, $consulta->fetchAll());
}

function economia_api_resumen(PDO $db, string $periodo): array
{
    $ventas = economia_api_ventas($db, $periodo);
    $planilla = economia_api_planilla($db);
    $gastos = economia_api_gastos($db, $periodo);

    $consultaConteo = $db->prepare(
        'SELECT COUNT(*) FROM economia_ventas_mesa WHERE periodo = ?'
    );
    $consultaConteo->execute([$periodo]);

    $totalVentas = array_sum(array_column($ventas, 'monto'));

    $totalPlanilla = array_sum(array_map(
        static fn(array $puesto): float => $puesto['cantidad'] * $puesto['sueldo'],
        $planilla
    ));

    $totalGastos = 0.0;
    $totalRetenciones = 0.0;

    foreach ($gastos as $gasto) {
        if ($gasto['esRetencion']) {
            $totalRetenciones += $gasto['monto'];
        } else {
            $totalGastos += $gasto['monto'];
        }
    }

    $resultado = $totalVentas - $totalPlanilla - $totalGastos;

    return [
        'mes' => substr($periodo, 0, 7),
        'cerrado' => economia_api_cerrado($db, $periodo),
        'ventasGuardadas' => (int)$consultaConteo->fetchColumn() === 12,
        'ventas' => $ventas,
        'planilla' => $planilla,
        'gastos' => $gastos,
        'resumen' => [
            'ventas' => $totalVentas,
            'planilla' => $totalPlanilla,
            'gastos' => $totalGastos,
            'retenciones' => $totalRetenciones,
            'resultado' => $resultado,
            'margen' => $totalVentas > 0
                ? ($resultado / $totalVentas) * 100
                : 0
        ]
    ];
}

function economia_api_cerrar_mes_vencido(PDO $db, string $periodo): void
{
    $inicioMesActual = (new DateTimeImmutable('first day of this month'))
        ->format('Y-m-d');

    if ($periodo >= $inicioMesActual || economia_api_cerrado($db, $periodo)) {
        return;
    }

    $conteo = $db->prepare(
        'SELECT COUNT(*) FROM economia_ventas_mesa WHERE periodo = ?'
    );
    $conteo->execute([$periodo]);

    // Cierra el mes anterior cuando ya se guardaron las 12 mesas.
    if ((int)$conteo->fetchColumn() !== 12) {
        return;
    }

    $reporte = economia_api_resumen($db, $periodo);
    $resumen = $reporte['resumen'];

    $guardar = $db->prepare(
        'INSERT IGNORE INTO economia_cierres_mensuales
         (periodo, total_ventas, total_planilla, total_gastos,
          total_retenciones, resultado, margen_porcentaje)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );

    $guardar->execute([
        $periodo,
        $resumen['ventas'],
        $resumen['planilla'],
        $resumen['gastos'],
        $resumen['retenciones'],
        $resumen['resultado'],
        $resumen['margen']
    ]);
}

function economia_api_rutas(PDO $db, string $recurso, string $metodo): bool
{
    if ($recurso === 'reporte_mensual' && $metodo === 'GET') {
        $periodo = economia_api_periodo((string)($_GET['mes'] ?? ''));

        economia_api_cerrar_mes_vencido($db, $periodo);
        $reporte = economia_api_resumen($db, $periodo);

        if ($reporte['cerrado']) {
            $consultaCierre = $db->prepare(
                'SELECT total_ventas, total_planilla, total_gastos,
                        total_retenciones, resultado, margen_porcentaje
                 FROM economia_cierres_mensuales
                 WHERE periodo = ?'
            );
            $consultaCierre->execute([$periodo]);
            $cierre = $consultaCierre->fetch();

            if ($cierre) {
                $reporte['resumen'] = [
                    'ventas' => (float)$cierre['total_ventas'],
                    'planilla' => (float)$cierre['total_planilla'],
                    'gastos' => (float)$cierre['total_gastos'],
                    'retenciones' => (float)$cierre['total_retenciones'],
                    'resultado' => (float)$cierre['resultado'],
                    'margen' => (float)$cierre['margen_porcentaje']
                ];
            }
        }

        correcto($reporte);
        return true;
    }

    if ($recurso === 'ventas_mensuales' && $metodo === 'POST') {
        $datos = datos_entrada();
        $periodo = economia_api_periodo($datos['mes'] ?? null);

        if (economia_api_cerrado($db, $periodo)) {
            error_api('El mes ya está cerrado y no se puede modificar.', 409);
        }

        $ventas = $datos['ventas'] ?? null;

        if (!is_array($ventas) || count($ventas) !== 12) {
            error_api('Envía las ventas de las 12 mesas.');
        }

        $montos = [];

        foreach ($ventas as $venta) {
            if (!is_array($venta)) {
                error_api('Hay un registro de mesa inválido.');
            }

            $mesa = filter_var($venta['mesa'] ?? null, FILTER_VALIDATE_INT);
            $monto = $venta['monto'] ?? null;

            if ($mesa === false || $mesa < 1 || $mesa > 12 || isset($montos[$mesa])) {
                error_api('Cada mesa debe aparecer una sola vez, del 1 al 12.');
            }

            if (!is_numeric($monto) || (float)$monto < 0 || (float)$monto > 99999999.99) {
                error_api('Ingresa un monto válido para cada mesa.');
            }

            $montos[$mesa] = round((float)$monto, 2);
        }

        if (count($montos) !== 12) {
            error_api('Falta una o más mesas.');
        }

        ksort($montos);
        $db->beginTransaction();

        try {
            $guardar = $db->prepare(
                'INSERT INTO economia_ventas_mesa (periodo, mesa_numero, monto)
                 VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                   monto = VALUES(monto), actualizado_en = CURRENT_TIMESTAMP'
            );

            foreach ($montos as $mesa => $monto) {
                $guardar->execute([$periodo, $mesa, $monto]);
            }

            $db->commit();
        } catch (Throwable $e) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            throw $e;
        }

        correcto([
            'mes' => substr($periodo, 0, 7),
            'guardadas' => count($montos)
        ]);
        return true;
    }

    return false;
}

