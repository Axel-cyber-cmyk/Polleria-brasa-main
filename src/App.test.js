import { render, screen } from '@testing-library/react';
import App from './App';
import { apiRequest } from './services/api';

jest.mock('./services/api', () => ({
  apiRequest: jest.fn(),
  mensajeErrorConexion: (error) => error.message
}));

beforeEach(() => {
  apiRequest.mockResolvedValue([]);
  window.history.replaceState({}, 'Test route', '/');
});

test('renders the public home page', async () => {
  render(<App />);

  expect(
    await screen.findByRole('heading', { name: 'Platos Favoritos' })
  ).toBeInTheDocument();
});

test('loads the menu page on its route', async () => {
  window.history.replaceState({}, 'Test route', '/carta');
  render(<App />);

  expect(
    await screen.findByText('No hay platos publicados en la base de datos.')
  ).toBeInTheDocument();
});

test('loads the operations dashboard on an admin route', async () => {
  window.history.replaceState({}, 'Test route', '/admin');
  render(<App />);

  expect(
    await screen.findByRole('heading', { name: 'Resumen del restaurante' })
  ).toBeInTheDocument();
});
