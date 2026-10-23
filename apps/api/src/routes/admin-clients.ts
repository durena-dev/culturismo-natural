import { Router } from "express";
import { Prisma, Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";

// RF-10: el Administrador asigna a cada cliente un coach y un nutricionista.
export const adminClientsRouter = Router();
adminClientsRouter.use(requireRole("ADMIN"));

// Clientes con sus asignaciones vigentes (sin ended_at).
adminClientsRouter.get("/", async (_req, res) => {
  const clients = await prisma.profile.findMany({
    where: { role: Role.CLIENT },
    include: {
      clientAssignments: {
        where: { endedAt: null },
        include: { professional: { select: { id: true, fullName: true } } },
      },
    },
    orderBy: { fullName: "asc" },
  });

  res.json(
    clients.map((client) => {
      const current = (role: Role) =>
        client.clientAssignments.find((a) => a.professionalRole === role)
          ?.professional ?? null;
      return {
        id: client.id,
        fullName: client.fullName,
        email: client.email,
        isActive: client.isActive,
        coach: current(Role.COACH),
        nutritionist: current(Role.NUTRITIONIST),
      };
    }),
  );
});

const assignmentSchema = z.object({
  role: z.enum(["COACH", "NUTRITIONIST"], { error: "Rol inválido" }),
  // null = dejar al cliente sin profesional de ese rol.
  professionalId: z.uuid({ error: "Profesional inválido" }).nullable(),
});

// Cambia el coach o el nutricionista vigente. La asignación anterior se cierra
// (ended_at) y se crea una nueva, así queda el historial (modelo-datos.md, decisión 2).
adminClientsRouter.put("/:id/assignments", async (req, res) => {
  const clientId = z.uuid().safeParse(req.params.id);
  const body = assignmentSchema.safeParse(req.body);
  if (!clientId.success) {
    res.status(404).json({ error: "Cliente no encontrado" });
    return;
  }
  if (!body.success) {
    res.status(400).json({ error: body.error.issues[0].message });
    return;
  }
  const { role, professionalId } = body.data;

  const client = await prisma.profile.findFirst({
    where: { id: clientId.data, role: Role.CLIENT },
  });
  if (!client) {
    res.status(404).json({ error: "Cliente no encontrado" });
    return;
  }

  if (professionalId) {
    const professional = await prisma.profile.findUnique({
      where: { id: professionalId },
    });
    if (!professional || professional.role !== role || !professional.isActive) {
      res.status(400).json({
        error: `El profesional elegido no es un ${role === "COACH" ? "coach" : "nutricionista"} activo.`,
      });
      return;
    }
  }

  try {
    await prisma.$transaction(async (tx) => {
      const current = await tx.professionalAssignment.findFirst({
        where: { clientId: client.id, professionalRole: role, endedAt: null },
      });
      if (current?.professionalId === professionalId) return; // sin cambios
      if (current) {
        await tx.professionalAssignment.update({
          where: { id: current.id },
          data: { endedAt: new Date() },
        });
      }
      if (professionalId) {
        await tx.professionalAssignment.create({
          data: { clientId: client.id, professionalId, professionalRole: role },
        });
      }
    });
  } catch (error) {
    // Índice único filtrado: otro administrador cambió la asignación al mismo tiempo.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        error: "La asignación cambió mientras guardabas. Recarga e intenta de nuevo.",
      });
      return;
    }
    throw error;
  }

  res.json({ ok: true });
});
