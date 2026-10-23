import Link from "next/link";
import { ui } from "@/components/ui";
import { getSubscriptionInfo } from "@/lib/subscription";

export default async function ClientPage() {
  const info = await getSubscriptionInfo();

  return (
    <>
      <h1 className={ui.h1}>Panel del cliente</h1>

      {/* Regla de P6: sin suscripción activa puede ver, pero no registrar nada. */}
      {info && !info.hasAccess && (
        <div role="status" className="mt-4 rounded-lg bg-warning-bg p-4 text-warning">
          <p className="font-bold">Tu suscripción no está activa.</p>
          <p className="mt-1">
            Puedes ver tu panel y completar tu perfil, pero para registrar
            entrenamientos, comidas o check-ins necesitas suscribirte.
          </p>
          <Link href="/app/client/billing" className={`${ui.btnAccent} mt-3`}>
            Suscribirme
          </Link>
        </div>
      )}
      {info?.subscription?.status === "PAST_DUE" && (
        <div role="status" className="mt-4 rounded-lg bg-warning-bg p-4 text-warning">
          <p className="font-bold">Tu último pago falló.</p>
          <p className="mt-1">Revisa tu tarjeta para no perder el acceso.</p>
        </div>
      )}

      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        <li className={ui.card}>
          <h2 className="font-bold text-primary-700">Mi suscripción</h2>
          <p className="mt-2 text-neutral-600">
            Estado: {info?.hasAccess ? "activa" : "inactiva"}
          </p>
          <Link href="/app/client/billing" className={`${ui.btnSecondary} mt-4`}>
            Ver suscripción
          </Link>
        </li>
      </ul>
    </>
  );
}
