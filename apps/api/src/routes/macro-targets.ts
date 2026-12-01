import { Router } from "express";
import { Prisma, type MacroTarget } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";
import { requireAssignedClient } from "../access";
import { macroTargetSchema } from "../schemas/macro-target";

// Meta diaria de macronutrientes (RF-17, RF-19). Actividad P12-1.
// - El nutricionista define la meta de un cliente suyo; la nueva desactiva la anterior en la
//   misma transacción (el índice único de la migración 3 impide dos vigentes).
// - Nutricionista y coach asignados la consultan; el cliente consulta la suya.

async function findActiveTarget(clientId: string) {
  return prisma.macroTarget.findFirst({
    where: { clientId, isActive: true },
    include: { nutritionist: { select: { fullName: true } } },
  });
}

// Prisma devuelve numeric como Decimal (como decimal en C#); en JSON va como número.
function toMacroTargetDto(target: MacroTarget & { nutritionist: { fullName: string } }) {
  return {
    id: target.id,
    calories: target.calories,
    proteinG: Number(target.proteinG),
    carbsG: Number(target.carbsG),
    fatG: Number(target.fatG),
    nutritionistName: target.nutritionist.fullName,
    createdAt: target.createdAt,
  };
}

// ---------------------------------------------------------------------------------------
// Profesional: /professional/clients/:clientId/macro-target
export const professionalMacroTargetRouter = Router({ mergeParams: true });
professionalMacroTargetRouter.use(requireRole("NUTRITIONIST", "COACH"), requireAssignedClient);

// Nutricionista y coach asignados ven la meta vigente (el coach la necesita para su trabajo).
professionalMacroTargetRouter.get("/", async (_req, res) => {
  const target = await findActiveTarget(res.locals.clientId);
  res.json(target ? toMacroTargetDto(target) : null);
});

// Solo el nutricionista la define (RF-17).
professionalMacroTargetRouter.put("/", requireRole("NUTRITIONIST"), async (req, res) => {
  const parsed = macroTargetSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Datos inválidos",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    });
    return;
  }
  const clientId: string = res.locals.clientId;
  try {
    await prisma.$transaction([
      prisma.macroTarget.updateMany({ where: { clientId, isActive: true }, data: { isActive: false } }),
      prisma.macroTarget.create({ data: { clientId, nutritionistId: req.profile!.id, ...parsed.data } }),
    ]);
  } catch (error) {
    // Dos guardados al mismo tiempo: el índice único de "una meta vigente" frena al segundo.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      res.status(409).json({ error: "Otra meta se guardó al mismo tiempo. Recarga e inténtalo de nuevo." });
      return;
    }
    throw error;
  }
  const saved = await findActiveTarget(clientId);
  res.json(saved ? toMacroTargetDto(saved) : null);
});

// ---------------------------------------------------------------------------------------
// Cliente: /client/macro-target. Solo consulta (no exige suscripción). Sale de req.profile.
export const clientMacroTargetRouter = Router();
clientMacroTargetRouter.use(requireRole("CLIENT"));

clientMacroTargetRouter.get("/", async (req, res) => {
  const target = await findActiveTarget(req.profile!.id);
  res.json(target ? toMacroTargetDto(target) : null);
});
