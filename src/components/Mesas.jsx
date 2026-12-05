import { useEffect, useState } from 'react';
import './Mesas.css';
import { apiRequest, mensajeErrorConexion } from '../services/api';

function Mesas() {
  const [mesas, setMesas] = useState([]);
  const [menuAbierto, setMenuAbierto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controlador = new AbortController();
    apiRequest('mesas', { signal: controlador.signal })
      .then(setMesas)
      .catch((fallo) => {
        if (fallo.name !== 'AbortError') setError(mensajeErrorConexion(fallo));
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCargando(false);
      });
    return () => controlador.abort();
  }, []);

  const cambiarEstado = async (mesa, nuevoEstado) => {
    setActualizando(mesa.id);
    setError('');
    try {
      await apiRequest('mesas', {
        method: 'PUT',
        id: mesa.id,
        data: { estado: nuevoEstado }
      });
      setMesas((actuales) => actuales.map((item) =>
        item.id === mesa.id ? { ...item, estado: nuevoEstado } : item
      ));
      setMenuAbierto(null);
    } catch (fallo) {
      setError(mensajeErrorConexion(fallo));
    } finally {
      setActualizando(null);
    }
  };

  const etiquetaEstado = (estado) => estado.charAt(0).toUpperCase() + estado.slice(1);

  return (
    <div className="pagina-mesas">
      <section className="encabezado-mesas">
        <h1>Mesas</h1>
        <p>El estado se guarda en la base de datos.</p>
      </section>

      {error && <p className="error-mesas" role="alert">{error}</p>}
      {cargando && <p className="estado-carga-mesas" role="status">Consultando la base de datos…</p>}

      {!cargando && (
        <section className="contenedor-mesas" aria-label="Estado de las mesas">
          {mesas.map((mesa) => (
            <div className="tarjeta-mesa" key={mesa.id}>
              <button
                className="opciones-mesa"
                type="button"
                title={`Cambiar estado de la mesa ${mesa.numero}`}
                aria-expanded={menuAbierto === mesa.id}
                onClick={() => setMenuAbierto(menuAbierto === mesa.id ? null : mesa.id)}
                disabled={actualizando === mesa.id}
              >
                ⋮
              </button>

              {menuAbierto === mesa.id && (
                <div className="menu-estados-mesa">
                  {['disponible', 'reservada', 'ocupada'].map((estado) => (
                    <button key={estado} type="button" onClick={() => cambiarEstado(mesa, estado)}>
                      <span className={`punto-${estado}`} aria-hidden="true" />
                      {etiquetaEstado(estado)}
                    </button>
                  ))}
                </div>
              )}

              <div className="icono-mesa">
                <svg viewBox="0 0 40 40" width="35" height="35" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M8 11 H32 V16 H8 Z" />
                  <path d="M13 16 L10 29" />
                  <path d="M27 16 L30 29" />
                </svg>
              </div>

              <h3>Mesa {mesa.numero}</h3>
              <span className={`estado-mesa ${mesa.estado}`}>{etiquetaEstado(mesa.estado)}</span>
            </div>
          ))}
          {!mesas.length && <p>No hay mesas en la base de datos.</p>}
        </section>
      )}
    </div>
  );
}

export default Mesas;
