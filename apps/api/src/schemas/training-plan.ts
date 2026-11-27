import { z } from "zod";
import { integerField, labeledOptionalText, labeledText } from "./common";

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

export const trainingExerciseSchema = z.object({
  exerciseId: z.uuid({ error: "Elige un ejercicio de la lista" }),
  // Obligatorio: integerField() nunca devuelve null aquí; pipe(z.number()) se lo dice a TypeScript.
  sets: integerField({ label: "las series", min: 1, max: 20 }).pipe(z.number()),
  reps,
  rir: integerField({ label: "el RIR", min: 0, max: 10, optional: true }),
  restSeconds: integerField({ label: "el descanso en segundos", min: 0, max: 900, optional: true }),
  tempo: labeledOptionalText("el tempo", 20),
  notes: labeledOptionalText("las notas del ejercicio", 300),
});

export const trainingDaySchema = z.object({
  name: labeledText("el nombre del día", 60),
  notes: labeledOptionalText("las notas del día", 500),
  exercises: z
    .array(trainingExerciseSchema, { error: "Agrega al menos un ejercicio al día" })
    .min(1, "Agrega al menos un ejercicio al día")
    .max(20, "Un día puede tener como máximo 20 ejercicios"),
});

export const trainingPlanSchema = z.object({
  title: labeledText("el título del plan", 100),
  notes: labeledOptionalText("las notas del plan", 500),
  days: z
    .array(trainingDaySchema, { error: "Agrega al menos un día al plan" })
    .min(1, "Agrega al menos un día al plan")
    .max(7, "Un plan puede tener como máximo 7 días"),
});

export type TrainingPlanInput = z.infer<typeof trainingPlanSchema>;
