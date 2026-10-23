import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { AssignmentForm } from "./assignment-form";

// RF-10: cada cliente queda asignado a un coach y a un nutricionista.

type Person = { id: string; fullName: string };

type Client = Person & {
  email: string;
  isActive: boolean;
  coach: Person | null;
  nutritionist: Person | null;
};

type Professional = Person & {
  role: "COACH" | "NUTRITIONIST";
  isActive: boolean;
};

export default async function ClientsPage() {
  const [clientsRes, professionalsRes] = await Promise.all([
    apiFetch("/admin/clients"),
    apiFetch("/admin/professionals"),
  ]);
  if (!clientsRes.ok || !professionalsRes.ok) {
    return (
      <p role="alert" className={ui.alertDanger}>
        <strong>Error:</strong> no se pudieron cargar los clientes.
      </p>
    );
  }
  const clients: Client[] = await clientsRes.json();
  const professionals: Professional[] = await professionalsRes.json();

  // Solo los profesionales activos se pueden asignar.
  const options = (role: Professional["role"]) =>
    professionals.filter((p) => p.role === role && p.isActive);

  return (
    <>
      <Breadcrumbs items={[{ label: "Panel", href: "/app/admin" }, { label: "Clientes" }]} />
      <h1 className={ui.h1}>Clientes y asignaciones</h1>
      <p className="mt-2 text-neutral-600">
        Cada cliente debe tener un coach y un nutricionista.
      </p>

      {clients.length === 0 ? (
        <p className="mt-6 text-neutral-600">Todavía no hay clientes.</p>
      ) : (
        <ul className="mt-6 grid gap-4">
          {clients.map((client) => {
            const complete = client.coach && client.nutritionist;
            return (
              <li key={client.id} className={ui.card}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-primary-700">{client.fullName}</h2>
                    <p className="text-sm text-neutral-600">{client.email}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-0.5 text-sm font-semibold ${
                      complete
                        ? "bg-success-bg text-success"
                        : "bg-warning-bg text-warning"
                    }`}
                  >
                    {complete ? "Asignado" : "Asignación incompleta"}
                  </span>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <AssignmentForm
                    clientId={client.id}
                    role="COACH"
                    currentId={client.coach?.id ?? null}
                    options={options("COACH")}
                  />
                  <AssignmentForm
                    clientId={client.id}
                    role="NUTRITIONIST"
                    currentId={client.nutritionist?.id ?? null}
                    options={options("NUTRITIONIST")}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
