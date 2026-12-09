import { z } from "zod";
import { labeledText, localeNumber, wholeNumberText } from "./common";
import { recentDate } from "./dates";
import { MEAL_TYPES } from "./meal-plan";

// Registro de una comida consumida (RF-20, RNF-12). Actividad P13-1.
// Guarda calorías y macros que estima el cliente, sin enlazar a Food (decisión 6 del modelo).
// Decisión del 1/12/2026: la fecha sigue la regla de P10 (no futura ni de hace más de 30 días).
// Límites para atrapar errores de tipeo: descripción hasta 200 caracteres; calorías enteras de
// 0 a 5.000 y cada macro de 0 a 500 g por comida. calories ≥ 0 y gramos ≥ 0 repiten los CHECK
// de la migración 3.

export const MEAL_LIMITS = { description: 200, maxCalories: 5000, maxGrams: 500 };

const withThousands = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const calories = wholeNumberText("Escribe las calorías sin decimales, por ejemplo 450").pipe(localeNumber("450", "Escribe las calorías de la comida")).pipe(
  z.number().superRefine((value, ctx) => {
    if (!Number.isInteger(value)) {
      ctx.addIssue({ code: "custom", message: "Escribe las calorías sin decimales, por ejemplo 450" });
    } else if (value < 0 || value > MEAL_LIMITS.maxCalories) {
      ctx.addIssue({ code: "custom", message: `Las calorías deben estar entre 0 y ${withThousands(MEAL_LIMITS.maxCalories)}` });
    }
  }),
);

function grams(label: string, example: string) {
  return localeNumber(example, `Escribe ${label} en gramos (0 si no tiene)`).pipe(
    z.number().superRefine((value, ctx) => {
      if (value < 0 || value > MEAL_LIMITS.maxGrams) {
        ctx.addIssue({ code: "custom", message: `Escribe ${label} entre 0 y ${MEAL_LIMITS.maxGrams} g` });
      }
    }),
  );
}

export const mealLogSchema = z.object({
  loggedOn: recentDate("Elige la fecha de la comida", "comidas"),
  mealType: z.enum(MEAL_TYPES, { error: "Elige el tipo de comida" }),
  description: labeledText("qué comiste", MEAL_LIMITS.description),
  calories,
  proteinG: grams("la proteína", "35"),
  carbsG: grams("los carbohidratos", "60,5"),
  fatG: grams("las grasas", "12"),
});
