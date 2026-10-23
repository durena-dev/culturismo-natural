import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";
import { hasActiveAssignment } from "../access";

// Rutas del coach y del nutricionista. Cada uno ve solo a sus clientes (RF-10, RNF-02).
// Versión mínima de RF-12; en P8 se completa con el perfil del cliente.
export const professionalRouter = Router();
professionalRouter.use(requireRole("COACH", "NUTRITIONIST"));

const clientSelect = {
  id: true,
  fullName: true,
  email: true,
  lead: { select: { whatsapp: true } },
} as const;

// Mis clientes: solo las asignaciones vigentes del profesional que llama.
professionalRouter.get("/clients", async (req, res) => {
  const assignments = await prisma.professionalAssignment.findMany({
    where: { professionalId: req.profile!.id, endedAt: null },
    include: { client: { select: clientSelect } },
    orderBy: { client: { fullName: "asc" } },
  });
  res.json(
    assignments.map(({ client, assignedAt }) => ({
      id: client.id,
      fullName: client.fullName,
      email: client.email,
      whatsapp: client.lead?.whatsapp ?? null,
      assignedAt,
    })),
  );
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
  res.json({
    id: client.id,
    fullName: client.fullName,
    email: client.email,
    whatsapp: client.lead?.whatsapp ?? null,
  });
});
