import { useEffect, useMemo, useState } from 'react';
import './Reservas.css';
import { apiRequest, mensajeErrorConexion } from '../services/api';

function Reservas() {
  const [reservas, setReservas] = useState([]);
  const [mesas, setMesas] = useState([]);
  const [fechaFiltro, setFechaFiltro] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [mostrarPopup, setMostrarPopup] = useState(false);
  const [tipoPopup, setTipoPopup] = useState('');
  const [reservaSeleccionada, setReservaSeleccionada] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const [datosEdicion, setDatosEdicion] = useState({
    cliente: '', fecha: '', hora: '', personas: 1, mesaId: '', estado: 'pendiente'
  });

  useEffect(() => {
    const controlador = new AbortController();
    const cargarReservas = async () => {
      setCargando(true);
      setError('');
      try {
        const [listaReservas, listaMesas] = await Promise.all([
          apiRequest('reservas', {
            query: { fecha: fechaFiltro, estado: estadoFiltro === 'todos' ? '' : estadoFiltro },
            signal: controlador.signal
          }),
          apiRequest('mesas', { signal: controlador.signal })
        ]);
        setReservas(listaReservas);
        setMesas(listaMesas);
      } catch (fallo) {
        if (fallo.name !== 'AbortError') setError(mensajeErrorConexion(fallo));
      } finally {
        if (!controlador.signal.aborted) setCargando(false);
      }
    };

    cargarReservas();
    return () => controlador.abort();
  }, [fechaFiltro, estadoFiltro, version]);

  const textoBuscado = busqueda.trim().toLowerCase();
  const reservasVisibles = useMemo(
    () => reservas.filter((reserva) =>
      reserva.cliente.toLowerCase().includes(textoBuscado)
    ),
    [reservas, textoBuscado]
  );

  const abrirEditar = (reserva) => {
    setReservaSeleccionada(reserva);
    setDatosEdicion({
      cliente: reserva.cliente,
      fecha: reserva.fecha,
      hora: reserva.hora,
      personas: reserva.personas,
      mesaId: String(reserva.mesa_id),
      estado: reserva.estado
    });
    setError('');
    setTipoPopup('editar');
    setMostrarPopup(true);
  };

  const abrirEliminar = (reserva) => {
    setReservaSeleccionada(reserva);
    setError('');
    setTipoPopup('eliminar');
    setMostrarPopup(true);
  };

  const cambiarDato = (evento) => {
    const { name, value } = evento.target;
    setDatosEdicion((actual) => ({ ...actual, [name]: value }));
  };

  const guardarCambios = async (evento) => {
    evento.preventDefault();
    setGuardando(true);
    setError('');
    try {
      await apiRequest('reservas', {
        method: 'PUT',
        id: reservaSeleccionada.id,
        data: { ...datosEdicion, personas: Number(datosEdicion.personas), mesaId: Number(datosEdicion.mesaId) }
      });
      setMostrarPopup(false);
      setReservaSeleccionada(null);
      setVersion((actual) => actual + 1);
    } catch (fallo) {
      setError(mensajeErrorConexion(fallo));
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminar = async () => {
    setGuardando(true);
    setError('');
    try {
      await apiRequest('reservas', { method: 'DELETE', id: reservaSeleccionada.id });
      setMostrarPopup(false);
      setReservaSeleccionada(null);
      setVersion((actual) => actual + 1);
    } catch (fallo) {
      setError(mensajeErrorConexion(fallo));
    } finally {
      setGuardando(false);
    }
  };

  const cerrarPopup = () => {
    setMostrarPopup(false);
    setReservaSeleccionada(null);
    setError('');
  };

  const mostrarFecha = (fecha) => {
    if (!fecha) return '—';
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
  };

  const etiquetaEstado = (estado) => ({
    confirmada: 'Confirmada',
    pendiente: 'Pendiente',
    cancelada: 'Cancelada'
  }[estado] || estado);

  return (
    <div className="pagina-reservas">
      <section className="titulo-reservas">
        <h1>Reservas</h1>
        <p>Administra las reservas guardadas en MySQL</p>
      </section>

      <section className="filtros-reservas" aria-label="Filtros de reservas">
        <div className="filtro-fecha">
          <input aria-label="Filtrar por fecha" type="date" value={fechaFiltro} onChange={(evento) => setFechaFiltro(evento.target.value)} />
        </div>
        <div className="filtro-estado">
          <select aria-label="Filtrar por estado" value={estadoFiltro} onChange={(evento) => setEstadoFiltro(evento.target.value)}>
            <option value="todos">Todos los estados</option>
            <option value="confirmada">Confirmada</option>
            <option value="pendiente">Pendiente</option>
            <option value="cancelada">Cancelada</option>
          </select>
        </div>
        <div className="filtro-busqueda">
          <input aria-label="Buscar cliente" type="search" placeholder="Buscar cliente…" value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} />
        </div>
      </section>

      {error && !mostrarPopup && <p className="error-reservas" role="alert">{error}</p>}

      <section className="tarjeta-tabla-reservas" aria-label="Reservas registradas">
        <div className="tabla-desplazable">
          <table>
            <thead>
              <tr>
                <th scope="col">N°</th><th scope="col">Cliente</th><th scope="col">Fecha</th>
                <th scope="col">Hora</th><th scope="col">Personas</th><th scope="col">Mesa</th>
                <th scope="col">Estado</th><th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {reservasVisibles.map((reserva) => (
                <tr key={reserva.id}>
                  <td>{reserva.id}</td>
                  <td>{reserva.cliente}</td>
                  <td>{mostrarFecha(reserva.fecha)}</td>
                  <td>{reserva.hora}</td>
                  <td>{reserva.personas}</td>
                  <td>{reserva.mesa}</td>
                  <td><span className={`estado-reserva ${reserva.estado}`}>{etiquetaEstado(reserva.estado)}</span></td>
                  <td className="acciones-reserva">
                    <button className="boton-editar" type="button" onClick={() => abrirEditar(reserva)}>Editar</button>
                    <button className="boton-eliminar" type="button" onClick={() => abrirEliminar(reserva)}>Eliminar</button>
                  </td>
                </tr>
              ))}
              {!cargando && reservasVisibles.length === 0 && (
                <tr><td colSpan="8" className="sin-reservas">No hay reservas con esos filtros.</td></tr>
              )}
              {cargando && <tr><td colSpan="8" className="sin-reservas">Consultando la base de datos…</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {mostrarPopup && tipoPopup === 'editar' && (
        <div className="fondo-popup" onClick={cerrarPopup}>
          <div className="contenido-popup popup-editar" onClick={(evento) => evento.stopPropagation()}>
            <div className="encabezado-popup">
              <div className="icono-popup icono-editar"><i className="bi bi-pencil-square" aria-hidden="true" /></div>
              <h2>Editar reserva</h2>
              <p>Los cambios se guardarán en MySQL.</p>
            </div>
            {error && <p className="error-reservas" role="alert">{error}</p>}
            <form onSubmit={guardarCambios}>
              <div className="formulario-reserva">
                <div className="campo-popup campo-completo">
                  <label htmlFor="editar-reserva-cliente">Nombre del cliente</label>
                  <input id="editar-reserva-cliente" type="text" name="cliente" value={datosEdicion.cliente} onChange={cambiarDato} required />
                </div>
                <div className="campo-popup">
                  <label htmlFor="editar-reserva-fecha">Fecha</label>
                  <input id="editar-reserva-fecha" type="date" name="fecha" value={datosEdicion.fecha} onChange={cambiarDato} required />
                </div>
                <div className="campo-popup">
                  <label htmlFor="editar-reserva-hora">Hora</label>
                  <input id="editar-reserva-hora" type="time" name="hora" value={datosEdicion.hora} onChange={cambiarDato} required />
                </div>
                <div className="campo-popup">
                  <label htmlFor="editar-reserva-personas">Cantidad de personas</label>
                  <input id="editar-reserva-personas" type="number" name="personas" min="1" max="8" value={datosEdicion.personas} onChange={cambiarDato} required />
                </div>
                <div className="campo-popup">
                  <label htmlFor="editar-reserva-mesa">Mesa</label>
                  <select id="editar-reserva-mesa" name="mesaId" value={datosEdicion.mesaId} onChange={cambiarDato} required>
                    {mesas.map((mesa) => <option key={mesa.id} value={mesa.id}>Mesa {mesa.numero}</option>)}
                  </select>
                </div>
                <div className="campo-popup campo-completo">
                  <label htmlFor="editar-reserva-estado">Estado de la reserva</label>
                  <select id="editar-reserva-estado" name="estado" value={datosEdicion.estado} onChange={cambiarDato}>
                    <option value="pendiente">Pendiente</option>
                    <option value="confirmada">Confirmada</option>
                    <option value="cancelada">Cancelada</option>
                  </select>
                </div>
              </div>
              <div className="acciones-popup">
                <button type="button" className="boton-cancelar-popup" onClick={cerrarPopup}>Cancelar</button>
                <button type="submit" className="boton-guardar-popup" disabled={guardando}>
                  <i className="bi bi-check-lg" aria-hidden="true" /> {guardando ? 'Guardando…' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {mostrarPopup && tipoPopup === 'eliminar' && (
        <div className="fondo-popup" onClick={cerrarPopup}>
          <div className="contenido-popup popup-eliminar" onClick={(evento) => evento.stopPropagation()}>
            <div className="encabezado-popup">
              <div className="icono-popup icono-eliminar"><i className="bi bi-trash3" aria-hidden="true" /></div>
              <h2>¿Eliminar reserva?</h2>
              <p>Se eliminará la reserva de <strong>{reservaSeleccionada?.cliente}</strong>.</p>
            </div>
            {error && <p className="error-reservas" role="alert">{error}</p>}
            <div className="acciones-popup">
              <button type="button" className="boton-cancelar-popup" onClick={cerrarPopup}>Conservar</button>
              <button type="button" className="boton-guardar-popup boton-guardar-popup--eliminar" onClick={confirmarEliminar} disabled={guardando}>
                {guardando ? 'Eliminando…' : 'Eliminar reserva'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reservas;
