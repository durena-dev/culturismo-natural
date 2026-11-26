import { apiFetch } from "@/lib/api";
import { formatNumber } from "@/lib/number";

// Perfil del cliente (RF-11). Solo para el servidor (usa apiFetch, que lee la sesión de Clerk):
// un componente "use client" no puede importar este archivo. Los textos de experiencia
// están aparte, en "@/lib/experience".

export type ClientProfile = {
  heightCm: number | null;
  weightKg: number | null;
  goal: string | null;
  experienceLevel: string | null;
  injuries: string | null;
  availability: string | null;
  onboardingCompleted: boolean;
  updatedAt: string;
};

// Respuesta de GET /client/profile. "suggested" trae datos de su solicitud mientras no lo complete.
export type ClientProfileResponse = {
  profile: ClientProfile | null;
  suggested: { goal: string; injuries: string | null; availability: string } | null;
};

export async function getClientProfile(): Promise<ClientProfileResponse | null> {
  const res = await apiFetch("/client/profile");
  return res.ok ? res.json() : null;
}

// Valores iniciales del formulario: el perfil guardado o, la primera vez, lo de su solicitud.
export function profileFormValues(data: ClientProfileResponse): Record<string, string> {
  const source = data.profile ?? data.suggested;
  const profile = data.profile;
  return {
    // Estándar de números (docs/guia-estilos.md, 6.1): "62,50".
    heightCm: profile?.heightCm == null ? "" : formatNumber(profile.heightCm),
    weightKg: profile?.weightKg == null ? "" : formatNumber(profile.weightKg),
    goal: source?.goal ?? "",
    experienceLevel: profile?.experienceLevel ?? "",
    injuries: source?.injuries ?? "",
    availability: source?.availability ?? "",
  };
}
