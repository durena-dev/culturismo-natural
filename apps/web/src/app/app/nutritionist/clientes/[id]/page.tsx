import { ClientDetail } from "@/components/my-clients";

export default async function NutritionistClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ClientDetail clientId={id} basePath="/app/nutritionist" />;
}
