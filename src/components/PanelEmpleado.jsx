import { lazy, Suspense } from 'react';
import { useLocation, useNavigate } from 'react-router';
import MenuEmpleado from './MenuEmpleado';

const Dashboard = lazy(() => import('./Dashboard'));
const Reservas = lazy(() => import('./Reservas'));
const Mesas = lazy(() => import('./Mesas'));
const Clientes = lazy(() => import('./Clientes'));
const CartaEmpleado = lazy(() => import('./Carta_empleado'));
const Economia = lazy(() => import('./Economia'));

const RUTAS = {
  dashboard: '/admin',
  reservas: '/admin/reservas',
  mesas: '/admin/mesas',
  clientes: '/admin/clientes',
  carta: '/admin/carta',
  economia: '/admin/economia'
};

const PAGINAS_ACTIVAS = {
  '/admin': 'dashboard',
  '/admin/reservas': 'reservas',
  '/admin/mesas': 'mesas',
  '/admin/clientes': 'clientes',
  '/admin/carta': 'carta',
  '/admin/economia': 'economia'
};

export default function PanelEmpleado() {
  const navegar = useNavigate();
  const ubicacion = useLocation();

  const cambiarPagina = (pagina) => {
    navegar(RUTAS[pagina] || RUTAS.dashboard);
  };

  const paginas = {
    '/admin': <Dashboard cambiarPagina={cambiarPagina} />,
    '/admin/reservas': <Reservas />,
    '/admin/mesas': <Mesas />,
    '/admin/clientes': <Clientes />,
    '/admin/carta': <CartaEmpleado />,
    '/admin/economia': <Economia />
  };

  return (
    <MenuEmpleado
      cambiarPagina={cambiarPagina}
      paginaActiva={PAGINAS_ACTIVAS[ubicacion.pathname] || 'dashboard'}
    >
      <Suspense fallback={<p role="status">Cargando sección…</p>}>
        {paginas[ubicacion.pathname] || paginas['/admin']}
      </Suspense>
    </MenuEmpleado>
  );
}
