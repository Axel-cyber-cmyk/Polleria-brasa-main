
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Inicio.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import MomentoFamiliar from './MomentoFamiliar';
import { apiRequest, mensajeErrorConexion } from '../services/api';

export default function Inicio() {
  const [favoritos, setFavoritos] = useState([]);
  const [cargandoPlatos, setCargandoPlatos] = useState(true);
  const [errorCarta, setErrorCarta] = useState('');

  useEffect(() => {
    const controlador = new AbortController();
    apiRequest('productos', { query: { destacados: 1 }, signal: controlador.signal })
      .then(setFavoritos)
      .catch((fallo) => {
        if (fallo.name !== 'AbortError') setErrorCarta(mensajeErrorConexion(fallo));
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCargandoPlatos(false);
      });
    return () => controlador.abort();
  }, []);

  return (
    <div>
      <main className="contenido">

        {/* BANNER */}
        <section
          className="banner"
          aria-label="Promoción Brasa Perú"
        >
          <div
            id="bannerBrasa"
            className="carousel slide"
            data-bs-ride="carousel"
          >
            <div className="carousel-indicators">

              <button
                type="button"
                data-bs-target="#bannerBrasa"
                data-bs-slide-to="0"
                className="active"
                aria-current="true"
                aria-label="Diapositiva 1"
              />

              <button
                type="button"
                data-bs-target="#bannerBrasa"
                data-bs-slide-to="1"
                aria-label="Diapositiva 2"
              />

              <button
                type="button"
                data-bs-target="#bannerBrasa"
                data-bs-slide-to="2"
                aria-label="Diapositiva 3"
              />

              <button
                type="button"
                data-bs-target="#bannerBrasa"
                data-bs-slide-to="3"
                aria-label="Diapositiva 4"
              />

            </div>

            <div className="carousel-inner">

              <div className="carousel-item active">
                <img
                  src="/img/banner.jpg"
                  alt="El auténtico sabor peruano, pollo a la brasa"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>

              <div className="carousel-item">
                <img
                  src="/img/banner2.webp"
                  alt="Pollo a la brasa para compartir"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="carousel-item">
                <img
                  src="/img/banner3.webp"
                  alt="Disfruta nuestros platos favoritos"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="carousel-item">
                <img
                  src="/img/banner4.webp"
                  alt="Brasa Perú"
                  loading="lazy"
                  decoding="async"
                />
              </div>

            </div>
          </div>
        </section>

        {/* INTRODUCCION */}
        <p className="intro">
          Disfruta de nuestro pollo a la brasa en un ambiente familiar.
          <br />
          ¡Reserva tu mesa y comparte buenos momentos!
        </p>

        {/* PLATOS FAVORITOS */}
        <section
          className="favoritos"
          aria-labelledby="titulo-favoritos"
        >

          <h1 id="titulo-favoritos">Platos Favoritos</h1>

          {errorCarta && <p className="alert alert-danger" role="alert">{errorCarta}</p>}
          {cargandoPlatos ? (
            <p className="alert alert-light text-center" role="status">Cargando los platos destacados…</p>
          ) : favoritos.length > 0 ? (
            <>
              <div className="row g-3 justify-content-center">
                {favoritos.map((plato) => (
                  <div className="col-6 col-md-3" key={plato.id}>
                    <article className="plato">
                      <img
                        className="foto"
                        src={plato.imagen}
                        alt={plato.nombre}
                        loading="lazy"
                        decoding="async"
                      />
                      <h2>{plato.nombre}</h2>
                      <p>{plato.descripcion}</p>
                      <p className="precio">S/ {Number(plato.precio).toFixed(2)}</p>
                    </article>
                  </div>
                ))}
              </div>
              <Link className="enlace-carta-completa" to="/carta">Ver carta completa</Link>
            </>
          ) : (
            <p className="alert alert-light text-center" role="status">No hay platos destacados en la base de datos.</p>
          )}
        </section>

        <MomentoFamiliar />

      </main>
    </div>
  );
}
