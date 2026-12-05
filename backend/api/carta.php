<?php
declare(strict_types=1);

function api_productos(PDO $db, string $recurso, string $metodo, int $id): bool
{
        if ($recurso === 'productos' && $metodo === 'GET') {
            $administrar = ($_GET['administrar'] ?? '') === '1';
            $destacados = ($_GET['destacados'] ?? '') === '1'
                ? ' AND favorito = 1'
                : '';
            $condicionPublicados = $administrar
                ? ''
                : ' AND publicado = 1';

            $consulta = $db->query(
                "SELECT id, nombre, descripcion, categoria, precio, imagen, publicado, favorito
                 FROM productos
                 WHERE 1 = 1$condicionPublicados$destacados
                 ORDER BY categoria, nombre"
            );

            correcto($consulta->fetchAll());
        }

        if ($recurso === 'productos' && $metodo === 'PUT' && $id > 0) {
            $datos = datos_entrada();

            $categoria = trim((string)($datos['categoria'] ?? ''));
            $descripcion = trim((string)($datos['descripcion'] ?? ''));
            $imagen = trim((string)($datos['imagen'] ?? ''));
            $precio = filter_var(
                $datos['precio'] ?? null,
                FILTER_VALIDATE_FLOAT
            );
            $publicado = filter_var(
                $datos['publicado'] ?? null,
                FILTER_VALIDATE_INT
            );

            if (!in_array($categoria, ['Pollos', 'Combos', 'Bebidas'], true)) {
                error_api('Elige una categoría válida.');
            }

            if (mb_strlen($descripcion) > 255) {
                error_api('La descripción no puede superar 255 caracteres.');
            }

            if ($precio === false || $precio < 0 || $precio > 999999.99) {
                error_api('Escribe un precio válido.');
            }

            if ($imagen === '' || mb_strlen($imagen) > 255) {
                error_api('Escribe la ruta de la imagen.');
            }

            if ($publicado === false || !in_array($publicado, [0, 1], true)) {
                error_api('El valor de visibilidad no es válido.');
            }

            $existe = $db->prepare('SELECT id FROM productos WHERE id = ?');
            $existe->execute([$id]);

            if (!$existe->fetch()) {
                error_api('No se encontró el producto.', 404);
            }

            $actualizar = $db->prepare(
                'UPDATE productos
                 SET categoria = ?, descripcion = ?, precio = ?, imagen = ?, publicado = ?
                 WHERE id = ?'
            );

            $actualizar->execute([
                $categoria,
                $descripcion,
                $precio,
                $imagen,
                $publicado,
                $id
            ]);

            $consulta = $db->prepare(
                'SELECT id, nombre, descripcion, categoria, precio, imagen, publicado, favorito
                 FROM productos
                 WHERE id = ?'
            );
            $consulta->execute([$id]);

            correcto($consulta->fetch());
        }

    return false;
}
