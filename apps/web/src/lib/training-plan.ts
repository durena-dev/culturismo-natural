// Plan de entrenamiento (RF-13, RF-14). Tipos y formatos compartidos.
// Archivo sin dependencias del servidor: lo importan Server Components y el formulario
// ("use client"). No debe importar "@/lib/api" (usa Clerk del lado del servidor).

// Catálogo (GET /exercises).
export type Exercise = {
  id: string;
  name: string;
  muscleGroup: string | null;
  equipment: string | null;
};

// Plan activo tal como lo devuelve la API (P9-1).
export type TrainingPlanExercise = {
  id: string;
  position: number;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string | null;
  sets: number;
  reps: string;
  rir: number | null;
  restSeconds: number | null;
  tempo: string | null;
  notes: string | null;
};

export type TrainingPlanDay = {
  id: string;
  position: number;
  name: string;
  notes: string | null;
  exercises: TrainingPlanExercise[];
};

export type TrainingPlan = {
  id: string;
  title: string;
  notes: string | null;
  coachName: string;
  createdAt: string;
  days: TrainingPlanDay[];
};

// Lo que el coach edita en el formulario: todo como texto, igual que lo escribe.
// La API convierte y valida (series "4" → 4). "key" solo sirve a React para las listas.
export type ExerciseDraft = {
  key: string;
  exerciseId: string;
  sets: string;
  reps: string;
  rir: string;
  restSeconds: string;
  tempo: string;
  notes: string;
};

export type DayDraft = {
  key: string;
  name: string;
  notes: string;
  exercises: ExerciseDraft[];
};

export type PlanDraft = {
  title: string;
  notes: string;
  days: DayDraft[];
};

// Mismos máximos que la API (apps/api/src/schemas/training-plan.ts).
export const PLAN_LIMITS = {
  title: 100,
  planNotes: 500,
  dayName: 60,
  dayNotes: 500,
  exerciseNotes: 300,
  tempo: 20,
  days: 7,
  exercisesPerDay: 20,
};

// Descanso legible: 45 → "45 s", 90 → "1 min 30 s", 120 → "2 min".
export function formatRest(seconds: number | null) {
  if (seconds == null) return "—";
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest === 0 ? `${minutes} min` : `${minutes} min ${rest} s`;
}

// "4 × 8-10" (series por repeticiones).
export function formatSetsReps(sets: number, reps: string) {
  return `${sets} × ${reps}`;
}
