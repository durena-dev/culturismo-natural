"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";

// Server Actions de citas (RF-27, RF-28). La API comprueba la asignación, que la fecha sea
// futura y que el cambio de estado sea válido para quien lo pide.

export type CreateAppointmentState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
  values?: Record<string, string>;
};

const FIELDS = ["startsAt", "durationMinutes", "type", "notes"];

// El profesional agenda con un cliente suyo. basePath: "/app/coach" o "/app/nutritionist".
export async function createAppointment(_previous: CreateAppointmentState, formData: FormData): Promise<CreateAppointmentState> {
  const clientId = String(formData.get("clientId") ?? "");
  const basePath = String(formData.get("basePath") ?? "");
  const values = Object.fromEntries(FIELDS.map((field) => [field, String(formData.get(field) ?? "").trim()]));
  if (!["/app/coach", "/app/nutritionist"].includes(basePath)) {
    return { status: "error", message: "Ruta inválida.", values };
  }
  let res: Response;
  try {
    res = await apiFetch(`/professional/clients/${encodeURIComponent(clientId)}/appointments`, { method: "POST", body: values });
  } catch {
    return { status: "error", message: "No se pudo conectar con el servidor. Intenta de nuevo.", values };
  }
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    return {
      status: "error",
      message: res.status === 403 ? "No tienes acceso a este cliente." : error.fieldErrors ? "Revisa los campos marcados." : (error.error ?? "No se pudo agendar la cita."),
      fieldErrors: error.fieldErrors,
      values,
    };
  }
  redirect(`${basePath}/clientes/${clientId}?cita=1`);
}

export type StatusResult = { ok: boolean; message?: string };

// Cualquiera de los dos participantes cambia el estado (confirmar, cancelar, completar).
export async function changeAppointmentStatus(id: string, status: string): Promise<StatusResult> {
  let res: Response;
  try {
    res = await apiFetch(`/appointments/${encodeURIComponent(id)}/status`, { method: "PATCH", body: { status } });
  } catch {
    return { ok: false, message: "No se pudo conectar con el servidor. Intenta de nuevo." };
  }
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    return { ok: false, message: res.status === 403 ? "No participas en esta cita." : (error.error ?? "No se pudo cambiar el estado.") };
  }
  revalidatePath("/app/citas");
  return { ok: true };
}
