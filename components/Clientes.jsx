import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './Clientes.css';
import { apiRequest, mensajeErrorConexion } from '../services/api';

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controlador = new AbortController();
    apiRequest('clientes', { signal: controlador.signal })
      .then(setClientes)
      .catch((fallo) => {
        if (fallo.name !== 'AbortError') setError(mensajeErrorConexion(fallo));
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCargando(false);
      });
    return () => controlador.abort();
  }, []);

  const clientesVisibles = clientes.filter((cliente) =>
    `${cliente.nombre} ${cliente.correo} ${cliente.telefono}`
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase())
  );

  const mostrarFecha = (fecha) => {
    if (!fecha) return 'Sin reservas';
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
  };

  return (
    <div className="pagina-clientes">
      <section className="titulo-clientes">
        <div>
          <h1>Clientes</h1>
          <p>Personas registradas al solicitar una reserva</p>
        </div>
        <Link className="boton-nuevo-pedido" to="/reserva">Crear reserva</Link>
      </section>

      <section className="seccion-clientes" aria-label="Clientes registrados">
        <div className="buscador-clientes">
          <input
            type="search"
            aria-label="Buscar cliente por nombre, correo o teléfono"
            placeholder="Buscar cliente…"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
          />
        </div>

        {error && <p className="error-reservas" role="alert">{error}</p>}

        <div className="contenedor-tabla-clientes">
          <table className="tabla-clientes">
            <thead>
              <tr>
                <th scope="col">N°</th>
                <th scope="col">Nombre</th>
                <th scope="col">Correo</th>
                <th scope="col">Teléfono</th>
                <th scope="col">Reservas</th>
                <th scope="col">Última reserva</th>
              </tr>
            </thead>
            <tbody>
              {clientesVisibles.map((cliente) => (
                <tr key={cliente.id}>
                  <td>{cliente.id}</td>
                  <td>{cliente.nombre}</td>
                  <td>{cliente.correo}</td>
                  <td>{cliente.telefono}</td>
                  <td>{cliente.total_reservas}</td>
                  <td>{mostrarFecha(cliente.ultima_reserva)}</td>
                </tr>
              ))}
              {!cargando && clientesVisibles.length === 0 && (
                <tr><td colSpan="6">No hay clientes que coincidan con la búsqueda.</td></tr>
              )}
              {cargando && <tr><td colSpan="6">Consultando la base de datos…</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Clientes;
