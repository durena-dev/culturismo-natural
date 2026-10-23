"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api";

// RF-10: alta y edición de coaches y nutricionistas. La API valida rol y datos.

export type FormState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[]>;
  values?: Record<string, string>;
};

const FIELDS = ["fullName", "email", "role", "phone", "specialty", "bio", "licenseNumber"];
const PATH = "/app/admin/profesionales";

function readForm(formData: FormData, fields: string[]) {
  return Object.fromEntries(
    fields.map((field) => [field, String(formData.get(field) ?? "")]),
  );
}

async function toState(res: Response, values: Record<string, string>): Promise<FormState> {
  if (res.ok) {
    revalidatePath(PATH);
    return { status: "success" };
  }
  const body = await res.json().catch(() => ({}));
  return {
    status: "error",
    message: body.error ?? "No se pudo guardar.",
    fieldErrors: body.fieldErrors,
    values,
  };
}

export async function createProfessional(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = readForm(formData, FIELDS);
  const res = await apiFetch("/admin/professionals", { method: "POST", body: values });
  return toState(res, values);
}

export async function updateProfessional(
  id: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = readForm(formData, FIELDS.filter((f) => f !== "email" && f !== "role"));
  const res = await apiFetch(`/admin/professionals/${id}`, { method: "PATCH", body: values });
  return toState(res, values);
}

export async function setProfessionalActive(
  id: string,
  isActive: boolean,
): Promise<{ error?: string }> {
  const res = await apiFetch(`/admin/professionals/${id}`, {
    method: "PATCH",
    body: { isActive },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    return { error: body.error ?? "No se pudo cambiar el estado." };
  }
  revalidatePath(PATH);
  return {};
}
