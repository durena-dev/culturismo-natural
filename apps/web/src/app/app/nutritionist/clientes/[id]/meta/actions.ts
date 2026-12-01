"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";

// Server Action: guarda la meta diaria de un cliente (RF-17). La validación real y la
// comprobación de que el cliente es de este nutricionista las hace la API.

export type MacroTargetState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
  values?: Record<string, string>;
};

const FIELDS = ["calories", "proteinG", "carbsG", "fatG"];

export async function saveMacroTarget(
  _previous: MacroTargetState,
  formData: FormData,
): Promise<MacroTargetState> {
  const clientId = String(formData.get("clientId") ?? "");
  const values = Object.fromEntries(FIELDS.map((field) => [field, String(formData.get(field) ?? "").trim()]));

  let res: Response;
  try {
    res = await apiFetch(`/professional/clients/${encodeURIComponent(clientId)}/macro-target`, {
      method: "PUT",
      body: values,
    });
  } catch {
    return { status: "error", message: "No se pudo conectar con el servidor. Intenta de nuevo.", values };
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    return {
      status: "error",
      message:
        res.status === 403
          ? "No tienes acceso a este cliente."
          : error.fieldErrors
            ? "Revisa los campos marcados."
            : (error.error ?? "No se pudo guardar la meta."),
      fieldErrors: error.fieldErrors,
      values,
    };
  }

  // redirect() lanza una excepción especial de Next: va fuera del try/catch.
  redirect(`/app/nutritionist/clientes/${clientId}`);
}
