import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { getClientTrainingPlan } from "@/lib/client-training-plan";
import { getSubscriptionInfo } from "@/lib/subscription";
import type { Exercise } from "@/lib/training-plan";
import { addDays, todayInCostaRica, WORKOUT_LIMITS } from "@/lib/workout";
import { WorkoutForm } from "./workout-form";

// RF-15: el cliente registra lo que entrenó. ?dia=<id> trae ya listados los ejercicios de ese
// día del plan. Sin suscripción activa no se puede registrar (regla de P6): se le avisa.
export default async function RegisterWorkoutPage({
  searchParams,
}: {
  searchParams: Promise<{ dia?: string }>;
}) {
  const { dia } = await searchParams;
  const [info, plan, exercisesRes] = await Promise.all([
    getSubscriptionInfo(),
    getClientTrainingPlan(),
    apiFetch("/exercises"),
  ]);

  const header = (
    <>
      <Breadcrumbs
        items={[
          { label: "Inicio", href: "/app/client" },
          { label: "Mi entrenamiento", href: "/app/client/entrenamiento" },
          { label: "Registrar" },
        ]}
      />
      <h1 className={ui.h1}>Registrar entrenamiento</h1>
    </>
  );

  if (info && !info.hasAccess) {
    return (
      <>
        {header}
        <div role="status" className="mt-6 rounded-xl border border-warning/20 bg-warning-bg p-5 text-warning">
          <p className="font-bold">Necesitas una suscripción activa para registrar entrenamientos.</p>
          <p className="mt-1">Puedes seguir viendo tu plan y tu historial.</p>
          <Link href="/app/client/billing" className={`${ui.btnAccent} mt-3`}>
            Ir a mi suscripción
          </Link>
        </div>
      </>
    );
  }
  if (!exercisesRes.ok) {
    return (
      <>
        {header}
        <p role="alert" className={`${ui.alertDanger} mt-6`}>
          <strong>Error:</strong> no se pudo cargar el catálogo de ejercicios.
        </p>
      </>
    );
  }

  const exercises: Exercise[] = await exercisesRes.json();
  const today = todayInCostaRica();
  const days = plan?.days ?? [];
  const initialDayId = days.some((day) => day.id === dia) ? (dia as string) : "";

  return (
    <>
      {header}
      <p className={ui.lead}>
        Anota las repeticiones y el peso de cada serie. Si fue con tu propio peso (dominadas,
        fondos), pon 0 kg.
      </p>
      <WorkoutForm
        exercises={exercises}
        days={days}
        initialDayId={initialDayId}
        today={today}
        minDate={addDays(today, -WORKOUT_LIMITS.daysBack)}
      />
    </>
  );
}
