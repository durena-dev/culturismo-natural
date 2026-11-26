"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { ClientProfile } from "@/lib/client-profile";
import { formatNumber } from "@/lib/number";

// Server Action: guarda el perfil del cliente (RF-11). La validación real la hace la API con Zod;
// el cliente se identifica por su sesión, el formulario no manda ningún id.

export type ProfileState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[]>;
  values?: Record<string, string>;
};

const FIELDS = ["heightCm", "weightKg", "goal", "experienceLevel", "injuries", "availability"];

export async function saveProfile(
  _previous: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const values = Object.fromEntries(
    FIELDS.map((field) => [field, String(formData.get(field) ?? "").trim()]),
  );
  // Altura y peso van como texto: la API acepta "72,5" o "72.5" y explica cada error.
  let res: Response;
  try {
    res = await apiFetch("/client/profile", { method: "PUT", body: values });
  } catch {
    return {
      status: "error",
      message: "No se pudo conectar con el servidor. Intenta de nuevo.",
      values,
    };
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    return {
      status: "error",
      message: error.error ?? "No se pudo guardar tu perfil.",
      fieldErrors: error.fieldErrors,
      values,
    };
  }

  // Primera vez (onboarding): al panel. Edición: se queda y muestra el aviso.
  // redirect() lanza una excepción especial de Next: va fuera del try/catch.
  if (formData.get("mode") === "onboarding") {
    redirect("/app/client");
  }
  // Se muestra lo que quedó guardado: la API redondea a 2 decimales ("62,555" → "62,56").
  const saved: ClientProfile = await res.json();
  return {
    status: "success",
    values: {
      ...values,
      heightCm: saved.heightCm == null ? "" : formatNumber(saved.heightCm),
      weightKg: saved.weightKg == null ? "" : formatNumber(saved.weightKg),
    },
  };
}
