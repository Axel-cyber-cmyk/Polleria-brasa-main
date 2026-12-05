# Revisión del producto e iteraciones UX

## Revisión inicial

La revisión del producto de la evaluación parcial encontró estas oportunidades al recorrer la interfaz y el código existentes:

- La reserva necesitaba guardar los datos y volver a mostrarlos después de confirmar; las mesas no se consultaban según la fecha y hora.
- Las pantallas de reservas, mesas, clientes y carta mostraban datos de ejemplo o estados que no quedaban persistidos.
- La persona no recibía una explicación clara cuando la API o la base de datos no estaban disponibles.
- La página principal necesitaba una experiencia propia de la pollería que apoyara el contexto familiar.

## Cambios implementados

| Área | Cambio | Beneficio para la interacción |
| --- | --- | --- |
| Página principal | Animación SVG accesible de una familia compartiendo pollo a la brasa, con control para repetirla | Refuerza el contexto del restaurante; el movimiento se puede volver a iniciar bajo petición |
| Reserva | Mesas disponibles consultadas después de elegir fecha y hora; datos validados y guardados en MySQL | Evita elegir una mesa ya ocupada en ese horario y deja una confirmación visible |
| Panel de reservas | Filtros por fecha y estado, búsqueda por cliente y edición/eliminación con confirmación | Facilita localizar y corregir registros |
| Mesas | Cambios de estado persistidos en la base de datos | El estado sigue disponible al volver a abrir la pantalla |
| Clientes | Lista desde MySQL, búsqueda por nombre/correo/teléfono y resumen de reservas | Reduce la búsqueda manual |
| Carta | Productos, precios y destacados desde la base de datos; búsqueda y filtros por categoría | Mantiene la carta pública y la vista del panel conectadas a la misma fuente |
| Feedback de sistema | Estados de carga, errores y mensajes vacíos en las pantallas conectadas | Explica qué está ocurriendo y qué revisar |

## Ciclo de mejora

1. **Revisión:** se identificaron la reserva sin disponibilidad dinámica, la falta de persistencia compartida y el feedback insuficiente.
2. **Implementación:** se añadió el esquema MySQL y la API PHP; las pantallas relevantes se conectaron a sus datos; se incorporaron búsqueda, filtros, estados y la escena familiar.
3. **Evaluación pendiente:** ejecutar el protocolo de [pruebas de usabilidad](pruebas-usabilidad.md) con participantes y registrar sus comentarios.
4. **Siguiente iteración:** priorizar los problemas que impidan terminar las tareas; actualizar interfaz y este registro con la evidencia obtenida.

## Estado de la evidencia

La revisión heurística y los cambios de implementación están documentados. No se han realizado sesiones con usuarios en esta entrega, por lo que no se reportan tasas de éxito, tiempos ni comentarios como si fueran resultados reales. Completar la tabla de observaciones y ajustar la siguiente iteración después de las sesiones.
