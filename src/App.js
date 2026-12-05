
import { lazy, Suspense } from 'react';
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useLocation
} from 'react-router';

// COMPONENTES PUBLICOS
import Navegacion from './components/Navegacion';
import Inicio from './components/Inicio';
import Footer from './components/Footer';

const Carta = lazy(() => import('./components/Carta'));
const Reserva = lazy(() => import('./components/Reserva'));
const PanelEmpleado = lazy(() => import('./components/PanelEmpleado'));

// CONTENIDO PRINCIPAL DE LA APLICACION
function ContenidoApp() {

  const ubicacion = useLocation();

  // IDENTIFICAR SI ESTAMOS EN EL PANEL DEL EMPLEADO
  const esAdmin = ubicacion.pathname.startsWith('/admin');

  return (
    <>

      {/* NAVEGACION PUBLICA */}
      {!esAdmin && <Navegacion />}

      <Suspense fallback={<p role="status">Cargando página…</p>}>
        <Routes>
          {/* PAGINAS PUBLICAS */}
          <Route path="/" element={<Inicio />} />
          <Route path="/carta" element={<Carta />} />
          <Route path="/reserva" element={<Reserva />} />

          {/* PANEL DEL EMPLEADO */}
          <Route path="/admin/*" element={<PanelEmpleado />} />
        </Routes>
      </Suspense>

      {/* FOOTER PUBLICO */}
      {!esAdmin && <Footer />}

    </>
  );
}


// APLICACION PRINCIPAL
function App() {

  return (
    <Router>
      <ContenidoApp />
    </Router>
  );
}

export default App;
