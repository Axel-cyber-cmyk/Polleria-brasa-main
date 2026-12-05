# Guion de presentación final

## Diapositiva 1 — Brasa Perú

- Aplicación de pollería para clientes y personal.
- Objetivo: facilitar la consulta de carta y la gestión de reservas desde una experiencia clara.

## Diapositiva 2 — Revisión del producto parcial

- La selección de mesa no consideraba fecha y hora.
- Los datos de varias vistas no se compartían ni persistían.
- Faltaban mensajes claros para carga y error.

Presentar capturas de la versión parcial y describir cómo se detectó cada oportunidad.

## Diapositiva 3 — Interacciones implementadas

- Reserva: consulta de disponibilidad, confirmación, edición y estados de error/carga.
- Panel: búsqueda y filtros, edición/eliminación de reservas y cambio de estado de mesas.
- Inicio: animación de la familia compartiendo pollo a la brasa, con control para repetir.

## Diapositiva 4 — React, PHP y MySQL

- React organiza la interfaz en componentes y usa hooks para estado y efectos.
- PHP expone una API JSON mediante PDO.
- MySQL/MariaDB persiste clientes, mesas, productos y reservas.
- Mostrar el esquema de `database/brasa_peru.sql` y una demostración local con XAMPP.

## Diapositiva 5 — Pruebas de usabilidad

- Explicar las tareas del protocolo y qué se observó: finalización, tiempo, errores y comentarios.
- Insertar aquí los resultados reales después de realizar sesiones con usuarios.
- No presentar cifras hasta completar la prueba.

## Diapositiva 6 — Mejoras iterativas y cierre

- Mostrar el problema detectado, el cambio realizado y su efecto observado.
- Añadir las mejoras priorizadas a partir de la retroalimentación real.
- Concluir con una demostración del flujo de reserva y el panel.

**Pendiente antes de exponer:** realizar las sesiones, completar `pruebas-usabilidad.md`, incorporar resultados reales y capturas de la versión final.
