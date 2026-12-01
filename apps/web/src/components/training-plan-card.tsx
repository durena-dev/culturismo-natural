import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { DumbbellIcon } from "@/components/icons";
import { dateFormat } from "@/lib/subscription";
import type { TrainingPlan } from "@/lib/training-plan";

// Tarjeta del detalle del cliente que ve el coach (RF-13): resumen del plan activo y el
// botón para crear uno. La API ya comprobó la asignación; si no, no se muestra nada.
export async function TrainingPlanCard({ clientId }: { clientId: string }) {
  const res = await apiFetch(
    `/professional/clients/${encodeURIComponent(clientId)}/training-plan`,
  );
  if (!res.ok) return null;
  const plan: TrainingPlan | null = await res.json();
  const href = `/app/coach/clientes/${clientId}/plan`;

  return (
    <section className={ui.card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className={`${ui.cardTitle} flex items-center gap-2`}>
          <DumbbellIcon className="size-5 shrink-0" />
          Plan de entrenamiento
        </h2>
        <div className="flex flex-wrap gap-2">
          {/* RF-22: PDF del plan activo de este cliente. */}
          {plan && (
            <a href={`/api/pdf/plan-entrenamiento?cliente=${clientId}`} download className={ui.btnOutline}>
              PDF
            </a>
          )}
          <Link href={href} className={ui.btnPrimary}>
            {plan ? "Crear plan nuevo" : "Crear plan"}
          </Link>
        </div>
      </div>

      {plan ? (
        <>
          <p className="mt-3 font-semibold text-neutral-800">{plan.title}</p>
          <p className="text-sm text-neutral-500">
            Creado el {dateFormat.format(new Date(plan.createdAt))}
          </p>
          <ol className="mt-3 grid gap-1 text-neutral-700">
            {plan.days.map((day) => (
              <li key={day.id}>
                <span className="font-semibold">{day.name}</span>
                {": "}
                {day.exercises.length === 1
                  ? "1 ejercicio"
                  : `${day.exercises.length} ejercicios`}
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="mt-3 text-neutral-600">Todavía no tiene un plan de entrenamiento.</p>
      )}
    </section>
  );
}
