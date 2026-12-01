import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { ProgressIcon } from "@/components/icons";
import { formatDay, type WorkoutHistory } from "@/lib/workout";

// Tarjeta del detalle del cliente que ve el coach (RF-16): los últimos entrenamientos de las
// últimas 4 semanas y el enlace al historial completo. Si la API niega el acceso, no se muestra.
export async function WorkoutHistoryCard({ clientId }: { clientId: string }) {
  const res = await apiFetch(`/professional/clients/${encodeURIComponent(clientId)}/workouts`);
  if (!res.ok) return null;
  const history: WorkoutHistory = await res.json();
  const latest = history.workouts.slice(0, 3);

  return (
    <section className={ui.card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className={`${ui.cardTitle} flex items-center gap-2`}>
          <ProgressIcon className="size-5 shrink-0" />
          Entrenamientos realizados
        </h2>
        <Link href={`/app/coach/clientes/${clientId}/entrenamientos`} className={ui.btnSecondary}>
          Ver historial
        </Link>
      </div>
      <p className="mt-1 text-sm text-neutral-500">
        Últimas 4 semanas:{" "}
        {history.workouts.length === 1 ? "1 entrenamiento" : `${history.workouts.length} entrenamientos`}.
      </p>
      {latest.length === 0 ? (
        <p className="mt-3 text-neutral-600">Todavía no registra entrenamientos en estas semanas.</p>
      ) : (
        <ul className="mt-3 grid gap-1 text-neutral-700">
          {latest.map((workout) => (
            <li key={workout.id}>
              <span className="inline-block font-semibold first-letter:uppercase">{formatDay(workout.performedOn)}</span>
              {": "}
              {workout.trainingDay?.name ?? "fuera del plan"} ·{" "}
              {workout.sets.length === 1 ? "1 serie" : `${workout.sets.length} series`}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
