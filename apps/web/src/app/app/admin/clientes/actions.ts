"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api";

export type AssignState = { status: "idle" | "error" | "success"; message?: string };

// RF-10: cambia el coach o el nutricionista vigente de un cliente.
export async function assignProfessional(
  clientId: string,
  role: "COACH" | "NUTRITIONIST",
  _previous: AssignState,
  formData: FormData,
): Promise<AssignState> {
  const value = String(formData.get("professionalId") ?? "");
  const res = await apiFetch(`/admin/clients/${clientId}/assignments`, {
    method: "PUT",
    body: { role, professionalId: value || null },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    return { status: "error", message: body.error ?? "No se pudo guardar." };
  }
  revalidatePath("/app/admin/clientes");
  revalidatePath("/app/admin/profesionales");
  return { status: "success" };
}
