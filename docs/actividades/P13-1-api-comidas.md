# P13-1. API de registro de comidas y cumplimiento

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p13-api-comidas` | P13 | RF-20, RF-21 | P12-1 |

## Objetivo

El cliente registra lo que comió con sus calorías y macros estimados; cliente y nutricionista
consultan los totales por día y el porcentaje de cumplimiento frente a la meta vigente.

## Incluye

- `POST /client/meals` (`requireRole("CLIENT")` + `requireActiveSubscription`): crea un
  `MealLog` (fecha, tipo de comida, descripción, calorías y macros). Responde con los totales del
  día (RF-20, paso 4).
- `GET /client/meals?desde&hasta`: por cada día del rango, los registros, los totales y el
  cumplimiento.
- `GET /professional/clients/:id/meals?desde&hasta` (`requireRole("NUTRITIONIST")` +
  `hasActiveAssignment`): lo mismo para un cliente suyo.
- Cálculo del cumplimiento en la API (consulta con `GROUP BY logged_on`; la vista
  `DailyMacroSummary` es opcional y, si se crea, va en su propia migración con su prueba SQL).
  **No se guarda** (`docs/modelo-datos.md`, `MealLog`).
- Esquema Zod en `apps/api/src/schemas/meal-log.ts`.

## Datos y validación

`MealLog`: `calories` entero ≥ 0; macros ≥ 0 con 2 decimales (`localeNumber`); `meal_type` del
enum `MealType`; descripción obligatoria. Guarda valores directos, sin enlazar a `Food`
(decisión 6 del modelo).

## Decisiones antes de empezar (bloquean la actividad)

**Resuelto el 1/12/2026:** quien lidera aprobó las propuestas de esta sección tal como están.

1. **Sin meta vigente** (RF-21 lo deja "no definido"). Propuesta: se muestran los totales y el
   cumplimiento sale como `null` con el texto "Sin meta definida".
2. **Fórmula del cumplimiento.** Propuesta: por cada valor, `consumido / meta × 100`, redondeado
   a 2 decimales, sin tope (puede pasar de 100 %).
3. **Meta que cambió a mitad del rango.** Propuesta: se compara con la meta vigente **hoy**
   (es lo que dice RF-21: "frente a la meta vigente").
4. **Fecha:** propuesta: no futura ni de hace más de 30 días, como en P10-1.

Lo que se apruebe se anota en `docs/casos-de-uso.md` (RF-21) en el mismo PR.

## No incluye

- Editar o borrar registros. Elegir alimentos del catálogo para calcular los valores (la
  decisión 6 del modelo dice que se escriben directos).

## Listo cuando

- Los totales de un día coinciden con la suma de sus registros (criterio de P13 en el plan).
- Sin suscripción activa, registrar da 403 `SUBSCRIPTION_INACTIVE`.
- El nutricionista de otro cliente recibe 403.
