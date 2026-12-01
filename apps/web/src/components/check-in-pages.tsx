import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CheckIcon } from "@/components/icons";
import { CheckInComments, CheckInValues } from "@/components/check-in-view";
import { CheckInPhotos } from "@/components/check-in-photos";
import { CheckInCommentForm } from "@/components/check-in-comment-form";
import { CheckInStatusPill } from "@/components/status-pill";
import { weekLabel, type CheckIn } from "@/lib/check-in";

// Páginas de check-ins del coach y del nutricionista (RF-24, RF-25). Las dos son iguales; cada
// rol las monta en su carpeta con su basePath ("/app/coach" o "/app/nutritionist").

// Pendientes de todos sus clientes asignados (RF-25, paso 1).
export async function PendingCheckIns({ basePath }: { basePath: string }) {
  const res = await apiFetch("/professional/check-ins/pendientes");
  const pending: CheckIn[] | null = res.ok ? await res.json() : null;
  return (
    <>
      <h1 className={ui.h1}>Check-ins por revisar</h1>
      <p className={ui.lead}>Los check-ins enviados por tus clientes que todavía nadie comentó.</p>
      {pending === null ? (
        <p role="alert" className={`${ui.alertDanger} mt-6`}>
          <strong>Error:</strong> no se pudieron cargar los check-ins.
        </p>
      ) : pending.length === 0 ? (
        <section className={`${ui.card} mt-6 flex flex-col items-center gap-3 py-10 text-center`}>
          <CheckIcon className="size-10 text-primary-300" />
          <p className={ui.cardTitle}>Todo al día</p>
          <p className="text-neutral-600">No hay check-ins pendientes de revisión.</p>
        </section>
      ) : (
        <ul className="mt-6 grid gap-3">
          {pending.map((checkIn) => (
            <li key={checkIn.id} className={`${ui.card} flex flex-wrap items-center justify-between gap-3`}>
              <div>
                <p className="font-semibold text-neutral-800">{checkIn.client?.fullName}</p>
                <p className="text-sm text-neutral-600">{weekLabel(checkIn.weekStart)}</p>
              </div>
              <Link href={`${basePath}/check-ins/${checkIn.id}`} className={ui.btnPrimary}>
                Revisar
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// Detalle de un check-in con sus comentarios y el formulario para comentar.
export async function CheckInDetail({ id, basePath, commented }: { id: string; basePath: string; commented: boolean }) {
  const res = await apiFetch(`/professional/check-ins/${encodeURIComponent(id)}`);
  if (!res.ok) {
    return (
      <section>
        <h1 className={ui.h1}>Acceso denegado</h1>
        <p className="mt-2 text-neutral-600">Este check-in no es de un cliente asignado a ti.</p>
        <Link href={`${basePath}/check-ins`} className={`${ui.btnOutline} mt-4`}>
          Volver a check-ins
        </Link>
      </section>
    );
  }
  const checkIn: CheckIn = await res.json();
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Check-ins por revisar", href: `${basePath}/check-ins` },
          { label: checkIn.client?.fullName ?? "Check-in" },
        ]}
      />
      <h1 className={ui.h1}>{checkIn.client?.fullName}</h1>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <p className="text-neutral-600">{weekLabel(checkIn.weekStart)}</p>
        <CheckInStatusPill status={checkIn.status} />
        {checkIn.client && (
          <Link href={`${basePath}/clientes/${checkIn.client.id}`} className="text-sm font-semibold text-primary-600 underline">
            Ver cliente
          </Link>
        )}
      </div>
      {commented && (
        <p role="status" className={`${ui.alertSuccess} mt-4`}>
          <strong>Listo:</strong> tu comentario se guardó y el check-in quedó revisado.
        </p>
      )}
      <section className={`${ui.card} mt-6`}>
        <h2 className={ui.cardTitle}>Lo que reportó</h2>
        <CheckInValues checkIn={checkIn} />
        <CheckInPhotos checkInId={checkIn.id} photos={checkIn.photos} />
        <CheckInComments checkIn={checkIn} />
      </section>
      <section className={`${ui.card} mt-4`}>
        <h2 className={ui.cardTitle}>Comentar</h2>
        <div className="mt-3">
          <CheckInCommentForm checkInId={checkIn.id} basePath={basePath} />
        </div>
      </section>
    </>
  );
}

// Sección del detalle del cliente: sus últimos check-ins (RF-24).
export async function CheckInHistoryCard({ clientId, basePath }: { clientId: string; basePath: string }) {
  const res = await apiFetch(`/professional/clients/${encodeURIComponent(clientId)}/check-ins`);
  if (!res.ok) return null;
  const checkIns: CheckIn[] = await res.json();
  const latest = checkIns.slice(0, 3);
  return (
    <section className={ui.card}>
      <h2 className={`${ui.cardTitle} flex items-center gap-2`}>
        <CheckIcon className="size-5 shrink-0" />
        Check-ins
      </h2>
      {latest.length === 0 ? (
        <p className="mt-3 text-neutral-600">Todavía no envía check-ins.</p>
      ) : (
        <ul className="mt-3 grid gap-2">
          {latest.map((checkIn) => (
            <li key={checkIn.id} className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-neutral-800">{weekLabel(checkIn.weekStart)}</span>
              <span className="flex items-center gap-2">
                <CheckInStatusPill status={checkIn.status} />
                <Link href={`${basePath}/check-ins/${checkIn.id}`} className="text-sm font-semibold text-primary-600 underline">
                  Ver
                </Link>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
