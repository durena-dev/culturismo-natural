"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";

// Server Action: envía el check-in semanal (RF-23). La validación real (rangos y una vez por
// semana) la hace la API; el cliente se identifica por su sesión.

export type CheckInState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
  values?: Record<string, string>;
};

const FIELDS = ["week", "weightKg", "waistCm", "sleepHours", "avgDailySteps", "adherence", "mood", "notes"];

export async function sendCheckIn(_previous: CheckInState, formData: FormData): Promise<CheckInState> {
  const values = Object.fromEntries(FIELDS.map((field) => [field, String(formData.get(field) ?? "").trim()]));
  let res: Response;
  try {
    res = await apiFetch("/client/check-ins", { method: "POST", body: values });
  } catch {
    return { status: "error", message: "No se pudo conectar con el servidor. Intenta de nuevo.", values };
  }
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    return {
      status: "error",
      message:
        error.code === "SUBSCRIPTION_INACTIVE"
          ? "Necesitas una suscripción activa para enviar check-ins."
          : error.code === "CHECKIN_DUPLICATE"
            ? "Ya enviaste el check-in de esa semana. Elige la otra semana o revisa tu historial."
            : error.fieldErrors
              ? "Revisa los campos marcados."
              : (error.error ?? "No se pudo enviar el check-in."),
      fieldErrors: error.fieldErrors,
      values,
    };
  }
  redirect("/app/client/check-ins?enviado=1");
}
