# P12-2. API del plan alimenticio

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p12-api-plan-alimenticio` | P12 | RF-18, RF-19 | P11-1 |

## Objetivo

Que el nutricionista guarde el plan alimenticio de un cliente suyo (días, comidas, alimentos y
porciones) y que cliente y profesional consulten el plan vigente. Solo API; las pantallas son
P12-3.

## Incluye

- `GET /foods?buscar=<texto>`: catálogo de alimentos ordenado por nombre, con filtro opcional.
  Cualquier rol con sesión.
- `POST /professional/clients/:id/meal-plan` (`requireRole("NUTRITIONIST")` +
  `hasActiveAssignment`): en una transacción desactiva el plan vigente y crea el nuevo con sus
  días (`MealPlanDay`), comidas (`MealPlanMeal`) e ítems (`MealPlanItem`).
- `GET /professional/clients/:id/meal-plan` (nutricionista o coach asignado) y
  `GET /client/meal-plan` (cliente, solo consulta): plan vigente o `null`.
- En las respuestas de consulta, **totales calculados** por comida y por día (calorías y macros =
  valores del alimento × `quantity`), redondeados a 2 decimales. No se guardan: se calculan.
- Esquema Zod en `apps/api/src/schemas/meal-plan.ts`.

## Datos (`docs/modelo-datos.md`)

- `MealPlanDay.day_number` entre 1 y 7, sin repetir.
- `MealPlanMeal.meal_type`: `BREAKFAST`, `LUNCH`, `DINNER` o `SNACK` (en la web: desayuno,
  almuerzo, cena, merienda). Puede haber varias meriendas: `position` lo calcula la API.
- `MealPlanItem.quantity` > 0 = número de porciones de referencia del alimento (por ejemplo, 1,5
  porciones de 100 g de arroz = 150 g). Con `localeNumber`.
- `food_id` debe existir en el catálogo.

## Validación

- Título obligatorio; al menos 1 día; cada día con al menos 1 comida; cada comida con al menos
  1 alimento. Si falla algo, no se guarda nada.

## Decisiones antes de empezar

**Aplicadas el 1/12/2026** con las propuestas de abajo (detalle en `docs/bitacora-instalacion.md`, sección 23).

- **Largos máximos:** propuesta: título 100, notas 500 (como P9-1).
- **Días:** RF-18 dice "por días". Propuesta: el plan puede tener de 1 a 7 días; un plan de 1
  día significa "igual todos los días".

## Listo cuando

- Guardar un segundo plan deja solo el nuevo vigente.
- Otro nutricionista o un coach reciben 403 al crear.
- Los totales por día coinciden con la suma de los ítems.
- Un `day_number` repetido o una `quantity` de `0` se rechazan con mensaje claro.
