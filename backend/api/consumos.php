<?php
declare(strict_types=1);

function api_consumos(PDO $db, string $recurso, string $metodo, int $id): bool
{
    if ($recurso === 'consumos' && $metodo === 'POST') {
        $datos = datos_entrada();
        $clienteId = filter_var($datos['cliente_id'] ?? null, FILTER_VALIDATE_INT);

        if ($clienteId === false || $clienteId < 1) {
            error_api('Selecciona un cliente válido.');
        }

        $db->beginTransaction();

        $clienteConsulta = $db->prepare(
            'SELECT id, nombre, recompensa FROM clientes WHERE id = ? FOR UPDATE'
        );
        $clienteConsulta->execute([$clienteId]);
        $cliente = $clienteConsulta->fetch();

        if (!$cliente) {
            $db->rollBack();
            error_api('No se encontró el cliente.', 404);
        }

        $conteoAnterior = $db->prepare(
            'SELECT COUNT(*) FROM consumos_clientes WHERE cliente_id = ?'
        );
        $conteoAnterior->execute([$clienteId]);
        $antes = (int)$conteoAnterior->fetchColumn();

        $registrar = $db->prepare(
            'INSERT INTO consumos_clientes (cliente_id) VALUES (?)'
        );
        $registrar->execute([$clienteId]);
        $consumos = $antes + 1;
        $ganador = $consumos >= 10;

        if ($ganador) {
            $marcarGanador = $db->prepare(
                'UPDATE clientes SET ganador = 1 WHERE id = ?'
            );
            $marcarGanador->execute([$clienteId]);
        }

        $db->commit();

        correcto([
            'cliente_id' => (int)$cliente['id'],
            'nombre' => $cliente['nombre'],
            'consumos' => $consumos,
            'ganador' => $ganador ? 1 : 0,
            'nuevoGanador' => $antes < 10 && $consumos >= 10,
            'recompensa' => $cliente['recompensa']
        ], 201);
    }

    return false;
}