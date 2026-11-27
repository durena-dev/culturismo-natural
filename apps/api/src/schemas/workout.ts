import { z } from "zod";
import { integerField, labeledOptionalText, localeNumber } from "./common";
import { addDays, isIsoDate, todayInCostaRica } from "../dates";

// Registro de un entrenamiento realizado (RF-15, RNF-12). Actividad P10-1.
// Decisiones aprobadas el 26/11/2026: la fecha no puede ser futura ni de hace más de 30 días
// (en la zona de Costa Rica) y el peso por serie va de 0 a 500 kg (0 = peso corporal).
// reps ≥ 0 y weight_kg ≥ 0 repiten los CHECK de la migración 2. El número de serie lo
// calcula la API por ejercicio (1, 2, 3...) según el orden en que llegan.

export const MAX_DAYS_BACK = 30;
export const MAX_WEIGHT_KG = 500;

const performedOn = z
  .string({ error: "Elige la fecha del entrenamiento" })
  .trim()
  .superRefine((text, ctx) => {
    if (!isIsoDate(text)) {
      ctx.addIssue({ code: "custom", message: "Elige una fecha válida" });
      return;
    }
    const today = todayInCostaRica();
    if (text > today) {
      ctx.addIssue({ code: "custom", message: "La fecha no puede ser futura" });
    } else if (text < addDays(today, -MAX_DAYS_BACK)) {
      ctx.addIssue({
        code: "custom",
        message: `Solo puedes registrar entrenamientos de los últimos ${MAX_DAYS_BACK} días`,
      });
    }
  });

const weightKg = localeNumber("62,5", "Escribe el peso en kg (0 si es peso corporal)").pipe(
  z.number().superRefine((value, ctx) => {
    if (value < 0 || value > MAX_WEIGHT_KG) {
      ctx.addIssue({
        code: "custom",
        message: `El peso debe estar entre 0 y ${MAX_WEIGHT_KG} kg (0 si es peso corporal)`,
      });
    }
  }),
);

export const workoutSetSchema = z.object({
  exerciseId: z.uuid({ error: "Elige un ejercicio de la lista" }),
  // Obligatorio: integerField() nunca devuelve null aquí; pipe(z.number()) se lo dice a TypeScript.
  reps: integerField({ label: "las repeticiones", min: 0, max: 999 }).pipe(z.number()),
  weightKg,
  notes: labeledOptionalText("las notas de la serie", 300),
});

export const workoutSchema = z.object({
  performedOn,
  // Día del plan que entrenó; vacío si entrenó algo fuera del plan.
  trainingDayId: z
    .union([z.uuid({ error: "Elige un día de tu plan" }), z.literal(""), z.null()])
    .optional()
    .transform((value) => value || null),
  notes: labeledOptionalText("las notas del entrenamiento", 500),
  sets: z
    .array(workoutSetSchema, { error: "Registra al menos una serie" })
    .min(1, "Registra al menos una serie")
    .max(100, "Un entrenamiento puede tener como máximo 100 series"),
});

export type WorkoutInput = z.infer<typeof workoutSchema>;

// Rango del historial: ?desde=AAAA-MM-DD&hasta=AAAA-MM-DD. Sin rango, las últimas 4 semanas
// (decisión del 26/11/2026).
export const DEFAULT_HISTORY_DAYS = 28;

export const historyQuerySchema = z
  .object({
    desde: z.string().optional(),
    hasta: z.string().optional(),
  })
  .transform((query, ctx) => {
    const hasta = query.hasta || todayInCostaRica();
    const desde = query.desde || addDays(hasta, -(DEFAULT_HISTORY_DAYS - 1));
    for (const [name, value] of [["desde", desde], ["hasta", hasta]] as const) {
      if (!isIsoDate(value)) {
        ctx.addIssue({ code: "custom", path: [name], message: "Usa una fecha válida (AAAA-MM-DD)" });
        return z.NEVER;
      }
    }
    if (desde > hasta) {
      ctx.addIssue({
        code: "custom",
        path: ["desde"],
        message: "La fecha inicial no puede ser posterior a la final",
      });
      return z.NEVER;
    }
    return { desde, hasta };
  });
