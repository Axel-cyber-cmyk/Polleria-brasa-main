import { useEffect, useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Reserva.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { apiRequest, mensajeErrorConexion } from '../services/api';

const FORMULARIO_VACIO = {
  nombre: '',
  correo: '',
  telefono: '',
  fecha: '',
  hora: '',
  mesaId: '',
  personas: '2'
};

export default function Reserva() {
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
  const [mesas, setMesas] = useState([]);
  const [reservaActual, setReservaActual] = useState(null);
  const [paso, setPaso] = useState('formulario');
  const [modoEdicion, setModoEdicion] = useState(false);
  const [cargandoMesas, setCargandoMesas] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [errorMesas, setErrorMesas] = useState('');

  useEffect(() => {
    if (!formulario.fecha || !formulario.hora) {
      setMesas([]);
      setErrorMesas('');
      return undefined;
    }

    const controlador = new AbortController();
    const cargarMesas = async () => {
      setCargandoMesas(true);
      setErrorMesas('');
      try {
        const disponibles = await apiRequest('mesas', {
          query: {
            fecha: formulario.fecha,
            hora: formulario.hora,
            exceptoReservaId: modoEdicion ? reservaActual?.id : undefined
          },
          signal: controlador.signal
        });
        setMesas(disponibles);
        setFormulario((actual) => ({
          ...actual,
          mesaId: disponibles.some((mesa) => String(mesa.id) === actual.mesaId)
            ? actual.mesaId
            : ''
        }));
      } catch (fallo) {
        if (fallo.name !== 'AbortError') setErrorMesas(mensajeErrorConexion(fallo));
      } finally {
        if (!controlador.signal.aborted) setCargandoMesas(false);
      }
    };

    cargarMesas();
    return () => controlador.abort();
  }, [formulario.fecha, formulario.hora, modoEdicion, reservaActual?.id]);

  const cambiarCampo = (evento) => {
    const { name, value } = evento.target;
    setFormulario((actual) => ({
      ...actual,
      [name]: value,
      ...(['fecha', 'hora'].includes(name) ? { mesaId: '' } : {})
    }));
    setError('');
  };

  const enviarReserva = async (evento) => {
    evento.preventDefault();
    setEnviando(true);
    setError('');
    const datos = {
      ...formulario,
      personas: Number(formulario.personas),
      mesaId: Number(formulario.mesaId),
      ...(modoEdicion ? { estado: reservaActual.estado } : {})
    };

    try {
      const guardada = await apiRequest('reservas', {
        method: modoEdicion ? 'PUT' : 'POST',
        id: modoEdicion ? reservaActual.id : undefined,
        data: datos
      });
      setReservaActual(guardada);
      setModoEdicion(false);
      setPaso('confirmacion');
    } catch (fallo) {
      setError(mensajeErrorConexion(fallo));
    } finally {
      setEnviando(false);
    }
  };

  const editarReserva = () => {
    if (!reservaActual) return;
    setFormulario({
      nombre: reservaActual.cliente,
      correo: reservaActual.correo,
      telefono: reservaActual.telefono,
      fecha: reservaActual.fecha,
      hora: reservaActual.hora,
      mesaId: String(reservaActual.mesa_id),
      personas: String(reservaActual.personas)
    });
    setModoEdicion(true);
    setPaso('formulario');
    setError('');
  };

  const cancelarEdicion = () => {
    if (modoEdicion && reservaActual) {
      setFormulario({
        nombre: reservaActual.cliente,
        correo: reservaActual.correo,
        telefono: reservaActual.telefono,
        fecha: reservaActual.fecha,
        hora: reservaActual.hora,
        mesaId: String(reservaActual.mesa_id),
        personas: String(reservaActual.personas)
      });
      setModoEdicion(false);
    } else {
      setFormulario(FORMULARIO_VACIO);
    }
    setError('');
  };

  const opcionesMesa = formulario.mesaId && !mesas.some((mesa) => String(mesa.id) === formulario.mesaId)
    ? [...mesas, { id: Number(formulario.mesaId), numero: reservaActual?.mesa?.replace('M', '') || formulario.mesaId }]
    : mesas;

  return (
    <main className="reserva-page">
      <header className="reserva-header">
        <h1><span>Reserva</span> tu mesa</h1>
        <div className="reserva-subrayado" />
        <p>Elige un horario y guarda tu reserva en línea.</p>
      </header>

      <div className="container-fluid reserva-contenido">
        <div className="row g-4">
          <section className="col-lg-7" aria-labelledby="titulo-formulario-reserva">
            <div className="reserva-form-card">
              <div className="reserva-form-titulo">
                <span className="reserva-icono-cabecera"><i className="bi bi-calendar3" aria-hidden="true" /></span>
                <h2 id="titulo-formulario-reserva">Datos de la reserva</h2>
              </div>

              {error && <p className="reserva-api-error" role="alert">{error}</p>}

              <form onSubmit={enviarReserva}>
                <label className="reserva-label" htmlFor="reserva-nombre">Nombre completo</label>
                <div className="reserva-campo">
                  <i className="bi bi-person" aria-hidden="true" />
                  <input className="form-control" id="reserva-nombre" name="nombre" type="text" maxLength="120" placeholder="Ingresa tu nombre completo" value={formulario.nombre} onChange={cambiarCampo} required />
                </div>

                <label className="reserva-label" htmlFor="reserva-correo">Correo electrónico</label>
                <div className="reserva-campo">
                  <i className="bi bi-envelope" aria-hidden="true" />
                  <input className="form-control" id="reserva-correo" name="correo" type="email" maxLength="190" placeholder="tucorreo@gmail.com" value={formulario.correo} onChange={cambiarCampo} required />
                </div>

                <label className="reserva-label" htmlFor="reserva-telefono">Teléfono</label>
                <div className="reserva-campo">
                  <i className="bi bi-telephone" aria-hidden="true" />
                  <input className="form-control" id="reserva-telefono" name="telefono" type="tel" maxLength="24" placeholder="Ingresa tu número de teléfono" value={formulario.telefono} onChange={cambiarCampo} required />
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="reserva-label" htmlFor="reserva-fecha">Fecha de reserva</label>
                    <div className="reserva-campo">
                      <i className="bi bi-calendar-event" aria-hidden="true" />
                      <input className="form-control" id="reserva-fecha" name="fecha" type="date" value={formulario.fecha} onChange={cambiarCampo} required />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <label className="reserva-label" htmlFor="reserva-hora">Elige tu horario</label>
                    <div className="reserva-campo">
                      <i className="bi bi-clock" aria-hidden="true" />
                      <select className="form-select" id="reserva-hora" name="hora" value={formulario.hora} onChange={cambiarCampo} required>
                        <option value="">Selecciona un horario</option>
                        {Array.from({ length: 11 }, (_, indice) => 12 + indice).map((hora) => (
                          <option key={hora} value={`${String(hora).padStart(2, '0')}:00`}>{String(hora).padStart(2, '0')}:00</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="row g-3 align-items-end">
                  <div className="col-md-5">
                    <label className="reserva-label" htmlFor="reserva-mesa">Elegir mesa</label>
                    <small className="reserva-ayuda">
                      {!formulario.fecha || !formulario.hora
                        ? 'Elige fecha y hora para consultar disponibilidad.'
                        : cargandoMesas
                          ? 'Consultando disponibilidad…'
                          : `${mesas.length} mesas disponibles para ese horario.`}
                    </small>
                    {errorMesas && <small className="reserva-api-error reserva-api-error--campo" role="alert">{errorMesas}</small>}
                    <div className="reserva-campo reserva-campo--compacto">
                      <i className="bi bi-cup-hot" aria-hidden="true" />
                      <select className="form-select" id="reserva-mesa" name="mesaId" value={formulario.mesaId} onChange={cambiarCampo} disabled={!formulario.fecha || !formulario.hora || cargandoMesas} required>
                        <option value="">Mesa</option>
                        {opcionesMesa.map((mesa) => (
                          <option key={mesa.id} value={mesa.id}>Mesa {mesa.numero}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="col-md-3">
                    <label className="reserva-label" htmlFor="reserva-personas">Número de personas</label>
                    <div className="reserva-campo reserva-campo--compacto">
                      <i className="bi bi-people" aria-hidden="true" />
                      <select className="form-select" id="reserva-personas" name="personas" value={formulario.personas} onChange={cambiarCampo}>
                        {Array.from({ length: 8 }, (_, indice) => indice + 1).map((cantidad) => (
                          <option key={cantidad} value={cantidad}>{cantidad}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <button className="btn reserva-confirmar" type="submit" disabled={enviando || cargandoMesas}>
                      {enviando ? 'Guardando…' : modoEdicion ? 'Guardar cambios' : 'Confirmar reserva'}
                    </button>
                  </div>
                </div>

                {modoEdicion && (
                  <button className="reserva-cancelar-edicion" type="button" onClick={cancelarEdicion}>
                    Cancelar edición
                  </button>
                )}
              </form>
            </div>
          </section>

          <aside className="col-lg-5" aria-labelledby="titulo-detalle-reserva">
            <img
              className="reserva-banner"
              src="/img/banner.jpg"
              alt="Pollo a la brasa de Brasa Perú"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
            <div className="reserva-detalle-titulo">
              <span className="reserva-icono-detalle"><i className="bi bi-file-earmark-text" aria-hidden="true" /></span>
              <h2 id="titulo-detalle-reserva">Tu reserva</h2>
            </div>

            {!reservaActual && (
              <div className="reserva-resumen-vacio">
                <i className="bi bi-info-circle" aria-hidden="true" />
                <p>Completa el formulario para consultar y guardar tu reserva.</p>
              </div>
            )}

            {reservaActual && (
              <>
                <div className="reserva-resumen reserva-resumen--visible">
                  <div className="reserva-resumen-cabecera"><span>Dato</span><span>Reserva guardada</span></div>
                  <div><span>Cliente</span><span>{reservaActual.cliente}</span></div>
                  <div><span>Correo</span><span>{reservaActual.correo}</span></div>
                  <div><span>Teléfono</span><span>{reservaActual.telefono}</span></div>
                  <div><span>Fecha</span><span>{reservaActual.fecha}</span></div>
                  <div><span>Hora</span><span>{reservaActual.hora}</span></div>
                  <div><span>Mesa</span><span>{reservaActual.mesa}</span></div>
                  <div><span>Personas</span><span>{reservaActual.personas}</span></div>
                  <div><span>Estado</span><span>{reservaActual.estado}</span></div>
                </div>
                <button className="btn reserva-editar reserva-editar--visible" type="button" onClick={editarReserva}>
                  Editar reserva <i className="bi bi-pencil-square" aria-hidden="true" />
                </button>
              </>
            )}
          </aside>
        </div>
      </div>

      <div className={`reserva-modal-overlay ${paso === 'confirmacion' ? 'reserva-modal-overlay--abierto' : ''}`} role="presentation">
        <section className="reserva-modal-confirmacion" role="dialog" aria-modal="true" aria-labelledby="titulo-reserva-confirmada">
          <div className="reserva-modal-check"><i className="bi bi-check-lg" aria-hidden="true" /></div>
          <h2 id="titulo-reserva-confirmada">Reserva guardada</h2>
          <p className="reserva-modal-subtitulo">Tu solicitud quedó registrada en la base de datos de Brasa Perú.</p>
          <div className="reserva-modal-mensaje">
            <span className="reserva-modal-icono reserva-modal-icono--correo"><i className="bi bi-database-check" aria-hidden="true" /></span>
            <p>El equipo del restaurante puede consultar la reserva desde el panel.</p>
          </div>
          <button className="btn reserva-modal-ok" type="button" onClick={() => setPaso('detalle')}>Ver detalle</button>
        </section>
      </div>

      <p className="reserva-frase">Tu próximo festín comienza aquí. ¡Reserva y disfruta!</p>
    </main>
  );
}
