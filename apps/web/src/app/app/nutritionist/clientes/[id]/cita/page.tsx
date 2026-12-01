import { NewAppointmentPage } from "@/components/appointment-pages";

// RF-27: agendar una cita con un cliente suyo.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NewAppointmentPage clientId={id} basePath="/app/nutritionist" defaultType="NUTRITION" />;
}
