import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "./db";

// RF-06, RF-10, RNF-02: un profesional solo accede a los clientes que tiene asignados hoy.
// Toda ruta de profesional que reciba un clientId debe pasar por aquí antes de leer datos.
export async function hasActiveAssignment(
  professionalId: string,
  clientId: string,
): Promise<boolean> {
  const count = await prisma.professionalAssignment.count({
    where: { professionalId, clientId, endedAt: null },
  });
  return count > 0;
}

// Middleware para rutas montadas en /professional/clients/:clientId/... (desde P9).
// 403 si el id no es un uuid válido o si el cliente no está asignado hoy a quien llama.
// Deja el id comprobado en res.locals.clientId. Va después de requireRole(...).
export async function requireAssignedClient(req: Request, res: Response, next: NextFunction) {
  const clientId = z.uuid().safeParse(req.params.clientId);
  if (!clientId.success || !(await hasActiveAssignment(req.profile!.id, clientId.data))) {
    res.status(403).json({ error: "Acceso denegado" });
    return;
  }
  res.locals.clientId = clientId.data;
  next();
}
