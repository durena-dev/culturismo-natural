"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";

export type CheckoutState = { error?: string };

// RF-07: pide a la API una sesión de Stripe Checkout y lleva al cliente a pagar en Stripe.
export async function startCheckout(planId: string): Promise<CheckoutState> {
  const res = await apiFetch("/client/subscription/checkout", {
    method: "POST",
    body: { planId },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.url) {
    return { error: body.error ?? "No se pudo iniciar el pago. Intenta de nuevo." };
  }
  redirect(body.url);
}
