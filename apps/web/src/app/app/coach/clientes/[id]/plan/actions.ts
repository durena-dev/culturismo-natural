"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { PlanDraft } from "@/lib/training-plan";

// Server Action: guarda el plan de entrenamiento (RF-13). La validación real la hace la API
// con Zod y la asignación coach–cliente también (hasActiveAssignment): aquí solo se reenvía.

export type SavePlanResult = {
  status: "error";
  message: string;
  // Errores por campo con su ruta en el plan: { "days.0.exercises.1.reps": "Escribe ..." }.
  fieldErrors: Record<string, string>;
};

export async function saveTrainingPlan(
  clientId: string,
  draft: PlanDraft,
): Promise<SavePlanResult> {
  // Se manda tal como lo escribió el coach (sin "key", que solo sirve a React).
  const body = {
    title: draft.title,
    notes: draft.notes,
    days: draft.days.map((day) => ({
      name: day.name,
      notes: day.notes,
      exercises: day.exercises.map((item) => ({
        exerciseId: item.exerciseId,
        sets: item.sets,
        reps: item.reps,
        rir: item.rir,
        restSeconds: item.restSeconds,
        tempo: item.tempo,
        notes: item.notes,
      })),
    })),
  };

  let res: Response;
  try {
    res = await apiFetch(
      `/professional/clients/${encodeURIComponent(clientId)}/training-plan`,
      { method: "POST", body },
    );
  } catch {
    return {
      status: "error",
      message: "No se pudo conectar con el servidor. Intenta de nuevo.",
      fieldErrors: {},
    };
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    const fieldErrors: Record<string, string> = {};
    for (const issue of (error.issues ?? []) as { path: string; message: string }[]) {
      fieldErrors[issue.path] ??= issue.message; // el primero de cada campo
    }
    const count = Object.keys(fieldErrors).length;
    return {
      status: "error",
      message:
        res.status === 403
          ? "No tienes acceso a este cliente."
          : count > 0
            ? count === 1
              ? "Hay 1 campo por corregir."
              : `Hay ${count} campos por corregir.`
            : (error.error ?? "No se pudo guardar el plan."),
      fieldErrors,
    };
  }

  // redirect() lanza una excepción especial de Next: va fuera del try/catch.
  redirect(`/app/coach/clientes/${clientId}`);
}
