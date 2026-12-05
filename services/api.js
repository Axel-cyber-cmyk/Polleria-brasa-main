const API_BASE_URL = process.env.REACT_APP_API_BASE_URL
  || 'http://localhost/Polleria-brasa-main/backend/api/index.php';

export async function apiRequest(resource, options = {}) {
  const { method = 'GET', id, data, query = {}, signal } = options;
  const parameters = new URLSearchParams({ resource });

  if (id !== undefined && id !== null) {
    parameters.set('id', String(id));
  }

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      parameters.set(key, String(value));
    }
  });

  const response = await fetch(
    `${API_BASE_URL}?${parameters.toString()}`,
    {
      method,
      headers: data ? { 'Content-Type': 'application/json' } : undefined,
      body: data ? JSON.stringify(data) : undefined,
      signal
    }
  );

  let payload;

  try {
    payload = await response.json();
  } catch {
    throw new Error(
      'La API no devolvió una respuesta válida. Revisa Apache y PHP en XAMPP.'
    );
  }

  if (!response.ok || !payload.ok) {
    throw new Error(payload.message || 'No se pudo completar la solicitud.');
  }

  return payload.data;
}

export async function subirImagen(archivo) {
  const formulario = new FormData();
  formulario.append('imagen', archivo);

  const response = await fetch(`${API_BASE_URL}?resource=imagenes`, {
    method: 'POST',
    body: formulario
  });

  let payload;

  try {
    payload = await response.json();
  } catch {
    throw new Error('El servidor no devolvió una respuesta válida.');
  }

  if (!response.ok || !payload.ok) {
    throw new Error(payload.message || 'No se pudo subir la imagen.');
  }

  return payload.data;
}

export function mensajeErrorConexion(error) {
  if (error instanceof TypeError) {
    return 'No se pudo conectar con la API. Revisa que Apache y MySQL estén iniciados en XAMPP.';
  }

  return error.message || 'Ocurrió un error inesperado.';
}