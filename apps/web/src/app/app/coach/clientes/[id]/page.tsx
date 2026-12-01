import { ClientDetail } from "@/components/my-clients";
import { TrainingPlanCard } from "@/components/training-plan-card";
import { WorkoutHistoryCard } from "@/components/workout-history-card";
import { MacroTargetCard } from "@/components/macro-target-card";
import { MealPlanCard } from "@/components/meal-plan-card";
import { CheckInHistoryCard } from "@/components/check-in-pages";
import { AppointmentCard } from "@/components/appointment-pages";

export default async function CoachClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ClientDetail clientId={id} basePath="/app/coach">
      <TrainingPlanCard clientId={id} />
      <WorkoutHistoryCard clientId={id} />
      {/* El coach ve la meta de su nutricionista, pero no la cambia (RF-17). */}
      <MacroTargetCard clientId={id} />
      <MealPlanCard clientId={id} />
      <CheckInHistoryCard clientId={id} basePath="/app/coach" />
      <AppointmentCard clientId={id} basePath="/app/coach" />
    </ClientDetail>
  );
}
