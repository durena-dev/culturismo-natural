import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";

// Mis clientes (versión mínima de RF-12): la API devuelve solo los asignados a quien llama.
type AssignedClient = {
  id: string;
  fullName: string;
  email: string;
  whatsapp: string | null;
};

export async function MyClients({ basePath }: { basePath: string }) {
  const res = await apiFetch("/professional/clients");
  if (!res.ok) {
    return (
      <p role="alert" className={ui.alertDanger}>
        <strong>Error:</strong> no se pudieron cargar tus clientes.
      </p>
    );
  }
  const clients: AssignedClient[] = await res.json();

  return (
    <section className="mt-6">
      <h2 className={ui.h2}>Mis clientes</h2>
      {clients.length === 0 ? (
        <p className="mt-2 text-neutral-600">Todavía no tienes clientes asignados.</p>
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {clients.map((client) => (
            <li key={client.id} className={ui.card}>
              <h3 className="font-bold text-primary-700">{client.fullName}</h3>
              <p className="text-sm text-neutral-600">{client.email}</p>
              <Link
                href={`${basePath}/clientes/${client.id}`}
                className={`${ui.btnSecondary} mt-3`}
              >
                Ver cliente
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export async function ClientDetail({
  clientId,
  basePath,
}: {
  clientId: string;
  basePath: string;
}) {
  const res = await apiFetch(`/professional/clients/${encodeURIComponent(clientId)}`);
  if (!res.ok) {
    return (
      <section>
        <h1 className={ui.h1}>Acceso denegado</h1>
        <p className="mt-2 text-neutral-600">
          Este cliente no está asignado a ti.
        </p>
        <Link href={basePath} className={`${ui.btnOutline} mt-4`}>
          Volver a mis clientes
        </Link>
      </section>
    );
  }
  const client: AssignedClient = await res.json();

  return (
    <section>
      <Breadcrumbs
        items={[{ label: "Mis clientes", href: basePath }, { label: client.fullName }]}
      />
      <h1 className={ui.h1}>{client.fullName}</h1>
      <dl className={`${ui.card} mt-4 grid gap-2`}>
        <div>
          <dt className="font-semibold text-neutral-700">Correo:</dt>
          <dd className="text-neutral-600">{client.email}</dd>
        </div>
        <div>
          <dt className="font-semibold text-neutral-700">WhatsApp:</dt>
          <dd className="text-neutral-600">{client.whatsapp ?? "—"}</dd>
        </div>
      </dl>
      <p className="mt-4 text-sm text-neutral-500">
        El perfil completo del cliente se agrega en un paso posterior.
      </p>
    </section>
  );
}
