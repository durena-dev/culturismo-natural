"use server";

import { API_URL } from "@/lib/api";

// Server Action: corre en el servidor de Next, no en el navegador.
// Envía la solicitud a la API (RF-02); la validación real la hace la API con Zod.

export type ApplyState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[]>;
  values?: Record<string, string>;
};

const FIELDS = [
  "fullName",
  "email",
  "whatsapp",
  "goal",
  "experience",
  "availability",
  "injuries",
  "message",
];

export async function submitLead(
  _previous: ApplyState,
  formData: FormData,
): Promise<ApplyState> {
  const values = Object.fromEntries(
    FIELDS.map((field) => [field, String(formData.get(field) ?? "")]),
  );

  let res: Response;
  try {
    res = await fetch(`${API_URL}/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
      cache: "no-store",
    });
  } catch {
    return {
      status: "error",
      message: "No se pudo conectar con el servidor. Intenta de nuevo.",
      values,
    };
  }

  if (res.ok) {
    return { status: "success" };
  }

  const body = await res.json().catch(() => ({}));
  return {
    status: "error",
    message: body.error ?? "No se pudo enviar la solicitud.",
    fieldErrors: body.fieldErrors,
    values,
  };
}
