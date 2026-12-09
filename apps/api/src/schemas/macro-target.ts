import { z } from "zod";
import { localeNumber, wholeNumberText } from "./common";

// Meta diaria de macronutrientes (RF-17, RNF-12). Actividad P12-1.
// RF-17 pide valores positivos; la base exige calories > 0 y macros ≥ 0 (migración 3).
// Máximos propuestos en la ficha y aplicados el 1/12/2026 para atrapar errores de tipeo:
// calorías hasta 10.000 y cada macro hasta 1.000 g. Todos se leen con el estándar de números
// ("2.450" son dos mil cuatrocientas cincuenta calorías).

export const MACRO_LIMITS = { maxCalories: 10000, maxGrams: 1000 };

const withThousands = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const calories = wholeNumberText("Escribe las calorías sin decimales, por ejemplo 2.450").pipe(localeNumber("2.450", "Escribe las calorías del día")).pipe(
  z.number().superRefine((value, ctx) => {
    if (!Number.isInteger(value)) {
      ctx.addIssue({ code: "custom", message: "Escribe las calorías sin decimales, por ejemplo 2.450" });
    } else if (value < 1 || value > MACRO_LIMITS.maxCalories) {
      ctx.addIssue({
        code: "custom",
        message: `Las calorías deben estar entre 1 y ${withThousands(MACRO_LIMITS.maxCalories)}`,
      });
    }
  }),
);

function grams(label: string, example: string) {
  return localeNumber(example, `Escribe ${label} en gramos`).pipe(
    z.number().superRefine((value, ctx) => {
      if (value < 0 || value > MACRO_LIMITS.maxGrams) {
        ctx.addIssue({
          code: "custom",
          message: `Escribe ${label} entre 0 y ${withThousands(MACRO_LIMITS.maxGrams)} g`,
        });
      }
    }),
  );
}

export const macroTargetSchema = z.object({
  calories,
  proteinG: grams("la proteína", "150"),
  carbsG: grams("los carbohidratos", "220,5"),
  fatG: grams("las grasas", "60"),
});
