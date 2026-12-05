<?php
declare(strict_types=1);

function api_mesas(PDO $db, string $recurso, string $metodo, int $id): bool
{
        if ($recurso === 'mesas' && $metodo === 'GET') {
            $fecha = $_GET['fecha'] ?? null;
            $hora = isset($_GET['hora'])
                ? substr((string)$_GET['hora'], 0, 5)
                : null;

            if ($fecha && $hora && fecha_valida($fecha) && hora_valida($hora)) {
                $exceptoReserva = isset($_GET['exceptoReservaId'])
                    ? (int)$_GET['exceptoReservaId']
                    : 0;

                $condicionExclusion = $exceptoReserva > 0
                    ? ' AND r.id <> ?'
                    : '';

                $parametrosMesas = [$fecha, $hora];

                if ($exceptoReserva > 0) {
                    $parametrosMesas[] = $exceptoReserva;
                }

                $consulta = $db->prepare(
                    "SELECT m.id, m.numero, m.capacidad, m.estado
                     FROM mesas m
                     WHERE m.estado <> 'ocupada'
                       AND NOT EXISTS (
                         SELECT 1
                         FROM reservas r
                         WHERE r.mesa_id = m.id
                           AND r.fecha = ?
                           AND r.hora = ?
                           AND r.estado <> 'cancelada'$condicionExclusion
                       )
                     ORDER BY m.numero"
                );

                $consulta->execute($parametrosMesas);
            } else {
                $consulta = $db->query(
                    'SELECT id, numero, capacidad, estado FROM mesas ORDER BY numero'
                );
            }

            correcto($consulta->fetchAll());
        }

        if ($recurso === 'mesas' && $metodo === 'PUT' && $id > 0) {
            $datos = datos_entrada();
            $estado = strtolower((string)($datos['estado'] ?? ''));

            if (!in_array($estado, ['disponible', 'reservada', 'ocupada'], true)) {
                error_api('El estado de la mesa no es válido.');
            }

            $consulta = $db->prepare('UPDATE mesas SET estado = ? WHERE id = ?');
            $consulta->execute([$estado, $id]);

            if ($consulta->rowCount() === 0) {
                $existe = $db->prepare('SELECT id FROM mesas WHERE id = ?');
                $existe->execute([$id]);

                if (!$existe->fetch()) {
                    error_api('No se encontró la mesa.', 404);
                }
            }

            correcto(['id' => $id, 'estado' => $estado]);
        }

    return false;
}
