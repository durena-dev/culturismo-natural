import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import type { Exercise, PlanDraft, TrainingPlan } from "@/lib/training-plan";
import { PlanBuilder } from "./plan-builder";

// RF-13: el coach arma el plan de entrenamiento de un cliente suyo.
// Esta página corre en el servidor: trae el cliente, el catálogo y el plan actual y se los
// pasa al formulario ("use client"), que no puede llamar a la API por su cuenta.

// Plan actual → borrador del formulario (todo como texto). Sin plan: un día con un ejercicio.
function toDraft(plan: TrainingPlan | null): PlanDraft {
  if (!plan) {
    return {
      title: "",
      notes: "",
      days: [
        {
          key: "d0",
          name: "Día 1",
          notes: "",
          exercises: [
            { key: "e0", exerciseId: "", sets: "", reps: "", rir: "", restSeconds: "", tempo: "", notes: "" },
          ],
        },
      ],
    };
  }
  const text = (value: number | string | null) => (value == null ? "" : String(value));
  return {
    title: plan.title,
    notes: plan.notes ?? "",
    days: plan.days.map((day) => ({
      key: day.id,
      name: day.name,
      notes: day.notes ?? "",
      exercises: day.exercises.map((item) => ({
        key: item.id,
        exerciseId: item.exerciseId,
        sets: text(item.sets),
        reps: item.reps,
        rir: text(item.rir),
        restSeconds: text(item.restSeconds),
        tempo: item.tempo ?? "",
        notes: item.notes ?? "",
      })),
    })),
  };
}

export default async function CoachPlanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const clientPath = `/professional/clients/${encodeURIComponent(id)}`;
  const [clientRes, exercisesRes, planRes] = await Promise.all([
    apiFetch(clientPath),
    apiFetch("/exercises"),
    apiFetch(`${clientPath}/training-plan`),
  ]);

  // La API responde 403 si el cliente no está asignado a este coach (RNF-02).
  if (!clientRes.ok || !planRes.ok) {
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
  if (!exercisesRes.ok) {
    return (
      <p role="alert" className={ui.alertDanger}>
        <strong>Error:</strong> no se pudo cargar el catálogo de ejercicios.
      </p>
    );
  }

  const client: { id: string; fullName: string } = await clientRes.json();
  const exercises: Exercise[] = await exercisesRes.json();
  const plan: TrainingPlan | null = await planRes.json();
  const clientHref = `/app/coach/clientes/${client.id}`;

  return (
    <section>
      <Breadcrumbs
        items={[
          { label: "Mis clientes", href: "/app/coach" },
          { label: client.fullName, href: clientHref },
          { label: "Plan de entrenamiento" },
        ]}
      />
      <h1 className={ui.h1}>{plan ? "Plan nuevo" : "Crear plan"}</h1>
      <p className={ui.lead}>
        Plan de entrenamiento de <strong>{client.fullName}</strong>.
      </p>

      {plan && (
        <p role="note" className="mt-4 rounded-lg bg-primary-50 p-4 text-primary-700">
          <strong>Al guardar, este plan reemplaza al actual</strong> («{plan.title}»). El
          formulario parte de una copia para que solo cambies lo necesario.
        </p>
      )}

      <PlanBuilder
        clientId={client.id}
        cancelHref={clientHref}
        exercises={exercises}
        initialDraft={toDraft(plan)}
      />
    </section>
  );
}
