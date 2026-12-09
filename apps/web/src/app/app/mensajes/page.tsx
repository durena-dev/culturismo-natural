import Link from "next/link";
import { apiFetch, getMe } from "@/lib/api";
import { ui } from "@/components/ui";
import { MessageIcon } from "@/components/icons";
import { formatSentAt, participantRole, type ConversationRow } from "@/lib/messages";

// RF-26: lista de conversaciones de quien entra (cliente, coach o nutricionista). Es la misma
// página para los tres roles: la API decide con quién puede hablar cada uno.
export default async function MessagesPage() {
  const [me, res] = await Promise.all([getMe(), apiFetch("/conversations")]);
  // El administrador no tiene conversaciones: sin esto veía "Error: no se pudieron cargar…" (QA 8/12/2026).
  if (me?.role === "ADMIN") {
    return (
      <section>
        <h1 className={ui.h1}>Acceso denegado</h1>
        <p className="mt-2 text-neutral-600">No tienes permiso para ver esta sección.</p>
      </section>
    );
  }
  const rows: ConversationRow[] | null = res.ok ? await res.json() : null;
  const isClient = me?.role === "CLIENT";

  return (
    <>
      <h1 className={ui.h1}>Mensajes</h1>
      <p className={ui.lead}>
        {isClient ? "Escríbele a tu coach o a tu nutricionista." : "Conversaciones con tus clientes asignados."}
      </p>
      {rows === null ? (
        <p role="alert" className={`${ui.alertDanger} mt-6`}>
          <strong>Error:</strong> no se pudieron cargar tus conversaciones.
        </p>
      ) : rows.length === 0 ? (
        <section className={`${ui.card} mt-6 flex flex-col items-center gap-3 py-10 text-center`}>
          <MessageIcon className="size-10 text-primary-300" />
          <p className="text-neutral-600">
            {isClient ? "Todavía no tienes profesionales asignados." : "Todavía no tienes clientes asignados."}
          </p>
        </section>
      ) : (
        <ul className="mt-6 grid gap-3">
          {rows.map((row) => (
            <li key={row.other.id}>
              <Link
                href={`/app/mensajes/${row.other.id}`}
                className={`${ui.card} flex items-center justify-between gap-3 hover:border-primary-300`}
              >
                <span className="min-w-0">
                  <span className="block font-semibold text-neutral-800">
                    {row.other.fullName}{" "}
                    <span className="text-sm font-normal text-neutral-500">· {participantRole[row.other.role] ?? row.other.role}</span>
                  </span>
                  <span className="block truncate text-sm text-neutral-600">
                    {row.lastMessage
                      ? `${row.lastMessage.mine ? "Tú: " : ""}${row.lastMessage.body}`
                      : "Sin mensajes todavía"}
                  </span>
                  {!row.assigned && <span className="block text-sm text-neutral-500">Ya no está asignado: solo lectura</span>}
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  {row.lastMessage && <span className="text-xs text-neutral-500">{formatSentAt(row.lastMessage.sentAt)}</span>}
                  {row.unread > 0 && (
                    <span className="rounded-full bg-accent-500 px-2 py-0.5 text-xs font-bold text-neutral-900">
                      {row.unread} {row.unread === 1 ? "nuevo" : "nuevos"}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
