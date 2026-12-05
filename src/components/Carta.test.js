import { fireEvent, render, screen } from '@testing-library/react';
import Carta from './Carta';
import { apiRequest } from '../services/api';

jest.mock('../services/api', () => ({
  apiRequest: jest.fn(),
  mensajeErrorConexion: (error) => error.message,
}));

beforeEach(() => {
  apiRequest.mockResolvedValue([
    {
      id: 1,
      nombre: '1/4 Pollo',
      descripcion: 'Con papas y ensalada',
      categoria: 'Pollos',
      precio: 18,
      imagen: '/img/pollo.webp',
    },
    {
      id: 2,
      nombre: 'Chicha Morada',
      descripcion: 'Jarra de 1 litro',
      categoria: 'Bebidas',
      precio: 12,
      imagen: '/img/chicha.webp',
    },
  ]);
});

test('filtra los productos por categoría', async () => {
  render(<Carta />);

  expect(
    await screen.findByRole('heading', { name: '1/4 Pollo' })
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Bebidas' }));

  expect(
    await screen.findByRole('heading', { name: 'Chicha Morada' })
  ).toBeInTheDocument();

  expect(
    screen.queryByRole('heading', { name: '1/4 Pollo' })
  ).not.toBeInTheDocument();
});

test('filters products by a trimmed, case-insensitive search', async () => {
  render(<Carta />);

  await screen.findByRole('heading', { name: '1/4 Pollo' });
  fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar platos' }), {
    target: { value: '  CHICHA  ' }
  });

  expect(
    await screen.findByRole('heading', { name: 'Chicha Morada' })
  ).toBeInTheDocument();
  expect(
    screen.queryByRole('heading', { name: '1/4 Pollo' })
  ).not.toBeInTheDocument();
});
