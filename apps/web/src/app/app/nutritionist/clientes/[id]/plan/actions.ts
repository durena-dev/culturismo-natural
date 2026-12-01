"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { MealPlanDraft } from "@/lib/meal-plan";

// Server Action: guarda el plan alimenticio (RF-18). La validación real y la comprobación de
// que el cliente es de este nutricionista las hace la API; aquí solo se reenvía.

export type SaveMealPlanResult = {
  status: "error";
  message: string;
  // Errores por campo con su ruta: { "days.0.meals.1.items.0.quantity": "..." }.
  fieldErrors: Record<string, string>;
};

export async function saveMealPlan(clientId: string, draft: MealPlanDraft): Promise<SaveMealPlanResult> {
  // Se manda sin las "key", que solo sirven a React.
  const body = {
    title: draft.title,
    notes: draft.notes,
    days: draft.days.map((day) => ({
      dayNumber: day.dayNumber,
      name: day.name,
      meals: day.meals.map((meal) => ({
        mealType: meal.mealType,
        notes: meal.notes,
        items: meal.items.map((item) => ({ foodId: item.foodId, quantity: item.quantity, notes: item.notes })),
      })),
    })),
  };

  let res: Response;
  try {
    res = await apiFetch(`/professional/clients/${encodeURIComponent(clientId)}/meal-plan`, { method: "POST", body });
  } catch {
    return { status: "error", message: "No se pudo conectar con el servidor. Intenta de nuevo.", fieldErrors: {} };
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    const fieldErrors: Record<string, string> = {};
    for (const issue of (error.issues ?? []) as { path: string; message: string }[]) {
      fieldErrors[issue.path] ??= issue.message;
    }
    const count = Object.keys(fieldErrors).length;
    return {
      status: "error",
      message:
        res.status === 403
          ? "No tienes acceso a este cliente."
          : count > 1
            ? `Hay ${count} campos por corregir.`
            : count === 1
              ? "Hay 1 campo por corregir."
              : (error.error ?? "No se pudo guardar el plan."),
      fieldErrors,
    };
  }

  // redirect() lanza una excepción especial de Next: va fuera del try/catch.
  redirect(`/app/nutritionist/clientes/${clientId}`);
}
