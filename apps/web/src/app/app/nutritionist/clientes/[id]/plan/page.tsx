import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { formatNumber } from "@/lib/number";
import type { MacroTarget } from "@/lib/macro-target";
import type { Food, MealPlan, MealPlanDraft } from "@/lib/meal-plan";
import { MealPlanBuilder } from "./meal-plan-builder";

// RF-18: el nutricionista arma el plan alimenticio de un cliente suyo. El nuevo reemplaza al
// vigente. Esta página corre en el servidor: trae el cliente, el catálogo, el plan y la meta y
// se los pasa al formulario ("use client"), que no puede llamar a la API por su cuenta.

// Plan vigente → borrador (claves fijas sacadas de los ids, para que el servidor y el navegador
// dibujen lo mismo). Sin plan: el lunes con un desayuno de un alimento.
function toDraft(plan: MealPlan | null): MealPlanDraft {
  if (!plan) {
    return {
      title: "",
      notes: "",
      days: [
        {
          key: "d1",
          dayNumber: 1,
          name: "",
          meals: [{ key: "d1-m1", mealType: "BREAKFAST", notes: "", items: [{ key: "d1-m1-i1", foodId: "", quantity: "1", notes: "" }] }],
        },
      ],
    };
  }
  return {
    title: plan.title,
    notes: plan.notes ?? "",
    days: plan.days.map((day) => ({
      key: day.id,
      dayNumber: day.dayNumber,
      name: day.name ?? "",
      meals: day.meals.map((meal) => ({
        key: meal.id,
        mealType: meal.mealType,
        notes: meal.notes ?? "",
        items: meal.items.map((item) => ({
          key: item.id,
          foodId: item.food.id,
          quantity: formatNumber(item.quantity).replace(/,00$/, ""),
          notes: item.notes ?? "",
        })),
      })),
    })),
  };
}

export default async function NutritionistPlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const clientPath = `/professional/clients/${encodeURIComponent(id)}`;
  const [clientRes, foodsRes, planRes, targetRes] = await Promise.all([
    apiFetch(clientPath),
    apiFetch("/foods"),
    apiFetch(`${clientPath}/meal-plan`),
    apiFetch(`${clientPath}/macro-target`),
  ]);

  if (!clientRes.ok || !planRes.ok) {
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
  if (!foodsRes.ok) {
    return (
      <p role="alert" className={ui.alertDanger}>
        <strong>Error:</strong> no se pudo cargar el catálogo de alimentos.
      </p>
    );
  }

  const client: { id: string; fullName: string } = await clientRes.json();
  const foods: Food[] = await foodsRes.json();
  const plan: MealPlan | null = await planRes.json();
  const target: MacroTarget | null = targetRes.ok ? await targetRes.json() : null;
  const clientHref = `/app/nutritionist/clientes/${client.id}`;

  return (
    <section>
      <Breadcrumbs
        items={[
          { label: "Mis clientes", href: "/app/nutritionist" },
          { label: client.fullName, href: clientHref },
          { label: "Plan alimenticio" },
        ]}
      />
      <h1 className={ui.h1}>{plan ? "Plan nuevo" : "Crear plan"}</h1>
      <p className={ui.lead}>
        Plan alimenticio de <strong>{client.fullName}</strong>. Las cantidades son porciones del
        catálogo (por ejemplo, 1,5 × 100 g de arroz = 150 g).
      </p>
      {plan && (
        <p role="note" className="mt-4 rounded-lg bg-primary-50 p-4 text-primary-700">
          <strong>Al guardar, este plan reemplaza al actual</strong> («{plan.title}»). El formulario
          parte de una copia para que solo cambies lo necesario.
        </p>
      )}
      <MealPlanBuilder
        clientId={client.id}
        cancelHref={clientHref}
        foods={foods}
        target={target}
        initialDraft={toDraft(plan)}
      />
    </section>
  );
}
