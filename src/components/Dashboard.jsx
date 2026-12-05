import { useEffect, useMemo, useState } from 'react';
import './Dashboard.css';
import StatCard from './StatCard';
import { apiRequest, mensajeErrorConexion } from '../services/api';

function obtenerFechaLima(fecha) {
  const partes = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'America/Lima'
  }).formatToParts(fecha);

  const valores = Object.fromEntries(
    partes.map(({ type, value }) => [type, value])
  );

  return `${valores.year}-${valores.month}-${valores.day}`;
}

function mostrarFecha(fecha) {
  if (!fecha) return '—';

  const [anio, mes, dia] = fecha.split('-');
  return `${dia}/${mes}/${anio}`;
}

function Dashboard() {
  const [soloPendientes, setSoloPendientes] = useState(false);
  const [reservas, setReservas] = useState([]);
  const [mesas, setMesas] = useState([]);
  const [totalClientes, setTotalClientes] = useState(0);
  const [ganadores, setGanadores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const ahora = new Date();
  const fechaISO = obtenerFechaLima(ahora);
  const fecha = new Intl.DateTimeFormat('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'America/Lima'
  }).format(ahora);

  useEffect(() => {
    const controlador = new AbortController();

    const cargarDashboard = async () => {
      setCargando(true);
      setError('');

      try {
        const [listaReservas, listaMesas, listaClientes] = await Promise.all([
          apiRequest('reservas', { signal: controlador.signal }),
          apiRequest('mesas', { signal: controlador.signal }),
          apiRequest('clientes', { signal: controlador.signal })
        ]);

        setReservas(listaReservas);
        setMesas(listaMesas);
        setTotalClientes(listaClientes.length);
        setGanadores(listaClientes.filter((cliente) => Number(cliente.ganador) === 1));
      } catch (fallo) {
        if (fallo.name !== 'AbortError') {
          setError(mensajeErrorConexion(fallo));
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    };

    cargarDashboard();

    return () => controlador.abort();
  }, [fechaISO]);

  useEffect(() => {
    let activo = true;
    let consultando = false;

    const cargarGanadores = async () => {
      if (consultando) return;
      consultando = true;
      try {
        const lista = await apiRequest('clientes', { query: { ganadores: 1 } });
        if (activo) setGanadores(lista);
      } catch (fallo) {
        if (activo && fallo.name !== 'AbortError') {
          setError(mensajeErrorConexion(fallo));
        }
      } finally {
        consultando = false;
      }
    };

    cargarGanadores();
    const intervalo = window.setInterval(cargarGanadores, 15000);
    return () => {
      activo = false;
      window.clearInterval(intervalo);
    };
  }, []);
  const reservasVisibles = useMemo(
    () =>
      soloPendientes
        ? reservas.filter((reserva) => reserva.estado === 'pendiente')
        : reservas,
    [reservas, soloPendientes]
  );

  const { mesasLibres, mesasOcupadas } = useMemo(
    () =>
      mesas.reduce(
        (conteo, mesa) => {
          if (mesa.estado === 'disponible') conteo.mesasLibres += 1;
          if (mesa.estado === 'ocupada') conteo.mesasOcupadas += 1;
          return conteo;
        },
        { mesasLibres: 0, mesasOcupadas: 0 }
      ),
    [mesas]
  );

  return (
    <div className="pagina-dashboard">
      <header className="encabezado-dashboard">
        <div>
          <span className="sobrelinea">Brasa Perú · Operaciones</span>
          <h1>Resumen del restaurante</h1>
          <p>Reservas, mesas y actividad del turno.</p>
        </div>

        <div className="fecha-dashboard">
          <i className="bi bi-calendar3" aria-hidden="true" />
          <time dateTime={fechaISO}>{fecha}</time>
        </div>
      </header>

      {error && (
        <p className="error-dashboard" role="alert">
          {error}
        </p>
      )}

      {ganadores.length > 0 && (
        <section
          className="panel-ganadores-dashboard"
          aria-labelledby="titulo-ganadores"
          aria-live="polite"
        >
          <div className="encabezado-ganadores-dashboard">
            <span className="sobrelinea">Programa de fidelidad</span>
            <h2 id="titulo-ganadores">¡Ganador(a) de recompensa!</h2>
            <p>Este cliente ya completó 10 consumos cobrados.</p>
          </div>
          <ul className="lista-ganadores-dashboard">
            {ganadores.map((cliente) => (
              <li key={cliente.id}>
                <div>
                  <strong>{cliente.nombre}</strong>
                  <span>{cliente.telefono} · {cliente.correo}</span>
                </div>
                <div className="datos-premio-dashboard">
                  <span>{cliente.consumos} consumos</span>
                  <strong>{cliente.recompensa || 'Recompensa pendiente de asignar'}</strong>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section
        className="estadisticas-dashboard"
        aria-label="Indicadores del restaurante"
      >
        <StatCard
          etiqueta="Reservas registradas"
          valor={cargando ? '—' : reservas.length}
          detalle="Todas las fechas"
          icono="bi-calendar-event"
          tono="rojo"
        />
        <StatCard
          etiqueta="Clientes"
          valor={cargando ? '—' : totalClientes}
          detalle="Registrados en el sistema"
          icono="bi-people"
          tono="amarillo"
        />
        <StatCard
          etiqueta="Mesas libres"
          valor={cargando ? '—' : mesasLibres}
          detalle="Listas para recibir clientes"
          icono="bi-cup-hot"
          tono="verde"
        />
        <StatCard
          etiqueta="Mesas ocupadas"
          valor={cargando ? '—' : mesasOcupadas}
          detalle="En atención"
          icono="bi-person-check"
          tono="oscuro"
        />
      </section>

      <div className="contenido-dashboard">
        <section
          className="panel-dashboard panel-reservas"
          aria-labelledby="titulo-reservas"
        >
          <div className="cabecera-panel">
            <div>
              <span className="sobrelinea">Agenda</span>
              <h2 id="titulo-reservas">Todas las reservas</h2>
            </div>

            <div className="acciones-reservas">
              <span className="contador-reservas">
                {reservasVisibles.length}{' '}
                {reservasVisibles.length === 1 ? 'reserva' : 'reservas'}
              </span>

              <button
                type="button"
                className="boton-texto"
                onClick={() => setSoloPendientes((actual) => !actual)}
                aria-pressed={soloPendientes}
              >
                {soloPendientes
                  ? 'Ver todas las reservas'
                  : 'Ver pendientes'}
              </button>
            </div>
          </div>

          <div className="tabla-dashboard-scroll">
            <table className="tabla-dashboard">
              <thead>
                <tr>
                  <th scope="col">Fecha</th>
                  <th scope="col">Hora</th>
                  <th scope="col">Cliente</th>
                  <th scope="col">Personas</th>
                  <th scope="col">Mesa</th>
                  <th scope="col">Estado</th>
                </tr>
              </thead>

              <tbody>
                {reservasVisibles.map((reserva) => (
                  <tr key={reserva.id}>
                    <td>{mostrarFecha(reserva.fecha)}</td>
                    <td>{reserva.hora}</td>
                    <td className="nombre-cliente">{reserva.cliente}</td>
                    <td>{reserva.personas}</td>
                    <td>{reserva.mesa}</td>
                    <td>
                      <span
                        className={`estado-reserva ${
                          reserva.estado === 'pendiente'
                            ? 'estado-reserva--pendiente'
                            : reserva.estado === 'cancelada'
                              ? 'estado-reserva--cancelada'
                              : 'estado-reserva--mesa'
                        }`}
                      >
                        {reserva.estado}
                      </span>
                    </td>
                  </tr>
                ))}

                {!cargando && reservasVisibles.length === 0 && (
                  <tr>
                    <td className="tabla-vacia" colSpan="6">
                      {soloPendientes
                        ? 'No hay reservas pendientes.'
                        : 'No hay reservas registradas.'}
                    </td>
                  </tr>
                )}

                {cargando && (
                  <tr>
                    <td className="tabla-vacia" colSpan="6">
                      Consultando la base de datos…
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="columna-dashboard">
          <section
            className="panel-dashboard panel-mesas"
            aria-labelledby="titulo-mesas"
          >
            <div className="cabecera-panel">
              <div>
                <span className="sobrelinea">Sala</span>
                <h2 id="titulo-mesas">Estado de mesas</h2>
              </div>
            </div>

            <div className="leyenda-mesas" aria-label="Estados de las mesas">
              <span>
                <i className="leyenda-punto leyenda-punto--disponible" />
                Disponible
              </span>
              <span>
                <i className="leyenda-punto leyenda-punto--ocupada" />
                Ocupada
              </span>
              <span>
                <i className="leyenda-punto leyenda-punto--reservada" />
                Reservada
              </span>
            </div>

            <div
              className="cuadricula-mesas"
              role="list"
              aria-label="Estado de las mesas"
            >
              {mesas.map((mesa) => (
                <div
                  key={mesa.id}
                  role="listitem"
                  aria-label={`Mesa ${mesa.numero}: ${mesa.estado}`}
                  className={`mesa-dashboard mesa-dashboard--${mesa.estado}`}
                >
                  <span>M{mesa.numero}</span>
                  <i
                    className={`bi ${
                      mesa.estado === 'disponible'
                        ? 'bi-check2'
                        : mesa.estado === 'ocupada'
                          ? 'bi-person-fill'
                          : 'bi-clock'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              ))}

              {!cargando && mesas.length === 0 && (
                <p>No hay mesas registradas.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;