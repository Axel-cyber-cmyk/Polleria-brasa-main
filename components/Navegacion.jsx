import React from 'react';
import { Link,  NavLink } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Navegacion.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';
import AccesoModal from './AccesoModal';

export default function Navegacion() {
  return (
    <>
      <input
        className="visually-hidden session-toggle"
        id="sesionSimulada"
        type="checkbox"
        aria-label="Estado simulado de inicio de sesión"
      />

      <nav className="navbar navbar-expand-lg navbar-dark navbar-brasa">
        <div className="container-fluid navbar-contenido px-lg-4">
          <Link
            className="navbar-brand"
            to="/"
            aria-label="Brasa Perú, inicio"
          >
            <img
              src="/img/logo.png"
              alt="Brasa Perú - Pollería y Restaurante"
            />
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#menuPrincipal"
            aria-controls="menuPrincipal"
            aria-expanded="false"
            aria-label="Abrir menú"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="menuPrincipal">
            <ul className="navbar-nav mx-auto">
              <li className="nav-item">
                <NavLink end className="nav-link" to="/">Inicio</NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/carta">Carta</NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/reserva">Reserva</NavLink>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="/#nosotros">Ubicación</a>
              </li>
            </ul>
            <button
              className="btn btn-ingresar"
              type="button"
              data-bs-toggle="modal"
              data-bs-target="#modalLogin"
            >
              Ingresar
            </button>

            <div className="dropdown cuenta-menu">
              <button
                className="cuenta-avatar"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                aria-label="Abrir menú del cliente"
              >
                <img src="/img/cliente.webp" alt="Foto del cliente" />
                <i className="bi bi-chevron-right" aria-hidden="true" />
              </button>
              <ul className="dropdown-menu dropdown-menu-end">
                <li>
                  <span className="dropdown-item-text">Hola, Cliente</span>
                </li>
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <label
                    className="dropdown-item cuenta-cerrar-sesion"
                    htmlFor="sesionSimulada"
                  >
                    Cerrar sesión
                  </label>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>
      <AccesoModal />
    </>
  );
}

