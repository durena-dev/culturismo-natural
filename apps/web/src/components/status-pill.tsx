// Píldora de estado (docs/guia-estilos.md, sección 4): siempre con texto, nunca solo color.

const leadStatus = {
  NEW: { text: "Nuevo", className: "bg-info-bg text-info" },
  CONTACTED: { text: "Contactado", className: "bg-warning-bg text-warning" },
  APPROVED: { text: "Aprobado", className: "bg-success-bg text-success" },
  REJECTED: { text: "Rechazado", className: "bg-danger-bg text-danger" },
} as const;

export type LeadStatus = keyof typeof leadStatus;

const subscriptionStatus = {
  ACTIVE: { text: "Activa", className: "bg-success-bg text-success" },
  PAST_DUE: { text: "Pago vencido", className: "bg-warning-bg text-warning" },
  CANCELED: { text: "Cancelada", className: "bg-danger-bg text-danger" },
  INCOMPLETE: { text: "Incompleta", className: "bg-neutral-state-bg text-neutral-state" },
} as const;

export type SubscriptionStatus = keyof typeof subscriptionStatus;

function Pill({ text, className }: { text: string; className: string }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-0.5 text-sm font-semibold ${className}`}
    >
      {text}
    </span>
  );
}

export function LeadStatusPill({ status }: { status: LeadStatus }) {
  return <Pill {...leadStatus[status]} />;
}

export function SubscriptionStatusPill({ status }: { status: SubscriptionStatus }) {
  return <Pill {...subscriptionStatus[status]} />;
}

// Suscripción del cliente, incluido el caso de que nunca haya pagado (P8, "Mis clientes").
export function ClientSubscriptionPill({ status }: { status: SubscriptionStatus | null }) {
  return status ? (
    <SubscriptionStatusPill status={status} />
  ) : (
    <Pill text="Sin suscripción" className="bg-neutral-state-bg text-neutral-state" />
  );
}

// Check-in semanal (RF-23, RF-25): enviado o revisado.
export function CheckInStatusPill({ status }: { status: "SUBMITTED" | "REVIEWED" }) {
  return status === "REVIEWED" ? (
    <Pill text="Revisado" className="bg-success-bg text-success" />
  ) : (
    <Pill text="Enviado" className="bg-info-bg text-info" />
  );
}

// Cita (RF-27, RF-28): programada, confirmada, cancelada o completada.
const appointmentStatus = {
  SCHEDULED: { text: "Programada", className: "bg-info-bg text-info" },
  CONFIRMED: { text: "Confirmada", className: "bg-success-bg text-success" },
  CANCELED: { text: "Cancelada", className: "bg-danger-bg text-danger" },
  COMPLETED: { text: "Completada", className: "bg-neutral-state-bg text-neutral-state" },
} as const;

export type AppointmentStatus = keyof typeof appointmentStatus;

export function AppointmentStatusPill({ status }: { status: AppointmentStatus }) {
  return <Pill {...appointmentStatus[status]} />;
}

// Perfil del cliente (RF-11): completo o pendiente de llenar.
export function ProfileStatusPill({ completed }: { completed: boolean }) {
  return completed ? (
    <Pill text="Perfil completo" className="bg-success-bg text-success" />
  ) : (
    <Pill text="Perfil pendiente" className="bg-warning-bg text-warning" />
  );
}
