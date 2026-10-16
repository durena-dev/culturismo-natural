// Píldora de estado (docs/guia-estilos.md, sección 4): siempre con texto, nunca solo color.

const leadStatus = {
  NEW: { text: "Nuevo", className: "bg-info-bg text-info" },
  CONTACTED: { text: "Contactado", className: "bg-warning-bg text-warning" },
  APPROVED: { text: "Aprobado", className: "bg-success-bg text-success" },
  REJECTED: { text: "Rechazado", className: "bg-danger-bg text-danger" },
} as const;

export type LeadStatus = keyof typeof leadStatus;

export function LeadStatusPill({ status }: { status: LeadStatus }) {
  const { text, className } = leadStatus[status];
  return (
    <span
      className={`inline-block rounded-full px-3 py-0.5 text-sm font-semibold ${className}`}
    >
      {text}
    </span>
  );
}
