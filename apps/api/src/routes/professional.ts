import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";
import { hasActiveAssignment } from "../access";
import { ACCESS_STATUSES, currentSubscription } from "../subscription";
import { toClientProfileDto } from "./client-profile";

// Rutas del coach y del nutricionista. Cada uno ve solo a sus clientes (RF-10, RNF-02).
// RF-12 (P8): cada cliente con su perfil y su estado (perfil completo y suscripción).
export const professionalRouter = Router();
professionalRouter.use(requireRole("COACH", "NUTRITIONIST"));

const clientSelect = {
  id: true,
  fullName: true,
  email: true,
  lead: { select: { whatsapp: true } },
  clientProfile: true,
} as const;

// Estado de la suscripción del cliente: la misma regla de acceso que usa la API (P6).
async function subscriptionState(clientId: string) {
  const subscription = await currentSubscription(clientId);
  return {
    subscriptionStatus: subscription?.status ?? null,
    hasAccess: subscription ? ACCESS_STATUSES.includes(subscription.status) : false,
  };
}

// Mis clientes: solo las asignaciones vigentes del profesional que llama.
professionalRouter.get("/clients", async (req, res) => {
  const assignments = await prisma.professionalAssignment.findMany({
    where: { professionalId: req.profile!.id, endedAt: null },
    include: { client: { select: clientSelect } },
    orderBy: { client: { fullName: "asc" } },
  });
  // Resumen para la lista: lo justo para reconocer al cliente y saber si está al día.
  const rows = await Promise.all(
    assignments.map(async ({ client, assignedAt }) => ({
      id: client.id,
      fullName: client.fullName,
      email: client.email,
      whatsapp: client.lead?.whatsapp ?? null,
      assignedAt,
      profileCompleted: client.clientProfile?.onboardingCompleted ?? false,
      goal: client.clientProfile?.goal ?? null,
      ...(await subscriptionState(client.id)),
    })),
  );
  res.json(rows);
});

// Detalle de un cliente: 403 si no está asignado a quien llama.
professionalRouter.get("/clients/:clientId", async (req, res) => {
  const clientId = z.uuid().safeParse(req.params.clientId);
  if (
    !clientId.success ||
    !(await hasActiveAssignment(req.profile!.id, clientId.data))
  ) {
    res.status(403).json({ error: "Acceso denegado" });
    return;
  }

  const client = await prisma.profile.findUnique({
    where: { id: clientId.data },
    select: clientSelect,
  });
  if (!client) {
    res.status(403).json({ error: "Acceso denegado" });
    return;
  }
  // Detalle: el perfil completo (RF-11), o null si todavía no lo llena.
  res.json({
    id: client.id,
    fullName: client.fullName,
    email: client.email,
    whatsapp: client.lead?.whatsapp ?? null,
    profile: client.clientProfile ? toClientProfileDto(client.clientProfile) : null,
    ...(await subscriptionState(client.id)),
  });
});
