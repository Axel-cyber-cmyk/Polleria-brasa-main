import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import './Clientes.css';
import { apiRequest, mensajeErrorConexion } from '../services/api';

const CLIENTE_VACIO = {
  nombre: '',
  correo: '',
  telefono: '',
  recompensa: ''
};

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [clienteEditando, setClienteEditando] = useState(null);
  const [formulario, setFormulario] = useState(CLIENTE_VACIO);
  const [guardando, setGuardando] = useState(false);
  const [errorEdicion, setErrorEdicion] = useState('');
  const [registrandoConsumo, setRegistrandoConsumo] = useState(null);
  const [mensajeConsumo, setMensajeConsumo] = useState('');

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

  const textoBuscado = busqueda.trim().toLowerCase();
  const clientesVisibles = useMemo(
    () => clientes.filter((cliente) =>
      `${cliente.nombre} ${cliente.correo} ${cliente.telefono}`
        .toLowerCase()
        .includes(textoBuscado)
    ),
    [clientes, textoBuscado]
  );

  const abrirEdicion = (cliente) => {
    setClienteEditando(cliente);
    setFormulario({
      nombre: cliente.nombre ?? '',
      correo: cliente.correo ?? '',
      telefono: cliente.telefono ?? '',
      recompensa: cliente.recompensa ?? ''
    });
    setErrorEdicion('');
  };

  const cerrarEdicion = () => {
    if (guardando) return;
    setClienteEditando(null);
    setFormulario(CLIENTE_VACIO);
    setErrorEdicion('');
  };

  const cambiarCampo = (evento) => {
    const { name, value } = evento.target;
    setFormulario((actual) => ({ ...actual, [name]: value }));
  };

  const registrarConsumo = async (cliente) => {
    const confirmar = window.confirm(
      'Confirma que la venta de ' + cliente.nombre + ' ya fue cobrada.'
    );
    if (!confirmar) return;

    setRegistrandoConsumo(cliente.id);
    setMensajeConsumo('');
    setError('');
    try {
      const resultado = await apiRequest('consumos', {
        method: 'POST',
        data: { cliente_id: Number(cliente.id) }
      });

      setClientes((actuales) => actuales.map((actual) =>
        actual.id === cliente.id
          ? {
              ...actual,
              consumos: resultado.consumos,
              ganador: resultado.ganador,
              recompensa: resultado.recompensa ?? actual.recompensa
            }
          : actual
      ));

      setMensajeConsumo(
        resultado.nuevoGanador
          ? '¡' + cliente.nombre + ' llegó a 10 consumos y ganó la recompensa!'
          : 'Consumo cobrado registrado para ' + cliente.nombre + ': '
            + resultado.consumos + '/10.'
      );
    } catch (fallo) {
      setError(mensajeErrorConexion(fallo));
    } finally {
      setRegistrandoConsumo(null);
    }
  };
  const guardarCliente = async (evento) => {
    evento.preventDefault();
    if (!clienteEditando) return;

    setGuardando(true);
    setErrorEdicion('');
    const datos = {
      nombre: formulario.nombre.trim(),
      correo: formulario.correo.trim(),
      telefono: formulario.telefono.trim(),
      recompensa: formulario.recompensa.trim()
    };

    try {
      const actualizado = await apiRequest('clientes', {
        method: 'PUT',
        id: clienteEditando.id,
        data: datos
      });
      setClientes((actuales) => actuales.map((cliente) =>
        cliente.id === clienteEditando.id
          ? { ...cliente, ...actualizado }
          : cliente
      ));
      setClienteEditando(null);
      setFormulario(CLIENTE_VACIO);
    } catch (fallo) {
      setErrorEdicion(mensajeErrorConexion(fallo));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="pagina-clientes">
      <section className="titulo-clientes">
        <div>
          <h1>Clientes</h1>
          <p>Personas registradas al solicitar una reserva</p>
        </div>
        <Link className="boton-nuevo-pedido" to="/reserva">Agregar cliente</Link>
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
        {mensajeConsumo && <p className="mensaje-consumo-cliente" role="status">{mensajeConsumo}</p>}

        <div className="contenedor-tabla-clientes">
          <table className="tabla-clientes">
            <thead>
              <tr>
                <th scope="col">N°</th>
                <th scope="col">Nombre</th>
                <th scope="col">Correo</th>
                <th scope="col">Teléfono</th>
                <th scope="col">Consumos</th>
                <th scope="col">Ganador(a)</th>
                <th scope="col">Recompensa</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientesVisibles.map((cliente) => (
                <tr key={cliente.id}>
                  <td>{cliente.id}</td>
                  <td>{cliente.nombre}</td>
                  <td>{cliente.correo}</td>
                  <td>{cliente.telefono}</td>
                  <td>{Number(cliente.consumos ?? 0)}/10</td>
                  <td>{Number(cliente.ganador) === 1 ? 'Sí' : 'No'}</td>
                  <td>{cliente.recompensa || 'Sin recompensa'}</td>
                  <td>
                    <div className="acciones-cliente">
                      <button
                        className="boton-editar-cliente"
                        type="button"
                        onClick={() => abrirEdicion(cliente)}
                      >
                        Editar
                      </button>
                      <button
                        className="boton-consumo-cliente"
                        type="button"
                        onClick={() => registrarConsumo(cliente)}
                        disabled={registrandoConsumo === cliente.id}
                      >
                        {registrandoConsumo === cliente.id ? 'Registrando…' : 'Registrar consumo'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!cargando && clientesVisibles.length === 0 && (
                <tr>
                  <td colSpan="8">No hay clientes que coincidan con la búsqueda.</td>
                </tr>
              )}
              {cargando && (
                <tr><td colSpan="8">Consultando la base de datos…</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {clienteEditando && (
        <div
          className="modal-cliente-fondo"
          onMouseDown={(evento) => {
            if (evento.target === evento.currentTarget) cerrarEdicion();
          }}
        >
          <section
            className="modal-cliente"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-editar-cliente"
          >
            <div className="modal-cliente-cabecera">
              <div>
                <h2 id="titulo-editar-cliente">Editar cliente</h2>
                <p>Actualiza sus datos de contacto y recompensa.</p>
              </div>
              <button
                className="modal-cliente-cerrar"
                type="button"
                onClick={cerrarEdicion}
                aria-label="Cerrar"
                disabled={guardando}
              >
                ×
              </button>
            </div>

            {errorEdicion && (
              <p className="error-reservas" role="alert">{errorEdicion}</p>
            )}

            <form className="formulario-editar-cliente" onSubmit={guardarCliente}>
              <label htmlFor="cliente-nombre">Nombre completo</label>
              <input
                id="cliente-nombre"
                name="nombre"
                value={formulario.nombre}
                onChange={cambiarCampo}
                maxLength="120"
                required
              />

              <label htmlFor="cliente-correo">Correo</label>
              <input
                id="cliente-correo"
                name="correo"
                type="email"
                value={formulario.correo}
                onChange={cambiarCampo}
                maxLength="190"
                required
              />

              <label htmlFor="cliente-telefono">Teléfono</label>
              <input
                id="cliente-telefono"
                name="telefono"
                type="tel"
                value={formulario.telefono}
                onChange={cambiarCampo}
                maxLength="24"
                required
              />

              <label>Ganador(a)</label>
              <div className="estado-ganador-edicion">
                {Number(clienteEditando.ganador) === 1
                  ? 'Sí — llegó a 10 consumos'
                  : 'No — ' + (clienteEditando.consumos ?? 0) + '/10 consumos'}
              </div>

              <label htmlFor="cliente-recompensa">Recompensa</label>
              <input
                id="cliente-recompensa"
                name="recompensa"
                type="text"
                placeholder="Ej. Combo familiar"
                value={formulario.recompensa}
                onChange={cambiarCampo}
                maxLength="150"
              />

              <div className="acciones-editar-cliente">
                <button
                  className="boton-cancelar-cliente"
                  type="button"
                  onClick={cerrarEdicion}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  className="boton-guardar-cliente"
                  type="submit"
                  disabled={guardando}
                >
                  {guardando ? 'Guardando…' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default Clientes;
