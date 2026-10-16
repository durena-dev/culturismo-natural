import type { NextFunction, Request, Response } from "express";
import { getAuth } from "@clerk/express";
import type { Profile, Role } from "@prisma/client";
import { prisma } from "./db";

// Agrega req.profile al tipo Request de Express para las rutas protegidas.
declare global {
  namespace Express {
    interface Request {
      profile?: Profile;
    }
  }
}

/**
 * Control de acceso (RF-06, RNF-01, RNF-02).
 * - Sin sesión válida de Clerk: 401.
 * - Sin Profile, con Profile inactivo o con un rol no permitido: 403.
 * - requireRole() sin argumentos acepta cualquier rol con Profile activo.
 * El rol se toma de la base (Profile.role), no de Clerk.
 */
export function requireRole(...roles: Role[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "No autenticado" });
      return;
    }

    const profile = await prisma.profile.findUnique({
      where: { clerkUserId: userId },
    });
    if (
      !profile ||
      !profile.isActive ||
      (roles.length > 0 && !roles.includes(profile.role))
    ) {
      res.status(403).json({ error: "Acceso denegado" });
      return;
    }

    req.profile = profile;
    next();
  };
}
