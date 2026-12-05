import React from 'react';
import { Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Footer.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';

const UBICACION =
  'Parque Mariscal Ramón Castilla, Lince, Lima, Perú';

const MAPA_URL =
  `https://www.google.com/maps?q=${encodeURIComponent(UBICACION)}&output=embed`;

const MAPA_BUSCAR_URL =
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(UBICACION)}`;

export default function Footer() {
  return (
    <div>
      <footer className="site-footer">
        <div className="container-fluid site-footer__container">
          <div className="row gy-5 align-items-start">
            {/* Logo y libro de reclamaciones */}
            <div className="col-12 col-md-6 col-lg-3 site-footer__brand-column">
              <Link
                to="/"
                className="site-footer__logo-link"
                aria-label="Brasa Perú, ir al inicio"
              >
                <img
                  src="/img/logo.png"
                  alt="Brasa Perú - Pollería y Restaurante"
                  className="site-footer__logo"
                />
              </Link>

              <p className="site-footer__claims-label">
                Libro de reclamaciones
              </p>

              <a
                className="site-footer__claims-book"
                href="#libro-reclamaciones"
                aria-label="Libro de reclamaciones"
              >
                <i className="bi bi-book-half" aria-hidden="true" />
              </a>
            </div>

            {/* Navegación rápida */}
            <div className="col-6 col-md-6 col-lg-3">
              <h2 className="site-footer__heading">Enlaces rápidos</h2>
              <ul className="site-footer__links">
                <li>
                  <Link to="/">
                    <i className="bi bi-chevron-right" aria-hidden="true" />
                    Inicio
                  </Link>
                </li>
                <li>
                  <Link to="/carta">
                    <i className="bi bi-chevron-right" aria-hidden="true" />
                    Nuestra carta
                  </Link>
                </li>
                <li>
                  <Link to="/reserva">
                    <i className="bi bi-chevron-right" aria-hidden="true" />
                    Reservar
                  </Link>
                </li>
                <li>
                  <a href="#nosotros">
                    <i className="bi bi-chevron-right" aria-hidden="true" />
                    Ubicación
                  </a>
                </li>
                <li>
                  <Link to="/reserva">
                    <i className="bi bi-chevron-right" aria-hidden="true" />
                    Iniciar sesión
                  </Link>
                </li>
              </ul>
            </div>

            {/* Datos de contacto */}
            <div className="col-6 col-md-6 col-lg-3">
              <h2 className="site-footer__heading">Contáctanos</h2>
              <ul className="site-footer__contact">
                <li>
                  <i className="bi bi-geo-alt" aria-hidden="true" />
                  <span>
                    Lince
                    <small>Lima, Perú</small>
                  </span>
                </li>
                <li>
                  <i className="bi bi-telephone" aria-hidden="true" />
                  <a href="tel:+51987675432">
                    +51 987 675 432
                    <small>Atención al cliente</small>
                  </a>
                </li>
                <li>
                  <i className="bi bi-envelope" aria-hidden="true" />
                  <Link to="/reserva">Reservar</Link>
                </li>
              </ul>
            </div>

            {/* Horario y reserva */}
            <div className="col-12 col-md-6 col-lg-3">
              <h2 className="site-footer__heading">Hora de atención</h2>
              <div className="site-footer__hours">
                <i className="bi bi-calendar3" aria-hidden="true" />
                <p>
                  Lunes a Domingo
                  <br />
                  12:00 pm. - 10:00 pm.
                </p>
              </div>

              <Link to="/reserva" className="site-footer__reserve-button">
                Reservar
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Mapa de ubicación */}
          <section
            className="site-footer__map"
            id="nosotros"
            aria-labelledby="titulo-mapa"
          >
            <div className="site-footer__map-heading">
              <div>
                <h2 id="titulo-mapa" className="site-footer__heading">
                  Ubicación de ejemplo en Lince
                </h2>
                <p>{UBICACION}</p>
              </div>

              <a
                href={MAPA_BUSCAR_URL}
                target="_blank"
                rel="noreferrer"
              >
                Abrir Google Maps
              </a>
            </div>

            <div className="site-footer__map-frame">
              <iframe
                title="Mapa del Parque Mariscal Ramón Castilla, Lince"
                src={MAPA_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </section>
        </div>
      </footer>
    </div>
  );
}