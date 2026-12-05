<?php
declare(strict_types=1);

function responder(array $cuerpo, int $estado = 200): void
{
    http_response_code($estado);
    echo json_encode($cuerpo, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function correcto(mixed $datos, int $estado = 200): void
{
    responder(['ok' => true, 'data' => $datos], $estado);
}

function error_api(string $mensaje, int $estado = 400): void
{
    responder(['ok' => false, 'message' => $mensaje], $estado);
}

function datos_entrada(): array
{
    $cuerpo = json_decode(file_get_contents('php://input') ?: '', true);
    return is_array($cuerpo) ? $cuerpo : [];
}

function fecha_valida(mixed $valor): bool
{
    if (!is_string($valor)) {
        return false;
    }

    $fecha = DateTime::createFromFormat('!Y-m-d', $valor);
    return $fecha !== false && $fecha->format('Y-m-d') === $valor;
}

function hora_valida(mixed $valor): bool
{
    return is_string($valor)
        && preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $valor) === 1;
}

function validar_reserva(array $datos, bool $admin = false): array
{
    $nombre = trim((string)($datos['nombre'] ?? $datos['cliente'] ?? ''));
    $correo = trim((string)($datos['correo'] ?? ''));
    $telefono = trim((string)($datos['telefono'] ?? ''));
    $fecha = (string)($datos['fecha'] ?? '');
    $hora = substr((string)($datos['hora'] ?? ''), 0, 5);
    $personas = filter_var($datos['personas'] ?? null, FILTER_VALIDATE_INT);
    $mesaId = filter_var(
        $datos['mesaId'] ?? $datos['mesa_id'] ?? null,
        FILTER_VALIDATE_INT
    );
    $estado = strtolower((string)($datos['estado'] ?? 'pendiente'));

    if ($nombre === '' || mb_strlen($nombre) > 120) {
        error_api('Escribe el nombre del cliente.');
    }

    if (
        !$admin
        && (!filter_var($correo, FILTER_VALIDATE_EMAIL) || mb_strlen($correo) > 190)
    ) {
        error_api('Escribe un correo válido.');
    }

    if (!$admin && ($telefono === '' || mb_strlen($telefono) > 24)) {
        error_api('Escribe un teléfono válido.');
    }

    if (!fecha_valida($fecha)) {
        error_api('Selecciona una fecha válida.');
    }

    if (!hora_valida($hora)) {
        error_api('Selecciona una hora válida.');
    }

    if ($personas === false || $personas < 1 || $personas > 8) {
        error_api('La reserva admite de 1 a 8 personas.');
    }

    if ($mesaId === false || $mesaId < 1) {
        error_api('Selecciona una mesa válida.');
    }

    if (!in_array($estado, ['pendiente', 'confirmada', 'cancelada'], true)) {
        error_api('El estado de la reserva no es válido.');
    }

    return compact(
        'nombre',
        'correo',
        'telefono',
        'fecha',
        'hora',
        'personas',
        'mesaId',
        'estado'
    );
}

function validar_movimiento_economico(array $datos): array
{
    $tipo = strtolower(trim((string)($datos['tipo'] ?? '')));
    $concepto = trim((string)($datos['concepto'] ?? ''));
    $categoria = trim((string)($datos['categoria'] ?? 'General'));
    $monto = filter_var($datos['monto'] ?? null, FILTER_VALIDATE_FLOAT);
    $fecha = (string)($datos['fecha'] ?? '');
    $notas = trim((string)($datos['notas'] ?? ''));

    if (!in_array($tipo, ['ingreso', 'gasto'], true)) {
        error_api('El tipo debe ser ingreso o gasto.');
    }

    if ($concepto === '' || mb_strlen($concepto) > 150) {
        error_api('Escribe un concepto de hasta 150 caracteres.');
    }

    if ($categoria === '') {
        $categoria = 'General';
    }

    if (mb_strlen($categoria) > 60) {
        error_api('La categoría no puede superar 60 caracteres.');
    }

    if ($monto === false || $monto <= 0 || $monto > 99999999.99) {
        error_api('Escribe un monto válido mayor que cero.');
    }

    if (!fecha_valida($fecha)) {
        error_api('Selecciona una fecha válida.');
    }

    if (mb_strlen($notas) > 255) {
        error_api('Las notas no pueden superar 255 caracteres.');
    }

    return [
        'tipo' => $tipo,
        'concepto' => $concepto,
        'categoria' => $categoria,
        'monto' => $monto,
        'fecha' => $fecha,
        'notas' => $notas === '' ? null : $notas
    ];
}

function obtener_reserva(PDO $db, int $id): array|false
{
    $consulta = $db->prepare(
        "SELECT r.id, c.id AS cliente_id, c.nombre AS cliente, c.correo, c.telefono,
                r.fecha, TIME_FORMAT(r.hora, '%H:%i') AS hora, r.personas,
                r.mesa_id, CONCAT('M', m.numero) AS mesa, r.estado
         FROM reservas r
         INNER JOIN clientes c ON c.id = r.cliente_id
         INNER JOIN mesas m ON m.id = r.mesa_id
         WHERE r.id = ?"
    );

    $consulta->execute([$id]);
    return $consulta->fetch();
}
