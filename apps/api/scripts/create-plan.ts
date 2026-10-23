// Crea o actualiza una fila de Plan a partir de un precio de Stripe (RF-07).
// Uso (desde la raíz): pnpm dev:plan <price_id>
// Nombre, monto, moneda y período se leen de Stripe, para que la base y Stripe no difieran.
// Si el precio cambia en Stripe, basta volver a correrlo.
import { prisma } from "../src/db";
import { getStripe } from "../src/stripe";

async function main() {
  const [priceId] = process.argv.slice(2);
  if (!priceId?.startsWith("price_")) {
    console.error("Uso: pnpm dev:plan <price_id>   (el id empieza con price_)");
    process.exit(1);
  }

  const price = await getStripe()
    .prices.retrieve(priceId, { expand: ["product"] })
    .catch(() => null);
  if (!price) {
    console.error(`No existe en Stripe un precio con id "${priceId}" (¿estás en el sandbox correcto?).`);
    process.exit(1);
  }
  if (!price.recurring || price.unit_amount === null) {
    console.error("El precio debe ser recurrente (suscripción) y tener un monto fijo.");
    process.exit(1);
  }
  const product = price.product;
  if (typeof product === "string" || product.deleted) {
    console.error("No se pudo leer el producto de ese precio.");
    process.exit(1);
  }

  const data = {
    name: product.name,
    description: product.description,
    priceCents: price.unit_amount,
    currency: price.currency.toUpperCase(),
    billingInterval: price.recurring.interval,
    isActive: price.active && product.active,
  };
  const plan = await prisma.plan.upsert({
    where: { stripePriceId: priceId },
    update: data,
    create: { ...data, stripePriceId: priceId },
  });

  const amount = (plan.priceCents / 100).toFixed(2);
  console.log(
    `Plan listo: "${plan.name}", ${amount} ${plan.currency} cada ${plan.billingInterval}, ${plan.isActive ? "activo" : "inactivo"}.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
