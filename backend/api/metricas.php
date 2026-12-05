<?php
declare(strict_types=1);

function api_metricas(PDO $db, string $recurso, string $metodo, int $id): bool
{
    if ($recurso !== 'metricas') {
        return false;
    }

    if ($metodo === 'POST') {
        $datos = datos_entrada();
        $nombre = strtoupper(trim((string)($datos['nombre'] ?? '')));
        $valor = filter_var($datos['valor'] ?? null, FILTER_VALIDATE_FLOAT);
        $calificacion = (string)($datos['calificacion'] ?? '');
        $ruta = trim((string)($datos['ruta'] ?? '/'));

        if (!in_array($nombre, ['CLS', 'FCP', 'INP', 'LCP', 'TTFB'], true)) {
            error_api('Nombre de métrica no válido.');
        }

        if ($valor === false || $valor < 0 || $valor > 99999999999) {
            error_api('Valor de métrica no válido.');
        }

        if (!in_array($calificacion, ['good', 'needs-improvement', 'poor'], true)) {
            error_api('Calificación no válida.');
        }

        if ($ruta === '') {
            $ruta = '/';
        }

        if (mb_strlen($ruta) > 255 || !str_starts_with($ruta, '/')) {
            error_api('Ruta no válida.');
        }

        $consulta = $db->prepare(
            'INSERT INTO metricas_web_vitals
             (nombre, valor, calificacion, ruta)
             VALUES (?, ?, ?, ?)'
        );
        $consulta->execute([$nombre, $valor, $calificacion, $ruta]);

        correcto(['registrado' => true], 201);
    }

    if ($metodo === 'GET') {
        $consulta = $db->query(
            'SELECT nombre, calificacion, COUNT(*) AS muestras,
                    ROUND(AVG(valor), 2) AS promedio,
                    MAX(creado_en) AS ultima_muestra
             FROM metricas_web_vitals
             GROUP BY nombre, calificacion
             ORDER BY nombre, calificacion'
        );

        correcto($consulta->fetchAll());
    }

    return false;
}