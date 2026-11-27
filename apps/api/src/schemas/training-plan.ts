import { z } from "zod";

// Validación del plan de entrenamiento (RF-13, RNF-12). Actividad P9-1.
// Los límites (largos, días, ejercicios, series, descanso) son propuestas aprobadas el
// 26/11/2026; sets > 0 y rir entre 0 y 10 repiten los CHECK de la migración 2.
// Las posiciones de días y ejercicios no vienen del navegador: la API las calcula por orden.

// Repeticiones (decisión 7 del modelo): "10", "8-10", "12-10-8" o "fallo".
// Cada número va de 1 a 999; los espacios alrededor del guion se quitan ("8 - 10" → "8-10").
const REPS = /^[1-9]\d{0,2}(-[1-9]\d{0,2})*$/;
const REPS_MESSAGE = "Escribe las repeticiones como 10, 8-10, 12-10-8 o fallo";

const reps = z
  .string({ error: REPS_MESSAGE })
  .transform((text) => text.trim().replace(/\s*-\s*/g, "-").toLowerCase())
  .refine((text) => text === "fallo" || REPS.test(text), { message: REPS_MESSAGE });

// Entero escrito en un formulario: llega como número o como texto ("12").
// Si optional y viene vacío, queda null.
function integer(opts: { label: string; min: number; max: number; optional?: boolean }) {
  const { label, min, max, optional = false } = opts;
  const range = `Escribe ${label} como un número entero entre ${min} y ${max}`;
  return z
    .union([z.number(), z.string(), z.null()])
    // .optional() antes del transform: en Zod 4 un campo que no viene en el JSON solo se
    // acepta si el esquema es opcional; así llega como undefined y se decide abajo.
    .optional()
    .transform((input, ctx) => {
      const text = typeof input === "number" ? String(input) : (input ?? "").trim();
      if (text === "") {
        if (optional) return null;
        ctx.addIssue({ code: "custom", message: `Escribe ${label}` });
        return z.NEVER;
      }
      if (!/^\d+$/.test(text)) {
        ctx.addIssue({ code: "custom", message: `${range}, sin decimales ni letras` });
        return z.NEVER;
      }
      const value = Number(text);
      if (value < min || value > max) {
        ctx.addIssue({ code: "custom", message: range });
        return z.NEVER;
      }
      return value;
    });
}

// Texto obligatorio con largo máximo.
function requiredText(label: string, max: number) {
  return z
    .string({ error: `Escribe ${label}` })
    .trim()
    .min(1, `Escribe ${label}`)
    .max(max, `Usa como máximo ${max} caracteres en ${label}`);
}

// Texto opcional: vacío o ausente queda null.
function optionalText(label: string, max: number) {
  return z
    .string()
    .trim()
    .max(max, `Usa como máximo ${max} caracteres en ${label}`)
    .nullish()
    .transform((text) => (text ? text : null));
}

export const trainingExerciseSchema = z.object({
  exerciseId: z.uuid({ error: "Elige un ejercicio de la lista" }),
  // Obligatorio: integer() nunca devuelve null aquí; pipe(z.number()) se lo dice a TypeScript.
  sets: integer({ label: "las series", min: 1, max: 20 }).pipe(z.number()),
  reps,
  rir: integer({ label: "el RIR", min: 0, max: 10, optional: true }),
  restSeconds: integer({ label: "el descanso en segundos", min: 0, max: 900, optional: true }),
  tempo: optionalText("el tempo", 20),
  notes: optionalText("las notas del ejercicio", 300),
});

export const trainingDaySchema = z.object({
  name: requiredText("el nombre del día", 60),
  notes: optionalText("las notas del día", 500),
  exercises: z
    .array(trainingExerciseSchema, { error: "Agrega al menos un ejercicio al día" })
    .min(1, "Agrega al menos un ejercicio al día")
    .max(20, "Un día puede tener como máximo 20 ejercicios"),
});

export const trainingPlanSchema = z.object({
  title: requiredText("el título del plan", 100),
  notes: optionalText("las notas del plan", 500),
  days: z
    .array(trainingDaySchema, { error: "Agrega al menos un día al plan" })
    .min(1, "Agrega al menos un día al plan")
    .max(7, "Un plan puede tener como máximo 7 días"),
});

export type TrainingPlanInput = z.infer<typeof trainingPlanSchema>;
