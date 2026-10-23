import Link from "next/link";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";

// RF-07: regreso desde Stripe después de pagar. No activa nada: la suscripción
// se guarda cuando llega el webhook firmado de Stripe (RF-09).
export default function CheckoutSuccessPage() {
  return (
    <section className="mx-auto max-w-xl">
      <Breadcrumbs
        items={[
          { label: "Inicio", href: "/app/client" },
          { label: "Mi suscripción", href: "/app/client/billing" },
          { label: "Pago" },
        ]}
      />
      <h1 className={ui.h1}>¡Gracias por tu pago!</h1>
      <p role="status" className={`${ui.alertSuccess} mt-4`}>
        Estamos confirmando el pago con Stripe. En unos segundos tu suscripción
        aparecerá como activa.
      </p>
      <Link href="/app/client/billing" className={`${ui.btnPrimary} mt-6`}>
        Ver mi suscripción
      </Link>
    </section>
  );
}
