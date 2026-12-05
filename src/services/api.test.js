import { apiRequest, mensajeErrorConexion } from './api';

const fetchOriginal = global.fetch;

beforeEach(() => {
  global.fetch = jest.fn();
});

afterEach(() => {
  global.fetch = fetchOriginal;
});

test('builds the request URL and forwards query, JSON body, and abort signal', async () => {
  const data = { estado: 'confirmada' };
  const controlador = new AbortController();
  global.fetch.mockResolvedValue({
    ok: true,
    json: async () => ({ ok: true, data: [{ id: 12 }] })
  });

  await expect(apiRequest('reservas', {
    method: 'PUT',
    id: 12,
    data,
    query: { fecha: '2026-12-04', vacio: '', sinValor: null },
    signal: controlador.signal
  })).resolves.toEqual([{ id: 12 }]);

  const [url, opciones] = global.fetch.mock.calls[0];
  const parametros = new URL(url).searchParams;
  expect(parametros.get('resource')).toBe('reservas');
  expect(parametros.get('id')).toBe('12');
  expect(parametros.get('fecha')).toBe('2026-12-04');
  expect(parametros.has('vacio')).toBe(false);
  expect(parametros.has('sinValor')).toBe(false);
  expect(opciones).toMatchObject({
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: controlador.signal
  });
});

test('uses the API error message when a request is rejected', async () => {
  global.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({ ok: false, message: 'La reserva ya no está disponible.' })
  });

  await expect(apiRequest('reservas')).rejects.toThrow(
    'La reserva ya no está disponible.'
  );
});

test('reports a clear error when the API response is not valid JSON', async () => {
  global.fetch.mockResolvedValue({
    ok: true,
    json: async () => { throw new SyntaxError('Unexpected token'); }
  });

  await expect(apiRequest('productos')).rejects.toThrow(
    'La API no devolvió una respuesta válida. Revisa Apache y PHP en XAMPP.'
  );
});

test('maps network failures to the XAMPP connection guidance', () => {
  expect(mensajeErrorConexion(new TypeError('Failed to fetch'))).toBe(
    'No se pudo conectar con la API. Revisa que Apache y MySQL estén iniciados en XAMPP.'
  );
});
