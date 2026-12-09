import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LeadStatusPill, type LeadStatus } from "@/components/status-pill";
import { LeadActions } from "./lead-actions";

// RF-03: lista de solicitudes de acceso para el Administrador.

type Lead = {
  id: string;
  fullName: string;
  email: string;
  whatsapp: string;
  goal: string;
  experience: string;
  availability: string;
  injuries: string | null;
  message: string | null;
  status: LeadStatus;
  inviteToken: string | null;
  createdAt: string;
  redeemedAt: string | null;
};

const filters: { label: string; status?: LeadStatus }[] = [
  { label: "Todas" },
  { label: "Nuevas", status: "NEW" },
  { label: "Contactadas", status: "CONTACTED" },
  { label: "Aprobadas", status: "APPROVED" },
  { label: "Rechazadas", status: "REJECTED" },
];

const dateFormat = new Intl.DateTimeFormat("es-CR", {
  timeZone: "America/Costa_Rica",
  dateStyle: "medium",
  timeStyle: "short",
});

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>;
}) {
  const { estado } = await searchParams;
  const query = estado ? `?status=${encodeURIComponent(estado)}` : "";
  const res = await apiFetch(`/admin/leads${query}`);
  if (!res.ok) {
    return (
      <p role="alert" className={ui.alertDanger}>
        <strong>Error:</strong> no se pudieron cargar las solicitudes.
      </p>
    );
  }
  const leads: Lead[] = await res.json();

  return (
    <>
      <Breadcrumbs items={[{ label: "Panel", href: "/app/admin" }, { label: "Solicitudes" }]} />
      <h1 className={ui.h1}>Solicitudes de acceso</h1>

      <nav aria-label="Filtrar por estado" className="mt-4 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const active = filter.status === estado;
          return (
            <Link
              key={filter.label}
              href={filter.status ? `?estado=${filter.status}` : "?"}
              aria-current={active ? "page" : undefined}
              className={active ? ui.chipActive : ui.chip}
            >
              {filter.label}
            </Link>
          );
        })}
      </nav>

      {leads.length === 0 ? (
        <p className="mt-6 text-neutral-600">No hay solicitudes.</p>
      ) : (
        <ul className="mt-6 grid gap-4 xl:grid-cols-2">
          {leads.map((lead) => (
            <li key={lead.id} className={ui.card}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className={ui.cardTitle}>{lead.fullName}</h2>
                  <p className="text-sm text-neutral-600">
                    {lead.email} · WhatsApp {lead.whatsapp}
                  </p>
                </div>
                <LeadStatusPill status={lead.status} />
              </div>

              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="font-semibold text-neutral-700">Objetivo</dt>
                <dd className="text-neutral-600">{lead.goal}</dd>
                <dt className="font-semibold text-neutral-700">Recibida</dt>
                <dd className="text-neutral-600">{dateFormat.format(new Date(lead.createdAt))}</dd>
              </dl>

              <details className="mt-3">
                <summary className="cursor-pointer font-semibold text-primary-600">
                  Ver detalles
                </summary>
                <dl className="mt-2 grid gap-2 text-sm">
                  <Detail label="Experiencia" value={lead.experience} />
                  <Detail label="Disponibilidad" value={lead.availability} />
                  <Detail label="Lesiones" value={lead.injuries} />
                  <Detail label="Mensaje" value={lead.message} />
                </dl>
              </details>

              {lead.redeemedAt && (
                <p className="mt-3 text-sm text-success">
                  Invitación usada el {dateFormat.format(new Date(lead.redeemedAt))}.
                </p>
              )}

              <LeadActions
                id={lead.id}
                status={lead.status}
                inviteToken={lead.inviteToken}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="font-semibold text-neutral-700">{label}:</dt>
      <dd className="whitespace-pre-line text-neutral-600">{value || "—"}</dd>
    </div>
  );
}
