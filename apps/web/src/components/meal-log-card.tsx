import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { ProgressIcon } from "@/components/icons";
import { formatNumber } from "@/lib/number";
import { formatDay } from "@/lib/workout";
import type { MealsSummary } from "@/lib/meal-log";

// Tarjeta "Comidas y cumplimiento" del detalle del cliente que ve el nutricionista (RF-21):
// los últimos días registrados con sus calorías y el porcentaje de la meta.
export async function MealLogCard({ clientId }: { clientId: string }) {
  const res = await apiFetch(`/professional/clients/${encodeURIComponent(clientId)}/meals`);
  if (!res.ok) return null;
  const summary: MealsSummary = await res.json();
  const latest = summary.days.slice(0, 3);
  const kcal = (value: number) => formatNumber(Math.round(value)).replace(/,00$/, "");

  return (
    <section className={ui.card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className={`${ui.cardTitle} flex items-center gap-2`}>
          <ProgressIcon className="size-5 shrink-0" />
          Comidas y cumplimiento
        </h2>
        <Link href={`/app/nutritionist/clientes/${clientId}/comidas`} className={ui.btnSecondary}>
          Ver historial
        </Link>
      </div>
      <p className="mt-1 text-sm text-neutral-500">
        Últimas 4 semanas: {summary.days.length === 1 ? "1 día registrado" : `${summary.days.length} días registrados`}.
      </p>
      {latest.length === 0 ? (
        <p className="mt-3 text-neutral-600">Todavía no registra comidas en estas semanas.</p>
      ) : (
        <ul className="mt-3 grid gap-1 text-neutral-700">
          {latest.map((day) => (
            <li key={day.date}>
              <span className="inline-block font-semibold first-letter:uppercase">{formatDay(day.date)}</span>
              {": "}
              {kcal(day.totals.calories)} kcal
              {day.compliance ? ` · ${formatNumber(day.compliance.calories)} % de la meta` : " · sin meta definida"}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
