<?php
declare(strict_types=1);

function api_movimientos_economicos(PDO $db, string $recurso, string $metodo, int $id): bool
{
        if ($recurso === 'movimientos_economicos' && $metodo === 'GET') {
            $consulta = $db->query(
                'SELECT id, tipo, concepto, categoria, monto, fecha, notas,
                        creado_en, actualizado_en
                 FROM movimientos_economicos
                 ORDER BY fecha DESC, id DESC'
            );

            correcto($consulta->fetchAll());
        }

        if ($recurso === 'movimientos_economicos' && $metodo === 'POST') {
            $datos = validar_movimiento_economico(datos_entrada());

            $consulta = $db->prepare(
                'INSERT INTO movimientos_economicos
                 (tipo, concepto, categoria, monto, fecha, notas)
                 VALUES (?, ?, ?, ?, ?, ?)'
            );
            $consulta->execute([
                $datos['tipo'],
                $datos['concepto'],
                $datos['categoria'],
                $datos['monto'],
                $datos['fecha'],
                $datos['notas']
            ]);

            $nuevoId = (int)$db->lastInsertId();
            $consulta = $db->prepare(
                'SELECT id, tipo, concepto, categoria, monto, fecha, notas,
                        creado_en, actualizado_en
                 FROM movimientos_economicos
                 WHERE id = ?'
            );
            $consulta->execute([$nuevoId]);

            correcto($consulta->fetch(), 201);
        }

        if ($recurso === 'movimientos_economicos' && $metodo === 'PUT' && $id > 0) {
            $datos = validar_movimiento_economico(datos_entrada());

            $existe = $db->prepare(
                'SELECT id FROM movimientos_economicos WHERE id = ?'
            );
            $existe->execute([$id]);

            if (!$existe->fetch()) {
                error_api('No se encontró el movimiento económico.', 404);
            }

            $consulta = $db->prepare(
                'UPDATE movimientos_economicos
                 SET tipo = ?, concepto = ?, categoria = ?, monto = ?, fecha = ?, notas = ?
                 WHERE id = ?'
            );
            $consulta->execute([
                $datos['tipo'],
                $datos['concepto'],
                $datos['categoria'],
                $datos['monto'],
                $datos['fecha'],
                $datos['notas'],
                $id
            ]);

            $consulta = $db->prepare(
                'SELECT id, tipo, concepto, categoria, monto, fecha, notas,
                        creado_en, actualizado_en
                 FROM movimientos_economicos
                 WHERE id = ?'
            );
            $consulta->execute([$id]);

            correcto($consulta->fetch());
        }

        if (
            $recurso === 'movimientos_economicos'
            && $metodo === 'DELETE'
            && $id > 0
        ) {
            $consulta = $db->prepare(
                'DELETE FROM movimientos_economicos WHERE id = ?'
            );
            $consulta->execute([$id]);

            if ($consulta->rowCount() === 0) {
                error_api('No se encontró el movimiento económico.', 404);
            }

            correcto(['eliminado' => true]);
        }

    return false;
}
