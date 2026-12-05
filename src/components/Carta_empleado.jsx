import { useEffect, useMemo, useRef, useState } from 'react';
import './Carta_empleado.css';
import {
  apiRequest,
  mensajeErrorConexion,
  subirImagen
} from '../services/api';

const CATEGORIAS = ['Todos', 'Pollos', 'Combos', 'Bebidas'];

function CartaEmpleado() {
  const [platos, setPlatos] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [productoEditando, setProductoEditando] = useState(null);
  const [formularioEdicion, setFormularioEdicion] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [subiendoImagen, setSubiendoImagen] = useState(false);
  const [errorEdicion, setErrorEdicion] = useState('');
  const inputImagenRef = useRef(null);

  useEffect(() => {
    const controlador = new AbortController();

    apiRequest('productos', {
      query: { administrar: 1 },
      signal: controlador.signal
    })
      .then(setPlatos)
      .catch((fallo) => {
        if (fallo.name !== 'AbortError') {
          setError(mensajeErrorConexion(fallo));
        }
      })
      .finally(() => {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      });

    return () => controlador.abort();
  }, []);

  const abrirEdicion = (plato) => {
    setProductoEditando(plato);
    setFormularioEdicion({
      categoria: plato.categoria,
      descripcion: plato.descripcion,
      precio: String(plato.precio),
      imagen: plato.imagen,
      publicado: String(Number(plato.publicado))
    });
    setErrorEdicion('');
  };

  const cerrarEdicion = () => {
    if (guardando || subiendoImagen) return;

    setProductoEditando(null);
    setFormularioEdicion(null);
    setErrorEdicion('');
  };

  const cambiarCampoEdicion = (evento) => {
    const { name, value } = evento.target;

    setFormularioEdicion((actual) => ({
      ...actual,
      [name]: value
    }));
  };

  const seleccionarImagen = async (evento) => {
    const archivo = evento.target.files?.[0];
    evento.target.value = '';

    if (!archivo) return;

    const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp'];

    if (!tiposPermitidos.includes(archivo.type)) {
      setErrorEdicion('Selecciona una imagen JPG, PNG o WEBP.');
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setErrorEdicion('La imagen no puede pesar más de 5 MB.');
      return;
    }

    setSubiendoImagen(true);
    setErrorEdicion('');

    try {
      const resultado = await subirImagen(archivo);

      setFormularioEdicion((actual) => ({
        ...actual,
        imagen: resultado.ruta
      }));
    } catch (fallo) {
      setErrorEdicion(mensajeErrorConexion(fallo));
    } finally {
      setSubiendoImagen(false);
    }
  };

  const guardarEdicion = async (evento) => {
    evento.preventDefault();

    if (!productoEditando || !formularioEdicion || subiendoImagen) return;

    setGuardando(true);
    setErrorEdicion('');

    try {
      const actualizado = await apiRequest('productos', {
        method: 'PUT',
        id: productoEditando.id,
        data: {
          ...formularioEdicion,
          precio: Number(formularioEdicion.precio),
          publicado: Number(formularioEdicion.publicado)
        }
      });

      setPlatos((actuales) =>
        actuales.map((plato) =>
          plato.id === actualizado.id ? actualizado : plato
        )
      );

      setProductoEditando(null);
      setFormularioEdicion(null);
    } catch (fallo) {
      setErrorEdicion(mensajeErrorConexion(fallo));
    } finally {
      setGuardando(false);
    }
  };

  const platosVisibles = useMemo(() => {
    const textoBuscado = busqueda.trim().toLowerCase();

    return platos.filter((plato) => {
      const coincideCategoria =
        categoriaActiva === 'Todos' || plato.categoria === categoriaActiva;

      const coincideBusqueda =
        plato.nombre.toLowerCase().includes(textoBuscado) ||
        plato.descripcion.toLowerCase().includes(textoBuscado);

      return coincideCategoria && coincideBusqueda;
    });
  }, [platos, categoriaActiva, busqueda]);

  return (
    <div className="pagina-carta">
      <section className="titulo-carta">
        <div>
          <h1>Carta</h1>
          <p>Productos y precios cargados desde MySQL</p>
        </div>

        <span className="contador-productos">
          {platos.length} productos
        </span>
      </section>

      <section className="seccion-carta">
        <div className="controles-carta">
          <label className="buscador-carta">
            <i className="bi bi-search" aria-hidden="true" />
            <input
              type="search"
              aria-label="Buscar platos"
              placeholder="Buscar platos…"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
            />
          </label>

          <div className="filtros-carta" aria-label="Filtrar por categoría">
            {CATEGORIAS.map((categoria) => (
              <button
                key={categoria}
                className={`filtro-categoria ${
                  categoriaActiva === categoria ? 'activo' : ''
                }`}
                type="button"
                aria-pressed={categoriaActiva === categoria}
                onClick={() => setCategoriaActiva(categoria)}
              >
                {categoria}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="error-carta" role="alert">
            {error}
          </p>
        )}

        <div className="contenedor-tabla-carta">
          <table className="tabla-carta">
            <thead>
              <tr>
                <th scope="col">Plato</th>
                <th scope="col">Categoría</th>
                <th scope="col">Descripción</th>
                <th scope="col">Precio</th>
                <th scope="col">Visibilidad</th>
                <th scope="col">Acción</th>
              </tr>
            </thead>

            <tbody>
              {platosVisibles.map((plato) => (
                <tr key={plato.id}>
                  <td>
                    <div className="informacion-plato">
                      <img
                        className="imagen-plato"
                        src={plato.imagen}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                      <span>{plato.nombre}</span>
                    </div>
                  </td>

                  <td>{plato.categoria}</td>
                  <td>{plato.descripcion}</td>

                  <td className="precio-plato">
                    S/ {Number(plato.precio).toFixed(2)}
                  </td>

                  <td>
                    <span
                      className={`estado-publicacion ${
                        Number(plato.publicado) ? 'publicado' : 'oculto'
                      }`}
                    >
                      {Number(plato.publicado) ? 'Publicado' : 'Oculto'}
                    </span>
                  </td>

                  <td>
                    <button
                      className="boton-editar-plato"
                      type="button"
                      aria-label={`Editar ${plato.nombre}`}
                      onClick={() => abrirEdicion(plato)}
                    >
                      Editar
                    </button>
                  </td>
                </tr>
              ))}

              {!cargando && platosVisibles.length === 0 && (
                <tr>
                  <td colSpan="6" className="sin-platos">
                    {platos.length
                      ? 'No encontramos platos que coincidan con tu búsqueda.'
                      : 'No hay platos en la base de datos.'}
                  </td>
                </tr>
              )}

              {cargando && (
                <tr>
                  <td colSpan="6" className="sin-platos">
                    Consultando la base de datos…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {productoEditando && formularioEdicion && (
        <div
          className="producto-editar-fondo"
          role="presentation"
          onClick={(evento) => {
            if (evento.target === evento.currentTarget) {
              cerrarEdicion();
            }
          }}
        >
          <section
            className="producto-editar-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-editar-producto"
          >
            <h2 id="titulo-editar-producto">
              Editar {productoEditando.nombre}
            </h2>

            {errorEdicion && (
              <p className="error-carta" role="alert">
                {errorEdicion}
              </p>
            )}

            <form onSubmit={guardarEdicion}>
              <label className="producto-editar-campo">
                Categoría
                <select
                  name="categoria"
                  value={formularioEdicion.categoria}
                  onChange={cambiarCampoEdicion}
                  required
                >
                  {CATEGORIAS.filter(
                    (categoria) => categoria !== 'Todos'
                  ).map((categoria) => (
                    <option key={categoria} value={categoria}>
                      {categoria}
                    </option>
                  ))}
                </select>
              </label>

              <label className="producto-editar-campo">
                Descripción
                <input
                  name="descripcion"
                  type="text"
                  maxLength="255"
                  value={formularioEdicion.descripcion}
                  onChange={cambiarCampoEdicion}
                  required
                />
              </label>

              <label className="producto-editar-campo">
                Precio (S/)
                <input
                  name="precio"
                  type="number"
                  min="0"
                  max="999999.99"
                  step="0.01"
                  value={formularioEdicion.precio}
                  onChange={cambiarCampoEdicion}
                  required
                />
              </label>

              <div className="producto-editar-campo">
                <span>Imagen</span>

                <input
                  ref={inputImagenRef}
                  className="producto-editar-input-archivo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Seleccionar imagen del producto"
                  onChange={seleccionarImagen}
                />

                <button
                  className="producto-editar-seleccionar"
                  type="button"
                  onClick={() => inputImagenRef.current?.click()}
                  disabled={subiendoImagen || guardando}
                >
                  {subiendoImagen
                    ? 'Subiendo imagen…'
                    : 'Seleccionar imagen'}
                </button>

                {formularioEdicion.imagen && (
                  <img
                    className="producto-editar-vista-previa"
                    src={formularioEdicion.imagen}
                    alt={`Vista previa de ${productoEditando.nombre}`}
                  />
                )}
              </div>

              <label className="producto-editar-campo">
                Visibilidad
                <select
                  name="publicado"
                  value={formularioEdicion.publicado}
                  onChange={cambiarCampoEdicion}
                  required
                >
                  <option value="1">Publicado</option>
                  <option value="0">Oculto</option>
                </select>
              </label>

              <div className="producto-editar-acciones">
                <button
                  className="producto-editar-cancelar"
                  type="button"
                  onClick={cerrarEdicion}
                  disabled={guardando || subiendoImagen}
                >
                  Cancelar
                </button>

                <button
                  className="producto-editar-guardar"
                  type="submit"
                  disabled={guardando || subiendoImagen}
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

export default CartaEmpleado;
