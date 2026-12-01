"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";

// Server Action: registra un entrenamiento (RF-15). La validación real la hace la API con Zod;
// el cliente se identifica por su sesión, el formulario no manda ningún id de persona.

export type WorkoutPayload = {
  performedOn: string;
  trainingDayId: string;
  notes: string;
  sets: { exerciseId: string; reps: string; weightKg: string }[];
};

export type SaveWorkoutResult = {
  status: "error";
  message: string;
  // Errores por campo con su ruta: { "sets.3.weightKg": "El peso debe ..." }.
  fieldErrors: Record<string, string>;
};

export async function saveWorkout(payload: WorkoutPayload): Promise<SaveWorkoutResult> {
  let res: Response;
  try {
    res = await apiFetch("/client/workouts", { method: "POST", body: payload });
  } catch {
    return {
      status: "error",
      message: "No se pudo conectar con el servidor. Intenta de nuevo.",
      fieldErrors: {},
    };
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    if (error.code === "SUBSCRIPTION_INACTIVE") {
      return {
        status: "error",
        message: "Necesitas una suscripción activa para registrar entrenamientos.",
        fieldErrors: {},
      };
    }
    const fieldErrors: Record<string, string> = {};
    for (const issue of (error.issues ?? []) as { path: string; message: string }[]) {
      fieldErrors[issue.path] ??= issue.message;
    }
    const count = Object.keys(fieldErrors).length;
    return {
      status: "error",
      message:
        count > 1
          ? `Hay ${count} campos por corregir.`
          : count === 1
            ? "Hay 1 campo por corregir."
            : (error.error ?? "No se pudo guardar el entrenamiento."),
      fieldErrors,
    };
  }

  // redirect() lanza una excepción especial de Next: va fuera del try/catch.
  redirect("/app/client/entrenamiento/historial?guardado=1");
}
