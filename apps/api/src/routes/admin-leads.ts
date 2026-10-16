import { randomBytes } from "node:crypto";
import { Router } from "express";
import { LeadStatus, type Lead } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";

// RF-03: gestionar solicitudes de acceso. Solo el Administrador.
export const adminLeadsRouter = Router();
adminLeadsRouter.use(requireRole("ADMIN"));

// Transiciones permitidas (propuesta aprobada en P4): estado destino ← estados de origen.
// APPROVED y REJECTED son finales.
const allowedFrom = {
  CONTACTED: [LeadStatus.NEW],
  APPROVED: [LeadStatus.NEW, LeadStatus.CONTACTED],
  REJECTED: [LeadStatus.NEW, LeadStatus.CONTACTED],
} satisfies Record<string, LeadStatus[]>;

const changeStatusSchema = z.object({
  status: z.enum(["CONTACTED", "APPROVED", "REJECTED"], {
    error: "Estado inválido",
  }),
});

// El token de invitación solo se devuelve mientras se pueda usar.
function toDto(lead: Lead) {
  const { inviteToken, ...rest } = lead;
  return {
    ...rest,
    inviteToken:
      lead.status === LeadStatus.APPROVED && !lead.redeemedAt
        ? inviteToken
        : null,
  };
}

// Lista de solicitudes, las más nuevas primero. Filtro opcional: ?status=NEW
adminLeadsRouter.get("/", async (req, res) => {
  const status = z.enum(LeadStatus).safeParse(req.query.status);
  const leads = await prisma.lead.findMany({
    where: status.success ? { status: status.data } : undefined,
    orderBy: { createdAt: "desc" },
  });
  res.json(leads.map(toDto));
});

// Cambia el estado. Al aprobar: fecha de aprobación y token aleatorio único.
adminLeadsRouter.patch("/:id", async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  const body = changeStatusSchema.safeParse(req.body);
  if (!id.success) {
    res.status(404).json({ error: "Solicitud no encontrada" });
    return;
  }
  if (!body.success) {
    res.status(400).json({ error: "Estado inválido" });
    return;
  }

  const target = body.data.status;
  const data =
    target === "APPROVED"
      ? {
          status: target,
          approvedAt: new Date(),
          // 32 bytes aleatorios: imposible de adivinar. base64url sirve en una URL.
          inviteToken: randomBytes(32).toString("base64url"),
        }
      : { status: target };

  // Actualiza solo si el estado actual permite el cambio. Así dos administradores
  // que actúan a la vez no pueden, por ejemplo, aprobar una solicitud ya rechazada.
  const { count } = await prisma.lead.updateMany({
    where: { id: id.data, status: { in: allowedFrom[target] } },
    data,
  });

  const lead = await prisma.lead.findUnique({ where: { id: id.data } });
  if (!lead) {
    res.status(404).json({ error: "Solicitud no encontrada" });
    return;
  }
  if (count === 0) {
    res.status(409).json({
      error: `No se puede cambiar una solicitud en estado ${lead.status} a ${target}.`,
    });
    return;
  }
  res.json(toDto(lead));
});
