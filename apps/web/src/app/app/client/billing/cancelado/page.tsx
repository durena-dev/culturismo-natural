import Link from "next/link";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";

// RF-07, flujo alterno: el cliente salió de Stripe sin pagar. No se activa nada.
export default function CheckoutCanceledPage() {
  return (
    <section className="mx-auto max-w-xl">
      <Breadcrumbs
        items={[
          { label: "Inicio", href: "/app/client" },
          { label: "Mi suscripción", href: "/app/client/billing" },
          { label: "Pago" },
        ]}
      />
      <h1 className={ui.h1}>Pago no completado</h1>
      <p className="mt-4 text-neutral-600">
        No se hizo ningún cobro. Puedes intentarlo de nuevo cuando quieras.
      </p>
      <Link href="/app/client/billing" className={`${ui.btnPrimary} mt-6`}>
        Volver a mi suscripción
      </Link>
    </section>
  );
}
