import type { NextFunction, Request, Response } from "express";
import { SubscriptionStatus } from "@prisma/client";
import { prisma } from "./db";

// Regla de P6 (decidida): sin suscripción activa el cliente puede ver su panel, pagar y
// completar su perfil, pero no registrar nada. PAST_DUE conserva el acceso mientras
// Stripe reintenta el cobro. Una suscripción con cancel_at_period_end sigue ACTIVE
// hasta el fin del periodo pagado.
export const ACCESS_STATUSES: SubscriptionStatus[] = [
  SubscriptionStatus.ACTIVE,
  SubscriptionStatus.PAST_DUE,
];

// La suscripción que importa hoy: la que da acceso, o si no hay, la más reciente.
export async function currentSubscription(clientId: string) {
  const withAccess = await prisma.subscription.findFirst({
    where: { clientId, status: { in: ACCESS_STATUSES } },
    include: { plan: true },
    orderBy: { currentPeriodEnd: "desc" },
  });
  return (
    withAccess ??
    prisma.subscription.findFirst({
      where: { clientId },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
    })
  );
}

// Para las rutas del cliente que registran algo (P8 en adelante). Va después de requireRole("CLIENT").
export async function requireActiveSubscription(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const subscription = await currentSubscription(req.profile!.id);
  if (!subscription || !ACCESS_STATUSES.includes(subscription.status)) {
    res.status(403).json({
      error: "Necesitas una suscripción activa para hacer esto.",
      code: "SUBSCRIPTION_INACTIVE",
    });
    return;
  }
  next();
}
