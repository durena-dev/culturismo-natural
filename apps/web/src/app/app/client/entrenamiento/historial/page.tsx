import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { DateRangeFilter, WorkoutList } from "@/components/workout-history";
import { formatDay, todayInCostaRica, type WorkoutHistory } from "@/lib/workout";

// RF-16: el cliente consulta su historial de entrenamientos por rango de fechas
// (sin rango, las últimas 4 semanas). Solo consulta: no exige suscripción.
export default async function ClientWorkoutHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ desde?: string; hasta?: string; guardado?: string }>;
}) {
  const { desde, hasta, guardado } = await searchParams;
  const query = new URLSearchParams();
  if (desde) query.set("desde", desde);
  if (hasta) query.set("hasta", hasta);
  const res = await apiFetch(`/client/workouts?${query}`);
  const history: WorkoutHistory | null = res.ok ? await res.json() : null;
  const error = res.ok ? null : ((await res.json().catch(() => ({}))).issues?.[0]?.message ?? "No se pudo cargar tu historial.");

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Inicio", href: "/app/client" },
          { label: "Mi entrenamiento", href: "/app/client/entrenamiento" },
          { label: "Historial" },
        ]}
      />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className={ui.h1}>Historial</h1>
        <Link href="/app/client/entrenamiento/registrar" className={ui.btnPrimary}>
          Registrar entrenamiento
        </Link>
      </div>

      {guardado && (
        <p role="status" className={`${ui.alertSuccess} mt-4`}>
          <strong>Listo:</strong> tu entrenamiento se guardó.
        </p>
      )}

      <DateRangeFilter
        desde={history?.desde ?? desde ?? ""}
        hasta={history?.hasta ?? hasta ?? ""}
        max={todayInCostaRica()}
      />

      {history ? (
        <>
          <p className="mt-4 text-sm text-neutral-600">
            Del {formatDay(history.desde)} al {formatDay(history.hasta)}:{" "}
            {history.workouts.length === 1 ? "1 entrenamiento" : `${history.workouts.length} entrenamientos`}.
          </p>
          <WorkoutList workouts={history.workouts} emptyText="No registraste entrenamientos en estas fechas." />
        </>
      ) : (
        <p role="alert" className={`${ui.alertDanger} mt-4`}>
          <strong>Error:</strong> {error}
        </p>
      )}
    </>
  );
}
