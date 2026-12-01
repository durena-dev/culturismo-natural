import { ClientDetail } from "@/components/my-clients";
import { TrainingPlanCard } from "@/components/training-plan-card";
import { WorkoutHistoryCard } from "@/components/workout-history-card";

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
    </ClientDetail>
  );
}
