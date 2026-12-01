import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CalendarIcon } from "@/components/icons";
import { AppointmentStatusPill } from "@/components/status-pill";
import { AppointmentForm } from "@/components/appointment-form";
import { appointmentTypeLabels, formatAppointment, nowInCostaRicaLocal, upcomingWith, type Appointment } from "@/lib/appointment";

// Citas del lado del profesional (RF-27). Coach y nutricionista montan estas piezas en su
// carpeta con su basePath ("/app/coach" o "/app/nutritionist").

// Tarjeta del detalle del cliente: sus próximas citas con este profesional y "Agendar cita".
export async function AppointmentCard({ clientId, basePath }: { clientId: string; basePath: string }) {
  const res = await apiFetch("/appointments");
  if (!res.ok) return null;
  const next = upcomingWith((await res.json()) as Appointment[], clientId).slice(0, 3);
  return (
    <section className={ui.card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className={`${ui.cardTitle} flex items-center gap-2`}>
          <CalendarIcon className="size-5 shrink-0" />
          Citas
        </h2>
        <Link href={`${basePath}/clientes/${clientId}/cita`} className={ui.btnPrimary}>
          Agendar cita
        </Link>
      </div>
      {next.length === 0 ? (
        <p className="mt-3 text-neutral-600">No tiene citas próximas contigo.</p>
      ) : (
        <ul className="mt-3 grid gap-2">
          {next.map((appointment) => (
            <li key={appointment.id} className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-neutral-800 first-letter:uppercase">
                {formatAppointment(appointment.startsAt)} · {appointmentTypeLabels[appointment.type]}
              </span>
              <AppointmentStatusPill status={appointment.status} />
            </li>
          ))}
        </ul>
      )}
      <Link href="/app/citas" className="mt-3 inline-block text-sm font-semibold text-primary-600 underline">
        Ver todas mis citas
      </Link>
    </section>
  );
}

// Página para agendar una cita con un cliente suyo.
export async function NewAppointmentPage({ clientId, basePath, defaultType }: { clientId: string; basePath: string; defaultType: string }) {
  const res = await apiFetch(`/professional/clients/${encodeURIComponent(clientId)}`);
  if (!res.ok) {
    return (
      <section>
        <h1 className={ui.h1}>Acceso denegado</h1>
        <p className="mt-2 text-neutral-600">Este cliente no está asignado a ti.</p>
        <Link href={basePath} className={`${ui.btnOutline} mt-4`}>
          Volver a mis clientes
        </Link>
      </section>
    );
  }
  const client: { id: string; fullName: string } = await res.json();
  return (
    <section>
      <Breadcrumbs
        items={[
          { label: "Mis clientes", href: basePath },
          { label: client.fullName, href: `${basePath}/clientes/${client.id}` },
          { label: "Agendar cita" },
        ]}
      />
      <h1 className={ui.h1}>Agendar cita</h1>
      <p className={ui.lead}>
        Cita con <strong>{client.fullName}</strong>. Le aparecerá en su agenda para que la confirme.
      </p>
      <div className={`${ui.card} mt-6 max-w-2xl`}>
        <AppointmentForm clientId={client.id} basePath={basePath} minDateTime={nowInCostaRicaLocal()} defaultType={defaultType} />
      </div>
    </section>
  );
}
