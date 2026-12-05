import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { apiRequest } from '../services/api';
import {
  GanadoresProvider,
  useGanadores
} from './GanadoresContext';

jest.mock('../services/api', () => ({
  apiRequest: jest.fn(),
  mensajeErrorConexion: jest.fn(() => 'Error de conexión')
}));

function PanelPrueba() {
  const { ganadores, registrarGanador } = useGanadores();

  return (
    <div>
      <output data-testid="lista-ganadores">
        {ganadores.length > 0
          ? ganadores.map((cliente) => cliente.nombre).join(', ')
          : 'Sin ganadores'}
      </output>

      <button
        type="button"
        onClick={() =>
          registrarGanador({
            id: 99,
            nombre: 'Cliente de prueba',
            consumos: 10,
            ganador: 1
          })
        }
      >
        Registrar ganador
      </button>
    </div>
  );
}

describe('GanadoresContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('carga los ganadores desde la API', async () => {
    apiRequest.mockResolvedValue([
      {
        id: 1,
        nombre: 'Ana de prueba',
        consumos: 10,
        ganador: 1,
        recompensa: '1/4 de pollo'
      }
    ]);

    render(
      <GanadoresProvider>
        <PanelPrueba />
      </GanadoresProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('lista-ganadores').textContent)
        .toContain('Ana de prueba');
    });

    expect(apiRequest.mock.calls[0][0]).toBe('clientes');
    expect(apiRequest.mock.calls[0][1].query).toEqual({ ganadores: 1 });
  });

  test('agrega al contexto un ganador recién registrado', () => {
    apiRequest.mockImplementation(() => new Promise(() => {}));

    render(
      <GanadoresProvider>
        <PanelPrueba />
      </GanadoresProvider>
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Registrar ganador' })
    );

    expect(screen.getByTestId('lista-ganadores').textContent)
      .toContain('Cliente de prueba');
  });
});