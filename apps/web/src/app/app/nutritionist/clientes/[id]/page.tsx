import { ClientDetail } from "@/components/my-clients";
import { MacroTargetCard } from "@/components/macro-target-card";

export default async function NutritionistClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ClientDetail clientId={id} basePath="/app/nutritionist">
      <MacroTargetCard clientId={id} editHref={`/app/nutritionist/clientes/${id}/meta`} />
    </ClientDetail>
  );
}
