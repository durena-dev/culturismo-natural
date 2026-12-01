"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";

// Server Action: el coach o el nutricionista comenta un check-in (RF-25); queda "revisado".
// La API comprueba que el cliente del check-in esté asignado a quien comenta.
// La usan las páginas de check-ins de los dos roles (basePath: "/app/coach" o "/app/nutritionist").

export type CommentState = { status: "idle" | "error"; message?: string; body?: string };

export async function commentCheckIn(_previous: CommentState, formData: FormData): Promise<CommentState> {
  const checkInId = String(formData.get("checkInId") ?? "");
  const basePath = String(formData.get("basePath") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!["/app/coach", "/app/nutritionist"].includes(basePath)) {
    return { status: "error", message: "Ruta inválida.", body };
  }
  let res: Response;
  try {
    res = await apiFetch(`/professional/check-ins/${encodeURIComponent(checkInId)}/comments`, { method: "POST", body: { body } });
  } catch {
    return { status: "error", message: "No se pudo conectar con el servidor. Intenta de nuevo.", body };
  }
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    return {
      status: "error",
      message: res.status === 403 ? "No tienes acceso a este check-in." : (error.fieldErrors?.body?.[0] ?? error.error ?? "No se pudo guardar el comentario."),
      body,
    };
  }
  redirect(`${basePath}/check-ins/${checkInId}?comentado=1`);
}
