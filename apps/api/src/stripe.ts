import Stripe from "stripe";

// Cliente de Stripe (P6, RF-07 a RF-09). La clave secreta solo vive en la API (RNF-03).
// Se crea al primer uso: así la API arranca aunque alguien todavía no tenga la clave en su .env.
let client: Stripe | undefined;

export function getStripe(): Stripe {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error(
        "Falta STRIPE_SECRET_KEY en el .env (dashboard.stripe.com > Developers > API keys).",
      );
    }
    client = new Stripe(key);
  }
  return client;
}
