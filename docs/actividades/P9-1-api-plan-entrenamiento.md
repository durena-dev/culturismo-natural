# P9-1. API del plan de entrenamiento

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p9-api-plan-entrenamiento` | P9 | RF-13, RF-14 | — |

## Objetivo

Que el coach pueda guardar el plan de entrenamiento de un cliente suyo (días y ejercicios) y que
el cliente y el coach puedan consultar el plan activo. Solo API; las pantallas son P9-2 y P9-3.

## Incluye

- `GET /exercises`: catálogo de ejercicios ordenado por grupo muscular y nombre (para el
  selector del coach). Cualquier rol con sesión.
- `POST /professional/clients/:id/training-plan` (`requireRole("COACH")` + `hasActiveAssignment`):
  recibe el plan completo (título, notas, días con sus ejercicios) y en **una transacción**
  desactiva el plan activo anterior (`is_active = false`) y crea el nuevo con sus días y
  ejercicios. `coach_id` es `req.profile.id`.
- `GET /professional/clients/:id/training-plan` (coach asignado): plan activo con días y
  ejercicios ordenados por `position`, o `null` si no tiene.
- `GET /client/training-plan` (`requireRole("CLIENT")`, sin `requireActiveSubscription` porque
  solo consulta): el plan activo del cliente de la sesión, o `null`.
- Esquema Zod en `apps/api/src/schemas/training-plan.ts`.

## No incluye

- Editar un plan existente: un cambio se guarda como plan nuevo y el anterior queda inactivo
  (así lo dice RF-13). Ver un plan inactivo tampoco se pide.
- Pantallas.

## Datos

`TrainingPlan`, `TrainingDay`, `TrainingExercise` y `Exercise` (`docs/modelo-datos.md`). La base ya
tiene el índice único de un solo plan activo por cliente y los CHECK de `sets` y `rir`.

## Validación (Zod, mensajes en español)

- Título obligatorio; al menos 1 día y cada día con al menos 1 ejercicio.
- `position` la calcula la API según el orden en que llegan días y ejercicios (no la manda el
  navegador).
- `exercise_id` debe existir en el catálogo.
- `sets` entero mayor que 0; `rir` entero entre 0 y 10 (opcional); `rest_seconds` entero ≥ 0
  (opcional); `tempo` y notas opcionales.
- `reps` (decisión 7 del modelo): un número (`10`), un rango (`8-10`), una serie con guiones
  (`12-10-8`) o la palabra `fallo`. Cualquier otra cosa se rechaza con un mensaje que muestre
  esos ejemplos.

## Decisiones antes de empezar

**Aprobadas el 26/11/2026** con las propuestas de abajo; los demás límites (días, ejercicios, series, descanso, tempo) están en `docs/bitacora-instalacion.md`, sección 19.1.

- **Largos máximos** de título y notas. Propuesta: 100 para el título y 500 para las notas,
  como en P8.
- **Coach sin asignación vigente**: si el coach deja de estar asignado, ¿el plan sigue activo
  para el cliente? Propuesta: sí; el plan es del cliente y el nuevo coach lo reemplaza cuando
  arme otro.

## Listo cuando

- Guardar un segundo plan deja exactamente uno activo (el nuevo) y el anterior con
  `is_active = false`.
- Un coach que no tiene asignado al cliente recibe 403 en las dos rutas de profesional.
- Un nutricionista recibe 403 en la ruta de crear plan.
- Un `reps` como `8 a 10` o `-3` se rechaza con mensaje claro; no se guarda nada si falla
  cualquier parte del plan.
- El cliente sin plan recibe `null` (la web mostrará "todavía no tienes plan").

## Cómo probar

Con las cuentas de `pnpm dev:reset`: Andrés (coach de Laura) crea un plan para Laura; Beatriz
(coach de Mario) intenta lo mismo y recibe 403. Probar con REST Client o `curl` usando el token de
la sesión, o esperar a P9-2 y probarlo desde la pantalla.
