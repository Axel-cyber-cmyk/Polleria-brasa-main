<?php
declare(strict_types=1);

function api_reservas(PDO $db, string $recurso, string $metodo, int $id): bool
{
        if ($recurso === 'reservas' && $metodo === 'GET') {
            $condiciones = [];
            $parametros = [];

            if (isset($_GET['fecha']) && fecha_valida($_GET['fecha'])) {
                $condiciones[] = 'r.fecha = ?';
                $parametros[] = $_GET['fecha'];
            }

            if (
                isset($_GET['estado'])
                && in_array($_GET['estado'], ['pendiente', 'confirmada', 'cancelada'], true)
            ) {
                $condiciones[] = 'r.estado = ?';
                $parametros[] = $_GET['estado'];
            }

            $where = $condiciones
                ? 'WHERE ' . implode(' AND ', $condiciones)
                : '';

            $consulta = $db->prepare(
                "SELECT r.id, c.id AS cliente_id, c.nombre AS cliente, c.correo, c.telefono,
                        r.fecha, TIME_FORMAT(r.hora, '%H:%i') AS hora, r.personas,
                        r.mesa_id, CONCAT('M', m.numero) AS mesa, r.estado
                 FROM reservas r
                 INNER JOIN clientes c ON c.id = r.cliente_id
                 INNER JOIN mesas m ON m.id = r.mesa_id
                 $where
                 ORDER BY r.fecha, r.hora"
            );

            $consulta->execute($parametros);
            correcto($consulta->fetchAll());
        }

        if ($recurso === 'reservas' && $metodo === 'POST') {
            $datos = validar_reserva(datos_entrada());
            $db->beginTransaction();

            $mesa = $db->prepare(
                "SELECT id FROM mesas WHERE id = ? AND estado <> 'ocupada' FOR UPDATE"
            );
            $mesa->execute([$datos['mesaId']]);

            if (!$mesa->fetch()) {
                $db->rollBack();
                error_api('La mesa seleccionada no está disponible.', 409);
            }

            $disponibilidad = $db->prepare(
                "SELECT id
                 FROM reservas
                 WHERE mesa_id = ?
                   AND fecha = ?
                   AND hora = ?
                   AND estado <> 'cancelada'
                 FOR UPDATE"
            );
            $disponibilidad->execute([
                $datos['mesaId'],
                $datos['fecha'],
                $datos['hora']
            ]);

            if ($disponibilidad->fetch()) {
                $db->rollBack();
                error_api(
                    'Esa mesa ya está reservada para esa fecha y hora. Elige otra.',
                    409
                );
            }

            $cliente = $db->prepare('SELECT id FROM clientes WHERE correo = ?');
            $cliente->execute([$datos['correo']]);
            $clienteId = $cliente->fetchColumn();

            if ($clienteId) {
                $actualizar = $db->prepare(
                    'UPDATE clientes SET nombre = ?, telefono = ? WHERE id = ?'
                );
                $actualizar->execute([
                    $datos['nombre'],
                    $datos['telefono'],
                    $clienteId
                ]);
            } else {
                $insertarCliente = $db->prepare(
                    'INSERT INTO clientes (nombre, correo, telefono) VALUES (?, ?, ?)'
                );
                $insertarCliente->execute([
                    $datos['nombre'],
                    $datos['correo'],
                    $datos['telefono']
                ]);
                $clienteId = (int)$db->lastInsertId();
            }

            $insertarReserva = $db->prepare(
                'INSERT INTO reservas
                 (cliente_id, mesa_id, fecha, hora, personas, estado)
                 VALUES (?, ?, ?, ?, ?, ?)'
            );
            $insertarReserva->execute([
                $clienteId,
                $datos['mesaId'],
                $datos['fecha'],
                $datos['hora'],
                $datos['personas'],
                'pendiente'
            ]);

            $reservaId = (int)$db->lastInsertId();

            $marcarMesa = $db->prepare(
                "UPDATE mesas SET estado = 'reservada' WHERE id = ?"
            );
            $marcarMesa->execute([$datos['mesaId']]);

            $db->commit();

            correcto(obtener_reserva($db, $reservaId), 201);
        }

        if ($recurso === 'reservas' && $metodo === 'PUT' && $id > 0) {
            $datos = validar_reserva(datos_entrada(), true);
            $db->beginTransaction();

            $actual = $db->prepare(
                'SELECT cliente_id FROM reservas WHERE id = ? FOR UPDATE'
            );
            $actual->execute([$id]);
            $reservaActual = $actual->fetch();

            if (!$reservaActual) {
                $db->rollBack();
                error_api('No se encontró la reserva.', 404);
            }

            $mesaBloqueo = $db->prepare(
                'SELECT id FROM mesas WHERE id = ? FOR UPDATE'
            );
            $mesaBloqueo->execute([$datos['mesaId']]);

            if (!$mesaBloqueo->fetch()) {
                $db->rollBack();
                error_api('No se encontró la mesa seleccionada.', 404);
            }

            $disponibilidad = $db->prepare(
                "SELECT id
                 FROM reservas
                 WHERE mesa_id = ?
                   AND fecha = ?
                   AND hora = ?
                   AND estado <> 'cancelada'
                   AND id <> ?
                 FOR UPDATE"
            );
            $disponibilidad->execute([
                $datos['mesaId'],
                $datos['fecha'],
                $datos['hora'],
                $id
            ]);

            if ($disponibilidad->fetch()) {
                $db->rollBack();
                error_api(
                    'Esa mesa ya está reservada para esa fecha y hora.',
                    409
                );
            }

            $cliente = $db->prepare(
                'UPDATE clientes SET nombre = ? WHERE id = ?'
            );
            $cliente->execute([
                $datos['nombre'],
                $reservaActual['cliente_id']
            ]);

            $actualizar = $db->prepare(
                'UPDATE reservas
                 SET mesa_id = ?, fecha = ?, hora = ?, personas = ?, estado = ?
                 WHERE id = ?'
            );
            $actualizar->execute([
                $datos['mesaId'],
                $datos['fecha'],
                $datos['hora'],
                $datos['personas'],
                $datos['estado'],
                $id
            ]);

            $db->commit();
            correcto(obtener_reserva($db, $id));
        }

        if ($recurso === 'reservas' && $metodo === 'DELETE' && $id > 0) {
            $consulta = $db->prepare('DELETE FROM reservas WHERE id = ?');
            $consulta->execute([$id]);

            if ($consulta->rowCount() === 0) {
                error_api('No se encontró la reserva.', 404);
            }

            correcto(['eliminada' => true]);
        }

    return false;
}
