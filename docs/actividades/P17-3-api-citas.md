# P17-3. API de citas

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p17-api-citas` | P17 | RF-27, RF-28 | — |

## Objetivo

El profesional agenda citas con un cliente suyo; los participantes las consultan y cambian su
estado solo con transiciones permitidas.

## Decisión antes de empezar (bloquea la actividad)

**Resuelto el 1/12/2026:** quien lidera aprobó las propuestas de esta sección tal como están.

**Transiciones válidas** (pregunta abierta 11 de `CLAUDE.md`; RF-28 no las define). Propuesta
para que el líder apruebe o ajuste:

| Desde | Puede pasar a | Quién |
| --- | --- | --- |
| `SCHEDULED` (programada) | `CONFIRMED` | el cliente |
| `SCHEDULED` | `CANCELED` | cualquiera de los dos |
| `CONFIRMED` (confirmada) | `CANCELED` | cualquiera de los dos |
| `CONFIRMED` | `COMPLETED` (completada) | el profesional, y solo si la hora ya pasó |
| `CANCELED`, `COMPLETED` | — (estados finales) | — |

Al aprobarla se escribe en `docs/casos-de-uso.md` (RF-28) y se cierra la pregunta 11.

También son propuestos los tipos de `AppointmentType` (`TRAINING`, `NUTRITION`, `FOLLOW_UP`;
pregunta abierta 3). Se usan así mientras no se cambien.

## Incluye

- `POST /professional/clients/:id/appointments` (coach o nutricionista + `hasActiveAssignment`):
  crea la cita con `status = SCHEDULED`. `starts_at` debe ser **futura** (RF-27, 2a);
  `duration_minutes` > 0 (por defecto 30); `type` del enum; notas opcionales.
- `GET /appointments?desde&hasta`: citas donde quien llama es cliente o profesional, ordenadas
  por fecha, con el nombre del otro participante.
- `PATCH /appointments/:id/status`: cambia el estado. Valida que quien llama sea participante
  (si no, 403) y que la transición esté en la tabla aprobada (si no, 409 con "No se puede pasar
  de Cancelada a Confirmada", por ejemplo).
- Esquema Zod en `apps/api/src/schemas/appointment.ts`. Fechas en `timestamptz`; la web manda
  la hora de Costa Rica y la API la guarda en UTC.

## Decisiones menores

- **Duración máxima:** propuesta: 240 minutos.
- **Choques de horario:** RF-27 no los pide. Propuesta: no validarlos en esta actividad
  (anotar en Pendientes).

## Listo cuando

- Una cita con fecha pasada se rechaza.
- Laura confirma la cita que le creó Natalia; Natalia la marca completada después de la hora.
- `CANCELED → CONFIRMED` se rechaza con mensaje claro.
- Beatriz no puede ver ni cambiar citas de Laura.
