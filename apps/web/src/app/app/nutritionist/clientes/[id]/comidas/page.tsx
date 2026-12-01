import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { DateRangeFilter } from "@/components/workout-history";
import { MealDays } from "@/components/meal-summary";
import { formatDay, todayInCostaRica } from "@/lib/workout";
import type { MealsSummary } from "@/lib/meal-log";

// RF-21: el nutricionista consulta las comidas y el cumplimiento de un cliente suyo.
// La API responde 403 si el cliente no está asignado a este nutricionista (RNF-02).
export default async function NutritionistMealsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ desde?: string; hasta?: string }>;
}) {
  const { id } = await params;
  const { desde, hasta } = await searchParams;
  const query = new URLSearchParams();
  if (desde) query.set("desde", desde);
  if (hasta) query.set("hasta", hasta);
  const clientPath = `/professional/clients/${encodeURIComponent(id)}`;
  const [clientRes, mealsRes] = await Promise.all([apiFetch(clientPath), apiFetch(`${clientPath}/meals?${query}`)]);

  if (!clientRes.ok || mealsRes.status === 403) {
    return (
      <section>
        <h1 className={ui.h1}>Acceso denegado</h1>
        <p className="mt-2 text-neutral-600">Este cliente no está asignado a ti.</p>
        <Link href="/app/nutritionist" className={`${ui.btnOutline} mt-4`}>
          Volver a mis clientes
        </Link>
      </section>
    );
  }
  const client: { id: string; fullName: string } = await clientRes.json();
  const summary: MealsSummary | null = mealsRes.ok ? await mealsRes.json() : null;

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Mis clientes", href: "/app/nutritionist" },
          { label: client.fullName, href: `/app/nutritionist/clientes/${client.id}` },
          { label: "Comidas" },
        ]}
      />
      <h1 className={ui.h1}>Comidas</h1>
      <p className={ui.lead}>
        Lo que registró <strong>{client.fullName}</strong> y cómo va frente a su meta vigente.
      </p>
      <DateRangeFilter desde={summary?.desde ?? desde ?? ""} hasta={summary?.hasta ?? hasta ?? ""} max={todayInCostaRica()} />
      {summary ? (
        <>
          <p className="mt-4 text-sm text-neutral-600">
            Del {formatDay(summary.desde)} al {formatDay(summary.hasta)}.
          </p>
          <MealDays days={summary.days} target={summary.target} emptyText="No registró comidas en estas fechas." />
        </>
      ) : (
        <p role="alert" className={`${ui.alertDanger} mt-4`}>
          <strong>Error:</strong> no se pudo cargar el historial.
        </p>
      )}
    </>
  );
}
