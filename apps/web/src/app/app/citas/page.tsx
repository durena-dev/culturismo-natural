import { apiFetch, getMe } from "@/lib/api";
import { ui } from "@/components/ui";
import { CalendarIcon } from "@/components/icons";
import { AppointmentStatusPill } from "@/components/status-pill";
import { AppointmentActions } from "@/components/appointment-actions";
import { appointmentTypeLabels, formatAppointment, splitAppointments, type Appointment } from "@/lib/appointment";
import { participantRole } from "@/lib/messages";

// RF-27 y RF-28: agenda de citas de quien entra (cliente, coach o nutricionista). Es la misma
// página para los tres: la API devuelve solo las citas donde participa y qué puede cambiar.
export default async function AppointmentsPage() {
  const [me, res] = await Promise.all([getMe(), apiFetch("/appointments")]);
  // El administrador no tiene citas: sin esto veía "Error: no se pudieron cargar…" (QA 8/12/2026).
  if (me?.role === "ADMIN") {
    return (
      <section>
        <h1 className={ui.h1}>Acceso denegado</h1>
        <p className="mt-2 text-neutral-600">No tienes permiso para ver esta sección.</p>
      </section>
    );
  }
  const all: Appointment[] | null = res.ok ? await res.json() : null;
  const { upcoming, past } = splitAppointments(all ?? []);

  const list = (items: Appointment[]) => (
    <ul className="mt-4 grid gap-3">
      {items.map((appointment) => (
        <li key={appointment.id} className={ui.card}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-neutral-800 first-letter:uppercase">{formatAppointment(appointment.startsAt)}</p>
              <p className="text-sm text-neutral-600">
                {appointmentTypeLabels[appointment.type]} · {appointment.durationMinutes} min · con {appointment.other.fullName} (
                {participantRole[appointment.other.role] ?? appointment.other.role})
              </p>
            </div>
            <AppointmentStatusPill status={appointment.status} />
          </div>
          {appointment.notes && <p className="mt-2 whitespace-pre-line text-neutral-700">{appointment.notes}</p>}
          <AppointmentActions appointment={appointment} />
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <h1 className={ui.h1}>Citas</h1>
      <p className={ui.lead}>
        {me?.role === "CLIENT"
          ? "Las citas que agendó tu coach o tu nutricionista. Confírmalas o cancélalas aquí."
          : "Tus citas con clientes. Para agendar una, entra al detalle del cliente."}
      </p>
      {all === null ? (
        <p role="alert" className={`${ui.alertDanger} mt-6`}>
          <strong>Error:</strong> no se pudieron cargar tus citas.
        </p>
      ) : all.length === 0 ? (
        <section className={`${ui.card} mt-6 flex flex-col items-center gap-3 py-10 text-center`}>
          <CalendarIcon className="size-10 text-primary-300" />
          <p className="text-neutral-600">Todavía no hay citas.</p>
        </section>
      ) : (
        <>
          <h2 className={`${ui.h3} mt-8`}>Próximas y pendientes</h2>
          {upcoming.length === 0 ? <p className="mt-2 text-neutral-600">No hay citas próximas.</p> : list(upcoming)}
          {past.length > 0 && (
            <>
              <h2 className={`${ui.h3} mt-8`}>Anteriores</h2>
              {list(past)}
            </>
          )}
        </>
      )}
    </>
  );
}
