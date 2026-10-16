import { auth } from "@clerk/nextjs/server";

// Llamadas a la API desde el servidor de Next (Server Components y Server Actions).
// El token de sesión de Clerk viaja en Authorization: Bearer; la API lo verifica (RF-06).

export type Role = "CLIENT" | "COACH" | "NUTRITIONIST" | "ADMIN";

export type Me = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
};

export const API_URL = process.env.API_URL ?? "http://localhost:4000";

export async function apiFetch(
  path: string,
  init: { method?: string; body?: unknown } = {},
) {
  const { getToken } = await auth();
  const token = await getToken();
  const hasBody = init.body !== undefined;
  return fetch(`${API_URL}${path}`, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
    },
    body: hasBody ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
}

// Perfil de quien inició sesión, o null si la API responde 401 o 403.
export async function getMe(): Promise<Me | null> {
  const res = await apiFetch("/me");
  if (!res.ok) return null;
  return res.json();
}
