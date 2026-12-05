<?php
declare(strict_types=1);

function api_clientes(PDO $db, string $recurso, string $metodo, int $id): bool
{
    if ($recurso === 'clientes' && $metodo === 'GET') {
        $conteoConsumos = '(SELECT COUNT(*) FROM consumos_clientes cc WHERE cc.cliente_id = c.id)';
        $soloGanadores = ($_GET['ganadores'] ?? '') === '1';
        $filtroGanadores = $soloGanadores
            ? "WHERE $conteoConsumos >= 10"
            : '';

        $consulta = $db->query(
            "SELECT c.id, c.nombre, c.correo, c.telefono, c.recompensa,
                    c.creado_en, $conteoConsumos AS consumos,
                    CASE WHEN $conteoConsumos >= 10 THEN 1 ELSE 0 END AS ganador
             FROM clientes c
             $filtroGanadores
             ORDER BY c.nombre"
        );

        correcto($consulta->fetchAll());
    }

    if ($recurso === 'clientes' && $metodo === 'PUT' && $id > 0) {
        $datos = datos_entrada();
        $nombre = trim((string)($datos['nombre'] ?? ''));
        $correo = trim((string)($datos['correo'] ?? ''));
        $telefono = trim((string)($datos['telefono'] ?? ''));
        $recompensa = trim((string)($datos['recompensa'] ?? ''));

        if ($nombre === '' || mb_strlen($nombre) > 120) {
            error_api('Escribe un nombre de hasta 120 caracteres.');
        }

        if (
            !filter_var($correo, FILTER_VALIDATE_EMAIL)
            || mb_strlen($correo) > 190
        ) {
            error_api('Escribe un correo válido.');
        }

        if ($telefono === '' || mb_strlen($telefono) > 24) {
            error_api('Escribe un teléfono válido.');
        }

        if (mb_strlen($recompensa) > 150) {
            error_api('La recompensa no puede superar 150 caracteres.');
        }

        $existe = $db->prepare('SELECT id FROM clientes WHERE id = ?');
        $existe->execute([$id]);

        if (!$existe->fetch()) {
            error_api('No se encontró el cliente.', 404);
        }

        $actualizar = $db->prepare(
            'UPDATE clientes
             SET nombre = ?, correo = ?, telefono = ?, recompensa = ?
             WHERE id = ?'
        );
        $actualizar->execute([
            $nombre,
            $correo,
            $telefono,
            $recompensa === '' ? null : $recompensa,
            $id
        ]);

        $conteo = $db->prepare(
            'SELECT COUNT(*) FROM consumos_clientes WHERE cliente_id = ?'
        );
        $conteo->execute([$id]);
        $consumos = (int)$conteo->fetchColumn();

        correcto([
            'id' => $id,
            'nombre' => $nombre,
            'correo' => $correo,
            'telefono' => $telefono,
            'consumos' => $consumos,
            'ganador' => $consumos >= 10 ? 1 : 0,
            'recompensa' => $recompensa === '' ? null : $recompensa
        ]);
    }

    return false;
}