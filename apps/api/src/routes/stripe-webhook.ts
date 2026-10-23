import type { Request, Response } from "express";
import type Stripe from "stripe";
import { Prisma, Role, SubscriptionStatus } from "@prisma/client";
import { prisma } from "../db";
import { getStripe } from "../stripe";

// RF-09: Stripe avisa por aquí cada cambio de pago o de suscripción.
// - Solo se acepta un aviso con firma válida (STRIPE_WEBHOOK_SECRET); si no, 400.
// - Cada evento se procesa una sola vez: su id queda en StripeEvent (PK) en la misma
//   transacción que actualiza la suscripción.
// - Siempre se vuelve a leer la suscripción desde Stripe: así no importa si los avisos
//   llegan desordenados, se guarda el estado más reciente.
// Necesita el cuerpo crudo (express.raw), no el JSON ya convertido, para verificar la firma.

const HANDLED_EVENTS = new Set([
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
]);

// Estados de Stripe → enum SubscriptionStatus (modelo-datos.md, sección 2).
const STATUS_MAP: Record<Stripe.Subscription.Status, SubscriptionStatus> = {
  active: SubscriptionStatus.ACTIVE,
  trialing: SubscriptionStatus.ACTIVE,
  past_due: SubscriptionStatus.PAST_DUE,
  unpaid: SubscriptionStatus.PAST_DUE,
  canceled: SubscriptionStatus.CANCELED,
  incomplete_expired: SubscriptionStatus.CANCELED,
  incomplete: SubscriptionStatus.INCOMPLETE,
  paused: SubscriptionStatus.INCOMPLETE,
};

export async function stripeWebhookHandler(req: Request, res: Response) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("Falta STRIPE_WEBHOOK_SECRET en el .env");
    res.status(500).json({ error: "Webhook no configurado" });
    return;
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      req.body,
      req.headers["stripe-signature"] ?? "",
      secret,
    );
  } catch {
    // RF-09, flujo alterno: firma inválida o ausente.
    res.status(400).json({ error: "Firma inválida" });
    return;
  }

  if (!HANDLED_EVENTS.has(event.type)) {
    res.json({ received: true, ignored: true });
    return;
  }
  if (await prisma.stripeEvent.findUnique({ where: { id: event.id } })) {
    res.json({ received: true, duplicate: true });
    return;
  }

  const subscriptionId = subscriptionIdOf(event);
  const data = subscriptionId ? await readSubscription(subscriptionId) : null;

  try {
    await prisma.$transaction(async (tx) => {
      await tx.stripeEvent.create({ data: { id: event.id, type: event.type } });
      if (data) {
        await tx.subscription.upsert({
          where: { stripeSubscriptionId: data.stripeSubscriptionId },
          create: data,
          update: data,
        });
      }
    });
  } catch (error) {
    // Dos copias del mismo evento al mismo tiempo: la segunda choca con la PK de StripeEvent.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      res.json({ received: true, duplicate: true });
      return;
    }
    throw error;
  }

  res.json({ received: true });
}

function subscriptionIdOf(event: Stripe.Event): string | null {
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    if (session.mode !== "subscription" || !session.subscription) return null;
    return typeof session.subscription === "string"
      ? session.subscription
      : session.subscription.id;
  }
  if (event.type.startsWith("customer.subscription.")) {
    return (event.data.object as Stripe.Subscription).id;
  }
  return null;
}

// Lee la suscripción desde Stripe y la traduce a una fila de Subscription.
// Devuelve null si no se puede relacionar con un cliente y un plan nuestros
// (por ejemplo, una suscripción creada a mano en el panel de Stripe).
async function readSubscription(id: string) {
  const subscription = await getStripe().subscriptions.retrieve(id);
  const item = subscription.items.data[0];
  if (!item) return null;

  const profileId = subscription.metadata.profileId;
  const client = profileId
    ? await prisma.profile.findFirst({ where: { id: profileId, role: Role.CLIENT } })
    : null;
  const plan = await prisma.plan.findUnique({
    where: { stripePriceId: item.price.id },
  });
  if (!client || !plan) {
    console.warn(`Suscripción ${id} sin cliente o plan conocido; se ignora.`);
    return null;
  }

  return {
    clientId: client.id,
    planId: plan.id,
    stripeCustomerId:
      typeof subscription.customer === "string"
        ? subscription.customer
        : subscription.customer.id,
    stripeSubscriptionId: subscription.id,
    status: STATUS_MAP[subscription.status],
    // En la API de Stripe 2025+ la fecha de fin del periodo está en cada ítem.
    currentPeriodEnd: new Date(item.current_period_end * 1000),
    cancelAtPeriodEnd:
      subscription.cancel_at_period_end || subscription.cancel_at !== null,
  };
}
