import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { NutritionIcon } from "@/components/icons";
import { MacroTargetFigures } from "@/components/macro-target-view";
import { MealPlanView } from "@/components/meal-plan-view";
import { dateFormat } from "@/lib/subscription";
import type { MacroTarget } from "@/lib/macro-target";
import type { MealPlan } from "@/lib/meal-plan";

// RF-19: el cliente consulta su plan alimenticio y su meta vigentes. Solo consulta: no exige
// suscripción (regla de P6). Si falta uno de los dos, se le informa (RF-19, 2a).
export default async function ClientNutritionPage() {
  const [targetRes, planRes] = await Promise.all([apiFetch("/client/macro-target"), apiFetch("/client/meal-plan")]);
  const target: MacroTarget | null = targetRes.ok ? await targetRes.json() : null;
  const plan: MealPlan | null | undefined = planRes.ok ? await planRes.json() : undefined;

  return (
    <>
      <Breadcrumbs items={[{ label: "Inicio", href: "/app/client" }, { label: "Mi nutrición" }]} />
      <h1 className={ui.h1}>Mi nutrición</h1>
      {/* RF-20 y RF-21: registrar lo que comió y ver su cumplimiento. */}
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href="/app/client/nutricion/comidas" className={ui.btnPrimary}>
          Registrar comidas y ver mi cumplimiento
        </Link>
        {/* RF-22: el PDF solo si hay plan. */}
        {plan && (
          <a href="/api/pdf/plan-alimenticio" download className={ui.btnOutline}>
            Descargar PDF del plan
          </a>
        )}
      </div>

      <section className={`${ui.card} mt-6`}>
        <h2 className={ui.cardTitle}>Meta diaria</h2>
        {target ? (
          <MacroTargetFigures target={target} />
        ) : (
          <p className="mt-2 text-neutral-600">Tu nutricionista todavía no define tu meta.</p>
        )}
      </section>

      {plan === undefined ? (
        <p role="alert" className={`${ui.alertDanger} mt-6`}>
          <strong>Error:</strong> no se pudo cargar tu plan. Intenta de nuevo en un momento.
        </p>
      ) : plan === null ? (
        <section className={`${ui.card} mt-6 flex flex-col items-center gap-3 py-10 text-center`}>
          <NutritionIcon className="size-10 text-primary-300" />
          <p className={ui.cardTitle}>Todavía no tienes un plan alimenticio</p>
          <p className="max-w-md text-neutral-600">
            Tu nutricionista te asignará uno. Cuando lo haga, aparecerá aquí organizado por día y comida.
          </p>
        </section>
      ) : (
        <section className="mt-6">
          <h2 className={ui.h3}>{plan.title}</h2>
          <p className="text-sm text-neutral-600">
            Preparado por {plan.nutritionistName} el {dateFormat.format(new Date(plan.createdAt))}.
            {plan.days.length === 1 && " Vale para todos los días."}
          </p>
          {plan.notes && (
            <p className="mt-3 whitespace-pre-line rounded-lg bg-primary-50 p-4 text-primary-700">{plan.notes}</p>
          )}
          <MealPlanView plan={plan} target={target} />
        </section>
      )}
    </>
  );
}
