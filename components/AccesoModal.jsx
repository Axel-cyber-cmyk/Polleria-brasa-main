
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from 'bootstrap';
import './AccesoModal.css';

export default function AccesoModal() {

  const navegar = useNavigate();

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');

  const iniciarSesion = (e) => {
    e.preventDefault();

    if (
      correo === 'empleado@brasaperu.com' &&
      contrasena === 'Brasa2026'
    ) {
      setError('');

      const elementoModal = document.getElementById('modalLogin');
      const modal = Modal.getOrCreateInstance(elementoModal);

      // Esperar a que Bootstrap termine de cerrar el modal
      elementoModal.addEventListener(
        'hidden.bs.modal',
        () => {
          // Eliminar cualquier fondo oscuro que haya quedado
          document.querySelectorAll('.modal-backdrop').forEach((fondo) => {
            fondo.remove();
          });

          // Restaurar el estado del documento
          document.body.classList.remove('modal-open');
          document.body.style.removeProperty('overflow');
          document.body.style.removeProperty('padding-right');

          // Entrar al panel del empleado
          navegar('/admin');
        },
        { once: true }
      );

      modal.hide();

    } else {
      setError('Correo o contraseña incorrectos.');
    }
  };

  return (
    <>
      {/* Modal de inicio de sesión */}
      <div
        className="modal fade"
        id="modalLogin"
        tabIndex="-1"
        aria-labelledby="tituloLogin"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content acceso-modal">

            <button
              className="acceso-cerrar"
              type="button"
              data-bs-dismiss="modal"
              aria-label="Cerrar"
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>

            <img className="acceso-logo" src="/img/logo.png" alt="Brasa Perú" />

            <h2 id="tituloLogin">¡Bienvenido de nuevo!</h2>
            <p className="acceso-subtitulo">Ingresa a tu cuenta</p>

            <form onSubmit={iniciarSesion}>

              <label className="acceso-label" htmlFor="loginCorreo">
                Correo electrónico
              </label>

              <div className="acceso-campo">
                <i className="bi bi-envelope acceso-icono" aria-hidden="true" />

                <input
                  className="form-control"
                  id="loginCorreo"
                  name="loginCorreo"
                  type="email"
                  placeholder="tucorreo@ejemplo.com"
                  autoComplete="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  required
                />
              </div>

              <label className="acceso-label" htmlFor="loginContrasena">
                Contraseña
              </label>

              <div className="acceso-campo">
                <i className="bi bi-lock acceso-icono" aria-hidden="true" />

                <input
                  className="form-control"
                  id="loginContrasena"
                  type="password"
                  placeholder="Ingresa tu contraseña"
                  autoComplete="current-password"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  required
                />
              </div>

              {error && (
                <p className="text-danger mt-2">{error}</p>
              )}

              <a className="acceso-enlace" href="#recuperar">
                ¿Olvidaste tu contraseña?
              </a>

              <button className="btn acceso-primario" type="submit">
                Ingresar <i className="bi bi-arrow-right" aria-hidden="true" />
              </button>

            </form>

            <div className="acceso-separador">
              <span>o</span>
            </div>

            <button
              className="btn acceso-secundario"
              type="button"
              data-bs-toggle="modal"
              data-bs-target="#modalRegistro"
              data-bs-dismiss="modal"
            >
              <i className="bi bi-person-plus acceso-persona" aria-hidden="true" />
              Crear una cuenta
            </button>

          </div>
        </div>
      </div>

      {/* Modal para crear una cuenta */}
      <div
        className="modal fade"
        id="modalRegistro"
        tabIndex="-1"
        aria-labelledby="tituloRegistro"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
          <div className="modal-content acceso-modal acceso-modal--registro">

            <button
              className="acceso-cerrar"
              type="button"
              data-bs-dismiss="modal"
              aria-label="Cerrar"
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>

            <img className="acceso-logo" src="/img/logo.png" alt="Brasa Perú" />

            <h2 id="tituloRegistro">¡Bienvenido de nuevo!</h2>

            <p className="acceso-subtitulo">
              Regístrate para realizar tus reservas y disfrutar de nuestros platos
            </p>

            <form>

              <label className="acceso-label" htmlFor="registroNombre">
                Nombre completo <span>*</span>
              </label>

              <div className="acceso-campo">
                <i className="bi bi-person acceso-icono" aria-hidden="true" />

                <input
                  className="form-control"
                  id="registroNombre"
                  type="text"
                  placeholder="Ingresa tu nombre completo"
                  autoComplete="name"
                />
              </div>

              <label className="acceso-label" htmlFor="registroTelefono">
                Número de teléfono <span>*</span>
              </label>

              <div className="acceso-campo">
                <i className="bi bi-telephone acceso-icono" aria-hidden="true" />

                <input
                  className="form-control"
                  id="registroTelefono"
                  type="tel"
                  placeholder="+51 987 543 981"
                  autoComplete="tel"
                />
              </div>

              <label className="acceso-label" htmlFor="registroDni">
                DNI <span>*</span>
              </label>

              <div className="acceso-campo">
                <i className="bi bi-person-vcard acceso-icono" aria-hidden="true" />

                <input
                  className="form-control"
                  id="registroDni"
                  type="text"
                  inputMode="numeric"
                  maxLength="8"
                  placeholder="Ingresa tu DNI"
                />
              </div>

              <label className="acceso-label" htmlFor="registroCorreo">
                Correo electrónico <span>*</span>
              </label>

              <div className="acceso-campo">
                <i className="bi bi-envelope acceso-icono" aria-hidden="true" />

                <input
                  className="form-control"
                  id="registroCorreo"
                  type="email"
                  placeholder="Ingresa tu correo"
                  autoComplete="email"
                />
              </div>

              <label className="acceso-label" htmlFor="registroContrasena">
                Contraseña <span>*</span>
              </label>

              <div className="acceso-campo">
                <i className="bi bi-lock acceso-icono" aria-hidden="true" />

                <input
                  className="form-control"
                  id="registroContrasena"
                  type="password"
                  placeholder="Crea una contraseña"
                  autoComplete="new-password"
                />

                <i className="bi bi-eye acceso-ojo" aria-hidden="true" />
              </div>

              <label className="acceso-label" htmlFor="confirmarContrasena">
                Confirmar contraseña <span>*</span>
              </label>

              <div className="acceso-campo">
                <i className="bi bi-lock acceso-icono" aria-hidden="true" />

                <input
                  className="form-control"
                  id="confirmarContrasena"
                  type="password"
                  placeholder="Confirma tu contraseña"
                  autoComplete="new-password"
                />

                <i className="bi bi-eye acceso-ojo" aria-hidden="true" />
              </div>

              <label className="acceso-terminos" htmlFor="aceptarTerminos">
                <input id="aceptarTerminos" type="checkbox" />

                <span>
                  Acepto los <a href="#terminos">Términos y Condiciones</a> y la{' '}
                  <a href="#privacidad">Política de Privacidad</a>.
                </span>
              </label>

              <button className="btn acceso-primario" type="button">
                Crear cuenta <i className="bi bi-arrow-right" aria-hidden="true" />
              </button>

            </form>

            <div className="acceso-separador">
              <span>o</span>
            </div>

            <button
              className="btn acceso-secundario"
              type="button"
              data-bs-toggle="modal"
              data-bs-target="#modalLogin"
              data-bs-dismiss="modal"
            >
              ¿Ya tienes una cuenta? <strong>Ingresar</strong>
            </button>

          </div>
        </div>
      </div>
    </>
  );
}
