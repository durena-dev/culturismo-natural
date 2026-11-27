# P10-1. API de registro e historial de entrenamientos

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p10-api-entrenamientos` | P10 | RF-15, RF-16 | P9-1 |

## Objetivo

Que el cliente registre lo que entrenó (una sesión con sus series) y que el cliente y su coach
consulten el historial.

## Incluye

- `POST /client/workouts` (`requireRole("CLIENT")` + `requireActiveSubscription`): crea un
  `WorkoutLog` con sus `WorkoutLogSet` en una transacción. Recibe la fecha (`performed_on`), el
  día del plan opcional (`training_day_id`), notas y las series (ejercicio, número de serie,
  repeticiones, peso en kg y notas).
- `GET /client/workouts?desde=AAAA-MM-DD&hasta=AAAA-MM-DD`: sesiones del cliente de la sesión,
  de la más reciente a la más antigua, con sus series y el nombre de cada ejercicio.
- `GET /professional/clients/:id/workouts?desde&hasta` (`requireRole("COACH")` +
  `hasActiveAssignment`): lo mismo para un cliente del coach (RF-16).
- Esquema Zod en `apps/api/src/schemas/workout.ts`.

## No incluye

- Editar o borrar un registro (no lo pide RF-15).
- Pantallas (P10-2).

## Datos

`WorkoutLog` y `WorkoutLogSet` (`docs/modelo-datos.md`). La base ya tiene los CHECK de `set_number`,
`reps` y `weight_kg` y el UNIQUE (`workout_log_id`, `exercise_id`, `set_number`).

## Validación

- Al menos una serie. `set_number` lo calcula la API por ejercicio (1, 2, 3...) según el orden.
- `reps` entero ≥ 0; `weight_kg` con `localeNumber` (≥ 0, 2 decimales; `0` para peso corporal).
- `exercise_id` debe existir. `training_day_id`, si viene, debe ser de un plan **del mismo
  cliente** (si no, 400): nunca se confía en un id del navegador sin comprobar de quién es.

## Decisiones antes de empezar

**Aprobadas el 26/11/2026** con las propuestas de abajo (detalle en `docs/bitacora-instalacion.md`, sección 20).

- **Fecha:** propuesta: no puede ser futura ni de hace más de 30 días.
- **Rango por defecto del historial:** propuesta: últimas 4 semanas si no se manda `desde`.
- **Peso máximo:** propuesta: 500 kg por serie.

## Listo cuando

- El cliente sin suscripción activa recibe 403 con `SUBSCRIPTION_INACTIVE` al registrar.
- Un `training_day_id` de otro cliente se rechaza.
- El coach asignado ve el historial; otro coach recibe 403; el nutricionista recibe 403.
- El historial sale ordenado por fecha descendente y filtra bien por rango.
