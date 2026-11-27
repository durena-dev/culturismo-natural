# P17-4. Web: agenda de citas

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p17-web-citas` | P17 | RF-27, RF-28 | P17-3 |

## Objetivo

Pantallas para agendar citas (profesional) y para ver y cambiar el estado de las citas (los tres
roles).

## Incluye

- **Profesional:** en el detalle del cliente, botón "Agendar cita" con formulario (fecha, hora,
  duración, tipo y notas). La fecha no puede ser pasada (validar también en el navegador, pero
  la que vale es la de la API).
- **Todos:** `/app/<rol>/citas` con las próximas citas y las pasadas, el otro participante, el
  tipo y el estado con `status-pill`, y solo los botones de las transiciones que le corresponden
  a ese rol en ese estado (Confirmar, Cancelar, Marcar completada). Cancelar pide confirmación.
- Enlace "Citas" en `linksByRole` de los tres roles.
- Fechas en español y hora de Costa Rica (por ejemplo, "martes 2 de diciembre, 6:00 p. m.").

## Listo cuando

- Natalia agenda una cita para Laura y ambas la ven.
- Laura solo ve "Confirmar" y "Cancelar"; Natalia ve "Marcar completada" cuando corresponde.
- Una cita cancelada ya no muestra botones.
- Se usa bien a 360 px.
