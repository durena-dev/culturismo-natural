import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { participantRole, type ConversationPage } from "@/lib/messages";
import { Conversation } from "./conversation";

// RF-26: conversación con un profesional (o con un cliente). La API responde 403 si no hay
// asignación entre los dos (o, para el cliente, ni siquiera historial).
export default async function ConversationPage({ params }: { params: Promise<{ otherId: string }> }) {
  const { otherId } = await params;
  const res = await apiFetch(`/conversations/${encodeURIComponent(otherId)}/messages`);
  if (!res.ok) {
    return (
      <section>
        <h1 className={ui.h1}>Acceso denegado</h1>
        <p className="mt-2 text-neutral-600">No puedes conversar con esta persona.</p>
        <Link href="/app/mensajes" className={`${ui.btnOutline} mt-4`}>
          Volver a mensajes
        </Link>
      </section>
    );
  }
  const page: ConversationPage = await res.json();
  return (
    <>
      <Breadcrumbs items={[{ label: "Mensajes", href: "/app/mensajes" }, { label: page.other.fullName }]} />
      <h1 className={ui.h2}>{page.other.fullName}</h1>
      <p className="text-neutral-600">{participantRole[page.other.role] ?? page.other.role}</p>
      <Conversation otherId={otherId} initial={page} />
    </>
  );
}
