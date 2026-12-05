<?php
declare(strict_types=1);

function api_imagenes(PDO $db, string $recurso, string $metodo, int $id): bool
{
        if ($recurso === 'imagenes' && $metodo === 'POST') {
            $archivo = $_FILES['imagen'] ?? null;

            if (
                !is_array($archivo)
                || ($archivo['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK
            ) {
                error_api('Selecciona una imagen válida.');
            }

            if (($archivo['size'] ?? 0) > 5 * 1024 * 1024) {
                error_api('La imagen no puede pesar más de 5 MB.');
            }

            $mime = (new finfo(FILEINFO_MIME_TYPE))->file($archivo['tmp_name']);

            $extensiones = [
                'image/jpeg' => 'jpg',
                'image/png' => 'png',
                'image/webp' => 'webp'
            ];

            if (
                !isset($extensiones[$mime])
                || getimagesize($archivo['tmp_name']) === false
            ) {
                error_api('Usa una imagen JPG, PNG o WEBP.');
            }

            $directorio = dirname(__DIR__, 2) . '/public/img';

            if (!is_dir($directorio)) {
                error_api('No se encontró la carpeta public/img.', 500);
            }

            $nombre = bin2hex(random_bytes(16)) . '.' . $extensiones[$mime];
            $destino = $directorio . '/' . $nombre;

            if (!move_uploaded_file($archivo['tmp_name'], $destino)) {
                error_api('No se pudo guardar la imagen en el servidor.', 500);
            }

            correcto(['ruta' => '/img/' . $nombre], 201);
        }

    return false;
}
