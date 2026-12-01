"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";

// Server Action: registra una comida (RF-20). La validación real la hace la API con Zod; el
// cliente se identifica por su sesión.

export type MealLogState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
  values?: Record<string, string>;
};

const FIELDS = ["loggedOn", "mealType", "description", "calories", "proteinG", "carbsG", "fatG"];

export async function saveMealLog(_previous: MealLogState, formData: FormData): Promise<MealLogState> {
  const values = Object.fromEntries(FIELDS.map((field) => [field, String(formData.get(field) ?? "").trim()]));
  let res: Response;
  try {
    res = await apiFetch("/client/meals", { method: "POST", body: values });
  } catch {
    return { status: "error", message: "No se pudo conectar con el servidor. Intenta de nuevo.", values };
  }
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    return {
      status: "error",
      message:
        error.code === "SUBSCRIPTION_INACTIVE"
          ? "Necesitas una suscripción activa para registrar comidas."
          : error.fieldErrors
            ? "Revisa los campos marcados."
            : (error.error ?? "No se pudo guardar la comida."),
      fieldErrors: error.fieldErrors,
      values,
    };
  }
  // Vuelve a la página con el aviso y el resumen del día que se registró.
  redirect(`/app/client/nutricion/comidas?guardado=1&desde=${values.loggedOn}&hasta=${values.loggedOn}`);
}
