import { z } from "zod";
import { labeledOptionalText, labeledText, localeNumber } from "./common";

// Validación del plan alimenticio (RF-18, RNF-12). Actividad P12-2.
// Decisiones aplicadas el 1/12/2026 (propuestas de la ficha): título hasta 100 caracteres y
// notas hasta 500; de 1 a 7 días, y un plan de 1 día significa "igual todos los días".
// Límites para atrapar errores (mismo criterio que el plan de entrenamiento): hasta 8 comidas
// por día, 20 alimentos por comida y 100 porciones por alimento.
// day_number entre 1 y 7 y sin repetir, y quantity > 0, repiten los CHECK y UNIQUE de la
// migración 3. La posición de cada comida la calcula la API según el orden.

export const MEAL_TYPES = ["BREAKFAST", "LUNCH", "DINNER", "SNACK"] as const;

const quantity = localeNumber("1,5", "Escribe cuántas porciones").pipe(
  z.number().superRefine((value, ctx) => {
    if (value <= 0 || value > 100) {
      ctx.addIssue({ code: "custom", message: "Las porciones deben ser mayores que 0 y como máximo 100" });
    }
  }),
);

export const mealPlanItemSchema = z.object({
  foodId: z.uuid({ error: "Elige un alimento de la lista" }),
  quantity,
  notes: labeledOptionalText("las notas del alimento", 300),
});

export const mealPlanMealSchema = z.object({
  mealType: z.enum(MEAL_TYPES, { error: "Elige el tipo de comida" }),
  notes: labeledOptionalText("las notas de la comida", 500),
  items: z
    .array(mealPlanItemSchema, { error: "Agrega al menos un alimento a la comida" })
    .min(1, "Agrega al menos un alimento a la comida")
    .max(20, "Una comida puede tener como máximo 20 alimentos"),
});

export const mealPlanDaySchema = z.object({
  dayNumber: z
    .number({ error: "Elige el día" })
    .int("Elige el día")
    .min(1, "El día va de 1 a 7")
    .max(7, "El día va de 1 a 7"),
  name: labeledOptionalText("el nombre del día", 60),
  meals: z
    .array(mealPlanMealSchema, { error: "Agrega al menos una comida al día" })
    .min(1, "Agrega al menos una comida al día")
    .max(8, "Un día puede tener como máximo 8 comidas"),
});

export const mealPlanSchema = z
  .object({
    title: labeledText("el título del plan", 100),
    notes: labeledOptionalText("las notas del plan", 500),
    days: z
      .array(mealPlanDaySchema, { error: "Agrega al menos un día al plan" })
      .min(1, "Agrega al menos un día al plan")
      .max(7, "Un plan puede tener como máximo 7 días"),
  })
  .superRefine((plan, ctx) => {
    const seen = new Set<number>();
    plan.days.forEach((day, index) => {
      if (seen.has(day.dayNumber)) {
        ctx.addIssue({ code: "custom", path: ["days", index, "dayNumber"], message: `El día ${day.dayNumber} está repetido` });
      }
      seen.add(day.dayNumber);
    });
  });

export type MealPlanInput = z.infer<typeof mealPlanSchema>;
