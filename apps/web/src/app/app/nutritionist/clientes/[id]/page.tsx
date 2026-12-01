import { ClientDetail } from "@/components/my-clients";
import { MacroTargetCard } from "@/components/macro-target-card";
import { MealPlanCard } from "@/components/meal-plan-card";
import { MealLogCard } from "@/components/meal-log-card";
import { CheckInHistoryCard } from "@/components/check-in-pages";
import { AppointmentCard } from "@/components/appointment-pages";

export default async function NutritionistClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ClientDetail clientId={id} basePath="/app/nutritionist">
      <MacroTargetCard clientId={id} editHref={`/app/nutritionist/clientes/${id}/meta`} />
      <MealPlanCard clientId={id} editHref={`/app/nutritionist/clientes/${id}/plan`} />
      <MealLogCard clientId={id} />
      <CheckInHistoryCard clientId={id} basePath="/app/nutritionist" />
      <AppointmentCard clientId={id} basePath="/app/nutritionist" />
    </ClientDetail>
  );
}
