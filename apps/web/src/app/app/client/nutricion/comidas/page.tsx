import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { DateRangeFilter } from "@/components/workout-history";
import { MealDays } from "@/components/meal-summary";
import { getSubscriptionInfo } from "@/lib/subscription";
import { addDays, formatDay, todayInCostaRica } from "@/lib/workout";
import type { MealsSummary } from "@/lib/meal-log";
import { MealLogForm } from "./meal-log-form";

// RF-20 y RF-21: el cliente registra lo que comió y ve, por día, sus totales y el cumplimiento
// frente a su meta. Registrar exige suscripción activa; consultar, no (regla de P6).
export default async function ClientMealsPage({
  searchParams,
}: {
  searchParams: Promise<{ desde?: string; hasta?: string; guardado?: string }>;
}) {
  const { desde, hasta, guardado } = await searchParams;
  const query = new URLSearchParams();
  if (desde) query.set("desde", desde);
  if (hasta) query.set("hasta", hasta);
  const [info, res] = await Promise.all([getSubscriptionInfo(), apiFetch(`/client/meals?${query}`)]);
  const summary: MealsSummary | null = res.ok ? await res.json() : null;
  const today = todayInCostaRica();

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Inicio", href: "/app/client" },
          { label: "Mi nutrición", href: "/app/client/nutricion" },
          { label: "Comidas" },
        ]}
      />
      <h1 className={ui.h1}>Mis comidas</h1>

      {guardado && (
        <p role="status" className={`${ui.alertSuccess} mt-4`}>
          <strong>Listo:</strong> tu comida se guardó. Abajo ves cómo va ese día.
        </p>
      )}

      <section className={`${ui.card} mt-6`}>
        <h2 className={ui.cardTitle}>Registrar una comida</h2>
        {info && !info.hasAccess ? (
          <div role="status" className="mt-3 rounded-xl border border-warning/20 bg-warning-bg p-4 text-warning">
            <p className="font-bold">Necesitas una suscripción activa para registrar comidas.</p>
            <p className="mt-1">Puedes seguir viendo tu plan y tu historial.</p>
            <Link href="/app/client/billing" className={`${ui.btnAccent} mt-3`}>
              Ir a mi suscripción
            </Link>
          </div>
        ) : (
          <div className="mt-4">
            <MealLogForm today={today} minDate={addDays(today, -30)} />
          </div>
        )}
      </section>

      <h2 className={`${ui.h2} mt-8`}>Historial</h2>
      <DateRangeFilter desde={summary?.desde ?? desde ?? ""} hasta={summary?.hasta ?? hasta ?? ""} max={today} />
      {summary ? (
        <>
          <p className="mt-4 text-sm text-neutral-600">
            Del {formatDay(summary.desde)} al {formatDay(summary.hasta)}.
          </p>
          <MealDays days={summary.days} target={summary.target} emptyText="No registraste comidas en estas fechas." />
        </>
      ) : (
        <p role="alert" className={`${ui.alertDanger} mt-4`}>
          <strong>Error:</strong> no se pudo cargar tu historial.
        </p>
      )}
    </>
  );
}
