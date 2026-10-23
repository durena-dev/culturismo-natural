import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SubscriptionStatusPill } from "@/components/status-pill";
import {
  dateFormat,
  formatInterval,
  formatPrice,
  getSubscriptionInfo,
} from "@/lib/subscription";
import { SubscribeButton } from "./subscribe-button";

// RF-08: estado de la suscripción ("activa" o "inactiva") y fecha de renovación.
// RF-07: si no tiene acceso, puede contratar el plan.
export default async function BillingPage() {
  const info = await getSubscriptionInfo();
  if (!info) {
    return (
      <p role="alert" className={ui.alertDanger}>
        <strong>Error:</strong> no se pudo cargar tu suscripción.
      </p>
    );
  }
  const { subscription, hasAccess, plans } = info;

  return (
    <>
      <Breadcrumbs items={[{ label: "Inicio", href: "/app/client" }, { label: "Mi suscripción" }]} />
      <h1 className={ui.h1}>Mi suscripción</h1>

      <section className={`${ui.card} mt-6`}>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-bold text-primary-700">
            Estado: {hasAccess ? "activa" : "inactiva"}
          </h2>
          {subscription && <SubscriptionStatusPill status={subscription.status} />}
        </div>

        {subscription ? (
          <div className="mt-3 text-neutral-600">
            <p>Plan: {subscription.planName}</p>
            {hasAccess && (
              <p>
                {subscription.cancelAtPeriodEnd
                  ? "Se cancela el "
                  : "Se renueva el "}
                {dateFormat.format(new Date(subscription.currentPeriodEnd))}.
              </p>
            )}
            {subscription.status === "PAST_DUE" && (
              <p className={`${ui.alertDanger} mt-3`}>
                Tu último pago falló. Stripe volverá a intentarlo; revisa tu tarjeta
                para no perder el acceso.
              </p>
            )}
          </div>
        ) : (
          <p className="mt-3 text-neutral-600">Todavía no tienes una suscripción.</p>
        )}
      </section>

      {!hasAccess &&
        (plans.length === 0 ? (
          <p className="mt-6 text-neutral-600">No hay planes disponibles por ahora.</p>
        ) : (
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {plans.map((plan) => (
              <li key={plan.id} className={ui.card}>
                <h2 className={ui.h3}>{plan.name}</h2>
                {plan.description && (
                  <p className="mt-1 text-neutral-600">{plan.description}</p>
                )}
                <p className="mt-3 text-2xl font-bold text-neutral-800">
                  {formatPrice(plan.priceCents, plan.currency)}
                  <span className="text-base font-normal text-neutral-500">
                    {" "}
                    / {formatInterval(plan.billingInterval)}
                  </span>
                </p>
                <SubscribeButton planId={plan.id} />
              </li>
            ))}
          </ul>
        ))}

      <p className="mt-6 text-sm text-neutral-500">
        El pago se hace en la página segura de Stripe. No guardamos los datos de tu
        tarjeta.
      </p>
    </>
  );
}
