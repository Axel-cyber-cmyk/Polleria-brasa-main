import { useEffect, useMemo, useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Carta.css';
import { apiRequest, mensajeErrorConexion } from '../services/api';

const CATEGORIAS = ['Todos', 'Pollos', 'Combos', 'Bebidas'];

export default function Carta() {
  const [platos, setPlatos] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controlador = new AbortController();

    apiRequest('productos', { signal: controlador.signal })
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

  const platosVisibles = useMemo(() => {
    const textoBuscado = busqueda.trim().toLowerCase();

    return platos.filter((plato) => {
      const coincideCategoria =
        categoriaActiva === 'Todos' ||
        plato.categoria === categoriaActiva;

      const coincideBusqueda =
        plato.nombre.toLowerCase().includes(textoBuscado) ||
        plato.descripcion.toLowerCase().includes(textoBuscado);

      return coincideCategoria && coincideBusqueda;
    });
  }, [platos, categoriaActiva, busqueda]);

  return (
    <div>
      <main className="carta-page">
        <section
          className="carta-toolbar"
          aria-label="Buscar y filtrar platos"
        >
          <label className="carta-search">
            <i className="bi bi-search" aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar platos…"
              aria-label="Buscar platos"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
            />
          </label>

          <div
            className="carta-categorias"
            aria-label="Categorías de platos"
          >
            {CATEGORIAS.map((categoria) => (
              <button
                className={`carta-categoria ${
                  categoriaActiva === categoria ? 'activa' : ''
                }`}
                type="button"
                key={categoria}
                aria-pressed={categoriaActiva === categoria}
                onClick={() => setCategoriaActiva(categoria)}
              >
                {categoria}
              </button>
            ))}
          </div>
        </section>

        <section
          className="container carta-listado"
          aria-label="Platos disponibles"
        >
          {error && (
            <p className="alert alert-danger" role="alert">
              {error}
            </p>
          )}

          {cargando ? (
            <p className="alert alert-light text-center" role="status">
              Consultando la carta…
            </p>
          ) : platosVisibles.length > 0 ? (
            <div className="row g-4">
              {platosVisibles.map((plato) => (
                <div className="col-6 col-lg-3" key={plato.id}>
                  <article className="carta-plato">
                    <img
                      className="carta-plato__foto"
                      src={plato.imagen}
                      alt={plato.nombre}
                      loading="lazy"
                      decoding="async"
                    />
                    <h2>{plato.nombre}</h2>
                    <span>{plato.descripcion}</span>
                    <p className="carta-plato__precio">
                      S/ {Number(plato.precio).toFixed(2)}
                    </p>
                  </article>
                </div>
              ))}
            </div>
          ) : (
            <p className="alert alert-light text-center" role="status">
              {platos.length === 0
                ? 'No hay platos publicados en la base de datos.'
                : 'No encontramos platos que coincidan con tu búsqueda.'}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
