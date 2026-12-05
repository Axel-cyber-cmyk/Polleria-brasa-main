
import { useNavigate } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './MenuEmpleado.css';

function MenuEmpleado({ children, paginaActiva, cambiarPagina }) {

  const navegar = useNavigate();

  // Opciones del menú
  const opcionesMenu = [
    {
      nombre: 'Dashboard',
      pagina: 'dashboard',
      icono: 'bi bi-house-door'
    },
    {
      nombre: 'Reservas',
      pagina: 'reservas',
      icono: 'bi bi-clipboard-check'
    },
    {
      nombre: 'Mesas',
      pagina: 'mesas',
      icono: 'bi bi-cup-hot'
    },
    {
      nombre: 'Clientes',
      pagina: 'clientes',
      icono: 'bi bi-people'
    },
    {
      nombre: 'Carta',
      pagina: 'carta',
      icono: 'bi bi-journal-text'
    },
    {
  nombre: 'Economía',
  pagina: 'economia',
  icono: 'bi bi-cash-coin'
}

    
  ];

  return (
    <div className="menu-empleado">

      {/* ENCABEZADO SUPERIOR */}
      <header className="encabezado-empleado">

        <div className="identidad-restaurante">
          <img
            src="/img/logo.webp"
            alt="Logo BRASA PERÚ"
            className="logo-empleado"
          />
        </div>

        {/* FOTO DEL PERFIL */}
        <div className="usuario-empleado">
          <img
            src="/img/icon-perfil.webp"
            alt="Perfil del empleado"
            className="foto-empleado"
          />

          <span className="flecha-usuario">&gt;</span>
        </div>

      </header>

      {/* CUERPO PRINCIPAL */}
      <div className="cuerpo-empleado">

        {/* BARRA LATERAL */}
        <aside className="barra-lateral">

          <nav className="menu-navegacion">

            {opcionesMenu.map((opcion) => (

              <a
                key={opcion.pagina}
                href={`#${opcion.pagina}`}
                className={`enlace-menu ${
                  paginaActiva === opcion.pagina ? 'activo' : ''
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  cambiarPagina(opcion.pagina);
                }}
              >

                <i className={`${opcion.icono} icono-menu`}></i>

                <span>{opcion.nombre}</span>

              </a>

            ))}

          </nav>

          {/* CERRAR SESIÓN */}
          <div className="cerrar-sesion">

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navegar('/');
              }}
            >

              <i className="bi bi-box-arrow-left icono-menu"></i>

              <span>Cerrar sesión</span>

            </a>

          </div>

        </aside>

        {/* CONTENIDO DE CADA PÁGINA */}
        <main className="contenido-empleado">
          {children}
        </main>

      </div>

    </div>
  );
}

export default MenuEmpleado;
