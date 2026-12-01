import { CheckInDetail } from "@/components/check-in-pages";

// RF-24 y RF-25: detalle de un check-in y comentario del profesional.
export default async function CheckInDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ comentado?: string }>;
}) {
  const { id } = await params;
  const { comentado } = await searchParams;
  return <CheckInDetail id={id} basePath="/app/nutritionist" commented={Boolean(comentado)} />;
}
