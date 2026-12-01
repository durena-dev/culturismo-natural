# P16-1. API de check-ins semanales (sin fotos)

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p16-api-checkins` | P16 | RF-23, RF-24, RF-25 | — |

## Objetivo

El cliente envía un check-in por semana; cliente y profesionales asignados consultan el
historial; el profesional lo comenta y queda "revisado". Las fotos van aparte (P16-3).

## Incluye

- `POST /client/check-ins` (`requireRole("CLIENT")` + `requireActiveSubscription`): crea el
  `WeeklyCheckIn` con estado `SUBMITTED`. La API calcula `week_start` = lunes de la semana de la
  fecha que se elija (o de hoy).
- `GET /client/check-ins`: historial del cliente, de la semana más reciente a la más antigua,
  con sus comentarios.
- `GET /professional/clients/:id/check-ins` (coach o nutricionista asignado): lo mismo para un
  cliente suyo.
- `GET /professional/check-ins/pendientes`: check-ins `SUBMITTED` de **todos los clientes
  asignados** al profesional que llama (RF-25, paso 1).
- `POST /professional/check-ins/:checkInId/comments` (profesional asignado al dueño del
  check-in): en una transacción crea el `CheckInComment` (`author_id = req.profile.id`), pone
  `status = REVIEWED` y `reviewed_at = now()`.
- Esquema Zod en `apps/api/src/schemas/check-in.ts`.

## Datos y validación (`docs/modelo-datos.md`, `WeeklyCheckIn`)

Todos opcionales menos la semana: `weight_kg` 30–300, `waist_cm` 40–250, `sleep_hours` 0–24
(con `localeNumber`), `avg_daily_steps` entero 0–100.000, `adherence` 0–100, `mood` 1–5, notas.
La base ya tiene esos CHECK, el de lunes y el UNIQUE (`client_id`, `week_start`).

- Duplicado de semana (RF-23, 3a): responder 409 con "Ya enviaste el check-in de esta semana".
  Comprobarlo antes de insertar y, además, atrapar el error de unicidad de Prisma (`P2002`).
- Para comentar se comprueba que el check-in sea de un cliente asignado al profesional; si no,
  403 (no 404, para no revelar que existe).

## Decisiones antes de empezar

**Aplicadas el 1/12/2026** con las propuestas de abajo (detalle en `docs/bitacora-instalacion.md`, sección 25).

- **Rangos** de peso, cintura y pasos: son propuestos (pregunta abierta 12). Se usan los del
  modelo mientras no se cambien.
- **Semana futura o muy vieja:** propuesta: solo la semana actual o la anterior.
- **Comentarios después de revisado:** propuesta: se puede seguir comentando; el estado queda
  `REVIEWED`.

## Listo cuando

- Un segundo check-in de la misma semana se rechaza con 409 y mensaje claro.
- Natalia y Andrés ven los check-ins de Laura; Beatriz recibe 403.
- Al comentar, el check-in pasa a `REVIEWED` y el cliente ve el comentario en su historial.
- `pnpm db:test:d` sigue en verde.
