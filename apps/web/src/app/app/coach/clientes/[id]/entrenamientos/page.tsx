import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { DateRangeFilter, WorkoutList } from "@/components/workout-history";
import { formatDay, todayInCostaRica, type WorkoutHistory } from "@/lib/workout";

// RF-16: el coach consulta el historial de entrenamientos de un cliente suyo.
// La API responde 403 si el cliente no está asignado a este coach (RNF-02).
export default async function CoachWorkoutHistoryPage({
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
  const [clientRes, historyRes] = await Promise.all([
    apiFetch(clientPath),
    apiFetch(`${clientPath}/workouts?${query}`),
  ]);

  if (!clientRes.ok || historyRes.status === 403) {
    return (
      <section>
        <h1 className={ui.h1}>Acceso denegado</h1>
        <p className="mt-2 text-neutral-600">Este cliente no está asignado a ti.</p>
        <Link href="/app/coach" className={`${ui.btnOutline} mt-4`}>
          Volver a mis clientes
        </Link>
      </section>
    );
  }

  const client: { id: string; fullName: string } = await clientRes.json();
  const history: WorkoutHistory | null = historyRes.ok ? await historyRes.json() : null;
  const error = historyRes.ok
    ? null
    : ((await historyRes.json().catch(() => ({}))).issues?.[0]?.message ?? "No se pudo cargar el historial.");

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Mis clientes", href: "/app/coach" },
          { label: client.fullName, href: `/app/coach/clientes/${client.id}` },
          { label: "Entrenamientos" },
        ]}
      />
      <h1 className={ui.h1}>Entrenamientos</h1>
      <p className={ui.lead}>
        Lo que registró <strong>{client.fullName}</strong>.
      </p>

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
          <WorkoutList workouts={history.workouts} emptyText="No registró entrenamientos en estas fechas." />
        </>
      ) : (
        <p role="alert" className={`${ui.alertDanger} mt-4`}>
          <strong>Error:</strong> {error}
        </p>
      )}
    </>
  );
}
