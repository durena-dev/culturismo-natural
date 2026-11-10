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
      <div className={`${ui.card} inline-block min-w-56`}>
        <p className="text-neutral-600">Clientes asignados</p>
        <p className={`${ui.stat} mt-2`}>{clients.length}</p>
      </div>

      {clients.length === 0 ? (
        <p className="mt-6 text-neutral-600">Todavía no tienes clientes asignados.</p>
      ) : (
        <>
          {/* Celular: una tarjeta por cliente */}
          <ul className="mt-6 grid gap-3 md:hidden">
            {clients.map((client) => (
              <li key={client.id} className={ui.card}>
                <h2 className={ui.cardTitle}>{client.fullName}</h2>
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

          {/* Computadora: tabla */}
          <div className="mt-6 hidden overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-sm md:block">
            <table className="w-full text-left">
              <thead className="bg-primary-50 text-primary-700">
                <tr>
                  <th scope="col" className="px-6 py-4 font-bold">Cliente</th>
                  <th scope="col" className="px-6 py-4 font-bold">Correo</th>
                  <th scope="col" className="px-6 py-4 font-bold">WhatsApp</th>
                  <th scope="col" className="px-6 py-4"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr key={client.id} className="border-t border-neutral-100 hover:bg-primary-50">
                    <td className="px-6 py-4 font-semibold text-neutral-800">{client.fullName}</td>
                    <td className="px-6 py-4 text-neutral-600">{client.email}</td>
                    <td className="px-6 py-4 text-neutral-600">{client.whatsapp ?? "—"}</td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`${basePath}/clientes/${client.id}`}
                        className="font-semibold text-primary-600 underline hover:text-primary-700"
                      >
                        Ver cliente
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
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
