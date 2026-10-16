"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api";

export type ChangeResult = { error?: string };

// RF-03: cambia el estado de una solicitud. La API valida el rol y la transición.
export async function changeLeadStatus(
  id: string,
  status: "CONTACTED" | "APPROVED" | "REJECTED",
): Promise<ChangeResult> {
  const res = await apiFetch(`/admin/leads/${id}`, {
    method: "PATCH",
    body: { status },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    return { error: body.error ?? "No se pudo cambiar el estado." };
  }
  // Vuelve a pedir la lista para mostrar el estado nuevo.
  revalidatePath("/app/admin/solicitudes");
  return {};
}
