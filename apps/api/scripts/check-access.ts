// Prueba de control de acceso de toda la API (RF-06, RNF-01, RNF-02). Actividad P18-1.
// Uso (desde la raíz, con la API corriendo en localhost:4000): pnpm dev:check-access
//
// Recorre las rutas privadas sin sesión y con las cuentas de prueba (+clerk_test de
// pnpm dev:reset): Laura y Mario (clientes), Andrés (coach de Laura), Beatriz (coach de Mario)
// y Natalia (nutricionista de los dos). Las rutas de profesional apuntan a Laura.
// - Sin sesión, toda ruta privada debe responder 401.
// - Quien no tiene permiso debe recibir 403 (nunca 2xx ni 400: no debe ni validar los datos).
// - Quien sí tiene permiso no debe recibir 401 ni 403.
// No cambia datos: las escrituras van con cuerpo vacío, así que quien tiene permiso recibe 400.
// No usa cuentas ADMIN: las rutas de administración se comprueban como "negadas" a los demás.
import { clerkClient } from "@clerk/express";
import { prisma } from "../src/db";

const API = process.env.API_TEST_URL ?? "http://localhost:4000";
const accounts = {
  laura: "cliente.a+clerk_test@example.com",
  mario: "cliente.b+clerk_test@example.com",
  andres: "coach.a+clerk_test@example.com",
  beatriz: "coach.b+clerk_test@example.com",
  natalia: "nutri.a+clerk_test@example.com",
} as const;
type Who = keyof typeof accounts;
const everyone: Who[] = ["laura", "mario", "andres", "beatriz", "natalia"];

type Case = { method: string; path: string; allow: Who[] };

async function main() {
  const profiles = {} as Record<Who, { id: string; clerkUserId: string }>;
  for (const who of everyone) {
    const p = await prisma.profile.findFirst({ where: { email: accounts[who] } });
    if (!p) throw new Error(`Falta la cuenta ${accounts[who]}. Corre pnpm dev:reset --confirmar.`);
    profiles[who] = p;
  }
  const laura = profiles.laura.id;
  const fake = "00000000-0000-4000-8000-000000000000";
  const pro = (path: string) => `/professional/clients/${laura}${path}`;
  const clients: Who[] = ["laura", "mario"];

  const cases: Case[] = [
    { method: "GET", path: "/me", allow: everyone },
    // Administración (RF-03, RF-10): nadie de estos roles.
    { method: "GET", path: "/admin/leads", allow: [] },
    { method: "PATCH", path: `/admin/leads/${fake}`, allow: [] },
    { method: "GET", path: "/admin/professionals", allow: [] },
    { method: "POST", path: "/admin/professionals", allow: [] },
    { method: "GET", path: "/admin/clients", allow: [] },
    // Cliente: solo los clientes (con su propio req.profile).
    { method: "GET", path: "/client/subscription", allow: clients },
    { method: "GET", path: "/client/profile", allow: clients },
    { method: "PUT", path: "/client/profile", allow: clients },
    { method: "GET", path: "/client/training-plan", allow: clients },
    { method: "GET", path: "/client/workouts", allow: clients },
    { method: "GET", path: "/client/macro-target", allow: clients },
    { method: "GET", path: "/client/meal-plan", allow: clients },
    { method: "GET", path: "/client/meals", allow: clients },
    { method: "GET", path: "/client/check-ins", allow: clients },
    { method: "GET", path: "/client/pdf/plan-entrenamiento", allow: clients },
    // Catálogos: cualquiera con sesión.
    { method: "GET", path: "/exercises", allow: everyone },
    { method: "GET", path: "/foods", allow: everyone },
    // Profesional sobre Laura: Andrés (coach) y Natalia (nutricionista) según la función.
    { method: "GET", path: "/professional/clients", allow: ["andres", "beatriz", "natalia"] },
    { method: "GET", path: pro(""), allow: ["andres", "natalia"] },
    { method: "GET", path: pro("/training-plan"), allow: ["andres"] },
    { method: "POST", path: pro("/training-plan"), allow: ["andres"] },
    { method: "GET", path: pro("/workouts"), allow: ["andres"] },
    { method: "GET", path: pro("/macro-target"), allow: ["andres", "natalia"] },
    { method: "PUT", path: pro("/macro-target"), allow: ["natalia"] },
    { method: "GET", path: pro("/meal-plan"), allow: ["andres", "natalia"] },
    { method: "POST", path: pro("/meal-plan"), allow: ["natalia"] },
    { method: "GET", path: pro("/meals"), allow: ["natalia"] },
    { method: "GET", path: pro("/check-ins"), allow: ["andres", "natalia"] },
    { method: "POST", path: pro("/appointments"), allow: ["andres", "natalia"] },
    { method: "GET", path: pro("/pdf/plan-entrenamiento"), allow: ["andres"] },
    { method: "GET", path: pro("/pdf/plan-alimenticio"), allow: ["andres", "natalia"] },
    { method: "GET", path: "/professional/check-ins/pendientes", allow: ["andres", "beatriz", "natalia"] },
    // Recursos ajenos o inexistentes: siempre 403 (no se revela si existen).
    { method: "GET", path: `/professional/check-ins/${fake}`, allow: [] },
    { method: "POST", path: `/professional/check-ins/${fake}/comments`, allow: [] },
    { method: "GET", path: `/check-in-photos/${fake}`, allow: [] },
    { method: "PATCH", path: `/appointments/${fake}/status`, allow: [] },
    // Mensajes con Laura: sus profesionales; ella consigo misma no.
    { method: "GET", path: "/conversations", allow: everyone },
    { method: "GET", path: `/conversations/${laura}/messages`, allow: ["andres", "natalia"] },
    { method: "POST", path: `/conversations/${laura}/messages`, allow: ["andres", "natalia"] },
    { method: "GET", path: "/appointments", allow: everyone },
  ];

  const sessions: string[] = [];
  const tokens = {} as Record<Who, string>;
  for (const who of everyone) {
    const session = await clerkClient.sessions.createSession({ userId: profiles[who].clerkUserId });
    sessions.push(session.id);
    tokens[who] = (await clerkClient.sessions.getToken(session.id)).jwt;
  }

  const call = async (method: string, path: string, token?: string) => {
    const res = await fetch(API + path, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: method === "GET" ? undefined : "{}",
    });
    await res.arrayBuffer();
    return res.status;
  };

  let checks = 0;
  const failures: string[] = [];
  try {
    for (const c of cases) {
      const anonymous = await call(c.method, c.path);
      checks++;
      if (anonymous !== 401) failures.push(`${c.method} ${c.path} sin sesión → ${anonymous} (se esperaba 401)`);
      for (const who of everyone) {
        const status = await call(c.method, c.path, tokens[who]);
        checks++;
        const allowed = c.allow.includes(who);
        if (allowed && (status === 401 || status === 403)) failures.push(`${c.method} ${c.path} ${who} → ${status} (debía poder)`);
        if (!allowed && status !== 403) failures.push(`${c.method} ${c.path} ${who} → ${status} (se esperaba 403)`);
      }
    }
  } finally {
    for (const id of sessions) await clerkClient.sessions.revokeSession(id).catch(() => {});
  }

  console.log(`${cases.length} rutas × 6 (sin sesión y 5 cuentas) = ${checks} comprobaciones.`);
  if (failures.length === 0) {
    console.log("Todo bien: cada ruta solo deja entrar a quien debe.");
  } else {
    console.log(`${failures.length} fallas:`);
    failures.forEach((f) => console.log(`  FALLA ${f}`));
    process.exitCode = 1;
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
