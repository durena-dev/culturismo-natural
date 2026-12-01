// Entrenamientos realizados (RF-15, RF-16). Tipos y formatos compartidos.
// Archivo sin dependencias del servidor: lo importan Server Components y el formulario
// ("use client"). No debe importar "@/lib/api" (usa Clerk del lado del servidor).

export type WorkoutSet = {
  id: string;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string | null;
  setNumber: number;
  reps: number;
  weightKg: number;
  notes: string | null;
};

export type Workout = {
  id: string;
  performedOn: string; // "AAAA-MM-DD"
  trainingDay: { id: string; name: string } | null;
  notes: string | null;
  createdAt: string;
  sets: WorkoutSet[];
};

// Respuesta de GET /client/workouts y GET /professional/clients/:id/workouts.
export type WorkoutHistory = { desde: string; hasta: string; workouts: Workout[] };

// Mismos límites que la API (apps/api/src/schemas/workout.ts).
export const WORKOUT_LIMITS = { daysBack: 30, maxWeightKg: 500, notes: 500, setNotes: 300 };

const TIME_ZONE = "America/Costa_Rica";

// Hoy en Costa Rica como "AAAA-MM-DD" (la API usa la misma zona).
export function todayInCostaRica(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);
}

export function addDays(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// "AAAA-MM-DD" → "jueves, 26 de noviembre de 2026". Se formatea en UTC porque la fecha no
// tiene hora: en la zona local podría correrse al día anterior.
const dayFormat = new Intl.DateTimeFormat("es-CR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
export function formatDay(isoDate: string) {
  return dayFormat.format(new Date(`${isoDate}T00:00:00Z`));
}

// Series agrupadas por ejercicio, en el orden en que llegan de la API.
export function groupSetsByExercise(sets: WorkoutSet[]) {
  const groups = new Map<string, { exerciseName: string; muscleGroup: string | null; sets: WorkoutSet[] }>();
  for (const set of sets) {
    const group = groups.get(set.exerciseId) ?? {
      exerciseName: set.exerciseName,
      muscleGroup: set.muscleGroup,
      sets: [],
    };
    group.sets.push(set);
    groups.set(set.exerciseId, group);
  }
  return [...groups.values()];
}

// Lo que el cliente edita en el formulario: todo como texto, igual que lo escribe.
// "key" solo sirve a React para las listas; "target" es lo que pide el plan (por ejemplo "8-10").
export type SetDraft = { key: string; reps: string; weightKg: string };
export type ExerciseBlockDraft = {
  key: string;
  exerciseId: string;
  target: string | null;
  sets: SetDraft[];
};
