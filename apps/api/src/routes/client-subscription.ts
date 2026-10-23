import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";
import { getStripe } from "../stripe";
import { ACCESS_STATUSES, currentSubscription } from "../subscription";

// RF-07 y RF-08: el cliente contrata y consulta su suscripción.
export const clientSubscriptionRouter = Router();
clientSubscriptionRouter.use(requireRole("CLIENT"));

const WEB_URL = process.env.WEB_URL ?? "http://localhost:3000";

// RF-08: estado de la suscripción y planes disponibles para contratar.
clientSubscriptionRouter.get("/", async (req, res) => {
  const [subscription, plans] = await Promise.all([
    currentSubscription(req.profile!.id),
    prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { priceCents: "asc" },
    }),
  ]);

  res.json({
    hasAccess: subscription ? ACCESS_STATUSES.includes(subscription.status) : false,
    subscription: subscription && {
      status: subscription.status,
      planName: subscription.plan.name,
      currentPeriodEnd: subscription.currentPeriodEnd,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    },
    plans: plans.map((plan) => ({
      id: plan.id,
      name: plan.name,
      description: plan.description,
      priceCents: plan.priceCents,
      currency: plan.currency,
      billingInterval: plan.billingInterval,
    })),
  });
});

const checkoutSchema = z.object({ planId: z.uuid({ error: "Plan inválido" }) });

// RF-07: crea una sesión de Stripe Checkout en modo suscripción y devuelve su dirección.
// El pago se hace en la página de Stripe: los datos de la tarjeta nunca pasan por aquí (RNF-04).
// La suscripción se guarda cuando llega el webhook (RF-09), no al volver a la página de éxito.
clientSubscriptionRouter.post("/checkout", async (req, res) => {
  const body = checkoutSchema.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Plan inválido" });
    return;
  }
  const profile = req.profile!;

  const plan = await prisma.plan.findFirst({
    where: { id: body.data.planId, isActive: true },
  });
  if (!plan) {
    res.status(404).json({ error: "El plan no existe o ya no está disponible." });
    return;
  }

  const current = await currentSubscription(profile.id);
  if (current && ACCESS_STATUSES.includes(current.status)) {
    res.status(409).json({ error: "Ya tienes una suscripción activa." });
    return;
  }

  // Si ya pagó antes, se reutiliza su cliente de Stripe; si no, Stripe crea uno con su correo.
  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: plan.stripePriceId, quantity: 1 }],
    ...(current
      ? { customer: current.stripeCustomerId }
      : { customer_email: profile.email }),
    client_reference_id: profile.id,
    // El webhook usa estos datos para saber de qué cliente y plan es la suscripción.
    subscription_data: { metadata: { profileId: profile.id, planId: plan.id } },
    success_url: `${WEB_URL}/app/client/billing/exito`,
    cancel_url: `${WEB_URL}/app/client/billing/cancelado`,
  });

  res.json({ url: session.url });
});
