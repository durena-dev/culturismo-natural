import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { NutritionIcon } from "@/components/icons";
import { TotalsLine } from "@/components/meal-plan-view";
import { dateFormat } from "@/lib/subscription";
import { dayTitle, type MealPlan } from "@/lib/meal-plan";

// Tarjeta "Plan alimenticio" del detalle del cliente (RF-18). El nutricionista la puede
// reemplazar (editHref); el coach solo la ve. Si la API niega el acceso, no se muestra.
export async function MealPlanCard({ clientId, editHref }: { clientId: string; editHref?: string }) {
  const res = await apiFetch(`/professional/clients/${encodeURIComponent(clientId)}/meal-plan`);
  if (!res.ok) return null;
  const plan: MealPlan | null = await res.json();

  return (
    <section className={ui.card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className={`${ui.cardTitle} flex items-center gap-2`}>
          <NutritionIcon className="size-5 shrink-0" />
          Plan alimenticio
        </h2>
        <div className="flex flex-wrap gap-2">
          {/* RF-22: PDF del plan vigente de este cliente (nutricionista y coach). */}
          {plan && (
            <a href={`/api/pdf/plan-alimenticio?cliente=${clientId}`} download className={ui.btnOutline}>
              PDF
            </a>
          )}
          {editHref && (
            <Link href={editHref} className={ui.btnPrimary}>
              {plan ? "Crear plan nuevo" : "Crear plan"}
            </Link>
          )}
        </div>
      </div>
      {plan ? (
        <>
          <p className="mt-3 font-semibold text-neutral-800">{plan.title}</p>
          <p className="text-sm text-neutral-500">
            Por {plan.nutritionistName}, el {dateFormat.format(new Date(plan.createdAt))}
          </p>
          <ul className="mt-3 grid gap-2">
            {plan.days.map((day) => (
              <li key={day.id}>
                <span className="font-semibold text-neutral-800">{dayTitle(day, plan.days.length)}</span>
                <TotalsLine totals={day.totals} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-3 text-neutral-600">Todavía no tiene un plan alimenticio.</p>
      )}
    </section>
  );
}
