import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { getSubscriptionInfo } from "@/lib/subscription";
import { weekLabel, type CheckIn } from "@/lib/check-in";
import { addDays } from "@/lib/workout";
import { CheckInForm } from "./check-in-form";

// RF-23: el cliente envía su check-in de esta semana o de la anterior (decisión del 1/12/2026).
// Uno por semana: las semanas ya enviadas salen deshabilitadas (la API también lo impide).
export default async function NewCheckInPage() {
  const [info, res] = await Promise.all([getSubscriptionInfo(), apiFetch("/client/check-ins")]);
  const data: { currentWeek: string; checkIns: CheckIn[] } | null = res.ok ? await res.json() : null;

  const header = (
    <>
      <Breadcrumbs
        items={[
          { label: "Inicio", href: "/app/client" },
          { label: "Mis check-ins", href: "/app/client/check-ins" },
          { label: "Enviar" },
        ]}
      />
      <h1 className={ui.h1}>Enviar check-in</h1>
    </>
  );

  if (info && !info.hasAccess) {
    return (
      <>
        {header}
        <div role="status" className="mt-6 rounded-xl border border-warning/20 bg-warning-bg p-5 text-warning">
          <p className="font-bold">Necesitas una suscripción activa para enviar check-ins.</p>
          <p className="mt-1">Puedes seguir viendo tu historial.</p>
          <Link href="/app/client/billing" className={`${ui.btnAccent} mt-3`}>
            Ir a mi suscripción
          </Link>
        </div>
      </>
    );
  }
  if (!data) {
    return (
      <>
        {header}
        <p role="alert" className={`${ui.alertDanger} mt-6`}>
          <strong>Error:</strong> no se pudieron cargar tus check-ins.
        </p>
      </>
    );
  }

  const previous = addDays(data.currentWeek, -7);
  const sent = new Set(data.checkIns.map((checkIn) => checkIn.weekStart));
  const weeks = [
    { value: "current" as const, label: `Esta semana (${weekLabel(data.currentWeek).toLowerCase()})`, sent: sent.has(data.currentWeek) },
    { value: "previous" as const, label: `La anterior (${weekLabel(previous).toLowerCase()})`, sent: sent.has(previous) },
  ];

  return (
    <>
      {header}
      <p className={ui.lead}>Llena lo que tengas: todo es opcional menos la semana.</p>
      {weeks.every((week) => week.sent) ? (
        <p className="mt-6 text-neutral-600">
          Ya enviaste el check-in de esta semana y de la anterior.{" "}
          <Link href="/app/client/check-ins" className="font-semibold text-primary-600 underline">
            Ver mi historial
          </Link>
        </p>
      ) : (
        <section className={`${ui.card} mt-6 max-w-3xl`}>
          <CheckInForm weeks={weeks} />
        </section>
      )}
    </>
  );
}
