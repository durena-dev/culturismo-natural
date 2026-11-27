import { apiFetch } from "@/lib/api";
import type { TrainingPlan } from "@/lib/training-plan";

// Plan de entrenamiento del cliente de la sesión (RF-14). Solo para el servidor (usa apiFetch):
// un componente "use client" no puede importar este archivo.
// Devuelve el plan, null si no tiene, o undefined si la API falló (para mostrar un error).
export async function getClientTrainingPlan(): Promise<TrainingPlan | null | undefined> {
  const res = await apiFetch("/client/training-plan");
  return res.ok ? res.json() : undefined;
}
