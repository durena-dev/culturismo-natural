import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import {
  ActiveToggle,
  CreateProfessionalForm,
  EditProfessionalForm,
  type Professional,
} from "./professional-forms";

// RF-10: el Administrador registra y edita coaches y nutricionistas.

const roleLabel = { COACH: "Coach", NUTRITIONIST: "Nutricionista" } as const;

export default async function ProfessionalsPage() {
  const res = await apiFetch("/admin/professionals");
  if (!res.ok) {
    return (
      <p role="alert" className={ui.alertDanger}>
        <strong>Error:</strong> no se pudieron cargar los profesionales.
      </p>
    );
  }
  const professionals: Professional[] = await res.json();

  return (
    <>
      <Breadcrumbs items={[{ label: "Panel", href: "/app/admin" }, { label: "Profesionales" }]} />
      <h1 className={ui.h1}>Profesionales</h1>

      <details className={`${ui.card} mt-6`}>
        <summary className="cursor-pointer font-bold text-primary-700">
          Nuevo coach o nutricionista
        </summary>
        <div className="mt-4">
          <CreateProfessionalForm />
        </div>
      </details>

      {professionals.length === 0 ? (
        <p className="mt-6 text-neutral-600">Todavía no hay profesionales.</p>
      ) : (
        <ul className="mt-6 grid gap-4 xl:grid-cols-2">
          {professionals.map((professional) => (
            <li key={professional.id} className={ui.card}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className={ui.cardTitle}>
                    {professional.fullName}
                  </h2>
                  <p className="text-sm text-neutral-600">
                    {roleLabel[professional.role]}
                    {professional.specialty && ` · ${professional.specialty}`}
                  </p>
                  <p className="text-sm text-neutral-600">{professional.email}</p>
                  <p className="text-sm text-neutral-500">
                    {professional.activeClients} cliente(s) asignado(s)
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-0.5 text-sm font-semibold ${
                    professional.isActive
                      ? "bg-success-bg text-success"
                      : "bg-neutral-state-bg text-neutral-state"
                  }`}
                >
                  {professional.isActive ? "Activo" : "Inactivo"}
                </span>
              </div>

              <details className="mt-3">
                <summary className="cursor-pointer font-semibold text-primary-600">
                  Editar datos
                </summary>
                <EditProfessionalForm professional={professional} />
              </details>

              <div className="mt-3">
                <ActiveToggle professional={professional} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
