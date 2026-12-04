import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import {
  ClientSubscriptionPill,
  ProfileStatusPill,
  type SubscriptionStatus,
} from "@/components/status-pill";
import type { ClientProfile } from "@/lib/client-profile";
import { experienceLabel } from "@/lib/experience";
import { formatNumber } from "@/lib/number";
import { dateFormat } from "@/lib/subscription";

// Mis clientes (RF-12): la API devuelve solo los asignados a quien llama, con su perfil y estado.
type AssignedClient = {
  id: string;
  fullName: string;
  email: string;
  whatsapp: string | null;
  profileCompleted: boolean;
  goal: string | null;
  subscriptionStatus: SubscriptionStatus | null;
  hasAccess: boolean;
};

type ClientDetailData = {
  id: string;
  fullName: string;
  email: string;
  whatsapp: string | null;
  profile: ClientProfile | null;
  subscriptionStatus: SubscriptionStatus | null;
  hasAccess: boolean;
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
  const pending = clients.filter((client) => !client.profileCompleted).length;

  return (
    <section className="mt-6">
      <div className="flex flex-wrap gap-4">
        <div className={`${ui.card} min-w-56`}>
          <p className="text-neutral-600">Clientes asignados</p>
          <p className={`${ui.stat} mt-2`}>{clients.length}</p>
        </div>
        <div className={`${ui.card} min-w-56`}>
          <p className="text-neutral-600">Con el perfil pendiente</p>
          <p className={`${ui.stat} mt-2`}>{pending}</p>
        </div>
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
                <div className="mt-2 flex flex-wrap gap-2">
                  <ProfileStatusPill completed={client.profileCompleted} />
                  <ClientSubscriptionPill status={client.subscriptionStatus} />
                </div>
                {client.goal && (
                  <p className="mt-2 line-clamp-2 text-neutral-700">
                    <span className="font-semibold">Meta:</span> {client.goal}
                  </p>
                )}
                <Link
                  href={`${basePath}/clientes/${client.id}`}
                  className={`${ui.btnSecondary} mt-3`}
                >
                  Ver cliente
                </Link>
              </li>
            ))}
          </ul>

          {/* Computadora: tabla. "relative" encierra el texto sr-only (position: absolute) de la
              última columna dentro del desplazamiento; sin él, a 768 px la página entera se
              desplazaba de lado (P18, RNF-08). */}
          <div className="relative mt-6 hidden overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-sm md:block">
            <table className="w-full text-left">
              <thead className="bg-primary-50 text-primary-700">
                <tr>
                  <th scope="col" className="px-6 py-4 font-bold">Cliente</th>
                  <th scope="col" className="px-6 py-4 font-bold">Meta</th>
                  <th scope="col" className="px-6 py-4 font-bold">Perfil</th>
                  <th scope="col" className="px-6 py-4 font-bold">Suscripción</th>
                  <th scope="col" className="px-6 py-4"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr key={client.id} className="border-t border-neutral-100 align-top hover:bg-primary-50">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-neutral-800">{client.fullName}</p>
                      <p className="text-sm text-neutral-600">{client.email}</p>
                    </td>
                    <td className="max-w-xs px-6 py-4 text-neutral-600">
                      <span className="line-clamp-2">{client.goal ?? "—"}</span>
                    </td>
                    <td className="px-6 py-4">
                      <ProfileStatusPill completed={client.profileCompleted} />
                    </td>
                    <td className="px-6 py-4">
                      <ClientSubscriptionPill status={client.subscriptionStatus} />
                    </td>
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

// Una fila de datos del perfil: etiqueta arriba, valor abajo.
function Item({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-sm text-neutral-500">{label}</dt>
      <dd className="mt-0.5 whitespace-pre-line text-neutral-800 [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

// children: secciones propias de cada rol debajo del perfil (por ejemplo, el plan de
// entrenamiento del coach). Solo se muestran si el cliente está asignado a quien llama.
export async function ClientDetail({
  clientId,
  basePath,
  children,
}: {
  clientId: string;
  basePath: string;
  children?: React.ReactNode;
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
  const client: ClientDetailData = await res.json();
  const profile = client.profile;

  return (
    <section>
      <Breadcrumbs
        items={[{ label: "Mis clientes", href: basePath }, { label: client.fullName }]}
      />
      <h1 className={ui.h1}>{client.fullName}</h1>
      <div className="mt-3 flex flex-wrap gap-2">
        <ProfileStatusPill completed={profile?.onboardingCompleted ?? false} />
        <ClientSubscriptionPill status={client.subscriptionStatus} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <section className={`${ui.card} lg:col-span-2`}>
          <h2 className={ui.cardTitle}>Perfil</h2>
          {profile?.onboardingCompleted ? (
            <>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <Item label="Altura">{formatNumber(profile.heightCm ?? 0)} cm</Item>
                <Item label="Peso">{formatNumber(profile.weightKg ?? 0)} kg</Item>
                <Item label="Meta" wide>{profile.goal ?? "—"}</Item>
                <Item label="Experiencia">{experienceLabel(profile.experienceLevel)}</Item>
                <Item label="Disponibilidad">{profile.availability ?? "—"}</Item>
                <Item label="Lesiones o molestias" wide>{profile.injuries ?? "Ninguna"}</Item>
              </dl>
              <p className="mt-4 text-sm text-neutral-500">
                Actualizado el {dateFormat.format(new Date(profile.updatedAt))}.
              </p>
            </>
          ) : (
            <p className="mt-2 text-neutral-600">
              El cliente todavía no completa su perfil. Aparecerá aquí cuando lo haga.
            </p>
          )}
        </section>

        <section className={ui.card}>
          <h2 className={ui.cardTitle}>Contacto</h2>
          <dl className="mt-4 grid gap-4">
            <Item label="Correo">{client.email}</Item>
            <Item label="WhatsApp">{client.whatsapp ?? "—"}</Item>
          </dl>
        </section>
      </div>

      {children && <div className="mt-4 grid gap-4">{children}</div>}
    </section>
  );
}
