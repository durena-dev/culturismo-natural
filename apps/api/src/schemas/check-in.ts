import { z } from "zod";
import { labeledOptionalText, labeledText, parseLocaleNumber, roundTo2 } from "./common";

// Check-in semanal (RF-23, RNF-12). Actividad P16-1.
// Rangos del modelo de datos (propuestos, pregunta abierta 12) y CHECK de la migración 4:
// peso 30–300 kg, cintura 40–250 cm, sueño 0–24 h, pasos promedio por día 0–100.000,
// adherencia 0–100 y ánimo 1–5. Todo es opcional menos la semana.
// Decisión del 1/12/2026: solo la semana actual o la anterior; la API calcula su lunes.

const withThousands = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// Número opcional con el estándar de la app ("62,5", "8.500"); vacío o ausente queda null.
// label va en minúscula con artículo ("el peso") para armar "Escribe el peso entre 30 y 300 kg".
function optionalMeasure(opts: { label: string; unit: string; min: number; max: number; example: string; integer?: boolean }) {
  const { label, unit, min, max, example, integer = false } = opts;
  const range = `Escribe ${label} entre ${withThousands(min)} y ${withThousands(max)}${unit ? ` ${unit}` : ""}`;
  return z
    .union([z.string(), z.number(), z.null()])
    .optional()
    .transform((input, ctx) => {
      if (input === undefined || input === null) return null;
      let value: number;
      if (typeof input === "number") {
        value = roundTo2(input);
      } else {
        if (input.trim() === "") return null;
        if (integer && input.includes(",")) {
          // "10,000" no es un entero: sin esto se leía como 10 (QA del 8/12/2026).
          ctx.addIssue({ code: "custom", message: `Escribe ${label} sin decimales, por ejemplo ${example}` });
          return z.NEVER;
        }
        const parsed = parseLocaleNumber(input.trim(), example);
        if (!parsed.ok) {
          ctx.addIssue({ code: "custom", message: parsed.message });
          return z.NEVER;
        }
        value = parsed.value;
      }
      if (integer && !Number.isInteger(value)) {
        ctx.addIssue({ code: "custom", message: `Escribe ${label} sin decimales, por ejemplo ${example}` });
        return z.NEVER;
      }
      if (value < min || value > max) {
        ctx.addIssue({ code: "custom", message: range });
        return z.NEVER;
      }
      return value;
    });
}

export const checkInSchema = z.object({
  week: z.enum(["current", "previous"], { error: "Elige la semana: esta o la anterior" }),
  weightKg: optionalMeasure({ label: "el peso", unit: "kg", min: 30, max: 300, example: "62,5" }),
  waistCm: optionalMeasure({ label: "la cintura", unit: "cm", min: 40, max: 250, example: "78" }),
  sleepHours: optionalMeasure({ label: "las horas de sueño", unit: "h", min: 0, max: 24, example: "7,5" }),
  avgDailySteps: optionalMeasure({ label: "los pasos por día", unit: "", min: 0, max: 100000, example: "8.500", integer: true }),
  adherence: optionalMeasure({ label: "la adherencia", unit: "%", min: 0, max: 100, example: "80", integer: true }),
  mood: optionalMeasure({ label: "el ánimo", unit: "", min: 1, max: 5, example: "4", integer: true }),
  notes: labeledOptionalText("las notas", 1000),
});

export const checkInCommentSchema = z.object({
  body: labeledText("el comentario", 1000),
});
