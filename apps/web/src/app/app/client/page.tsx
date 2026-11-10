import Link from "next/link";
import { ui } from "@/components/ui";
import { getMe } from "@/lib/api";
import { getSubscriptionInfo } from "@/lib/subscription";
import { SubscriptionStatusPill } from "@/components/status-pill";
import { CardIcon } from "@/components/icons";

const today = new Intl.DateTimeFormat("es-CR", { weekday: "long", day: "numeric", month: "long" });

export default async function ClientPage() {
  const [me, info] = await Promise.all([getMe(), getSubscriptionInfo()]);
  const firstName = me?.fullName.split(" ")[0] ?? "";
  const date = today.format(new Date());

  return (
    <>
      {/* Saludo (diseño del lienzo: inicio del cliente) */}
      <section className="rounded-2xl bg-primary-900 px-5 py-6 text-white md:px-8 md:py-8">
        <p className="text-sm text-primary-200 first-letter:uppercase">{date}</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold uppercase leading-none md:text-5xl">
          Hola, {firstName}
        </h1>
        <p className="mt-2 text-primary-100">Este es tu panel de Culturismo Natural.</p>
      </section>

      {/* Regla de P6: sin suscripción activa puede ver, pero no registrar nada. */}
      {info && !info.hasAccess && (
        <div role="status" className="mt-4 rounded-xl border border-warning/20 bg-warning-bg p-5 text-warning">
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
        <div role="status" className="mt-4 rounded-xl border border-warning/20 bg-warning-bg p-5 text-warning">
          <p className="font-bold">Tu último pago falló.</p>
          <p className="mt-1">Revisa tu tarjeta para no perder el acceso.</p>
        </div>
      )}

      <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <li className={`${ui.card} flex flex-col`}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold uppercase tracking-[0.08em] text-neutral-500">Mi suscripción</p>
            <CardIcon className="size-6 text-primary-600" />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className={ui.cardTitle}>{info?.hasAccess ? "Activa" : "Inactiva"}</p>
            {info?.subscription && <SubscriptionStatusPill status={info.subscription.status} />}
          </div>
          {info?.subscription?.planName && (
            <p className="mt-1 text-neutral-600">{info.subscription.planName}</p>
          )}
          <Link href="/app/client/billing" className={`${ui.btnSecondary} mt-4 self-start`}>
            Ver suscripción
          </Link>
        </li>
      </ul>
    </>
  );
}
