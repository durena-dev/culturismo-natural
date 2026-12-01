import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CheckInCard } from "@/components/check-in-view";
import { CheckInStatusPill } from "@/components/status-pill";
import { weekLabel, type CheckIn } from "@/lib/check-in";

// RF-23 y RF-24: el cliente ve si ya envió el check-in de esta semana y su historial con los
// comentarios de sus profesionales. Solo consulta: no exige suscripción.
export default async function ClientCheckInsPage({ searchParams }: { searchParams: Promise<{ enviado?: string }> }) {
  const { enviado } = await searchParams;
  const res = await apiFetch("/client/check-ins");
  const data: { currentWeek: string; checkIns: CheckIn[] } | null = res.ok ? await res.json() : null;
  const thisWeek = data?.checkIns.find((checkIn) => checkIn.weekStart === data.currentWeek);

  return (
    <>
      <Breadcrumbs items={[{ label: "Inicio", href: "/app/client" }, { label: "Mis check-ins" }]} />
      <h1 className={ui.h1}>Mis check-ins</h1>
      <p className={ui.lead}>Cada semana cuéntale a tu coach y a tu nutricionista cómo te fue.</p>

      {enviado && (
        <p role="status" className={`${ui.alertSuccess} mt-4`}>
          <strong>Listo:</strong> tu check-in se envió. Tus profesionales lo van a revisar.
        </p>
      )}

      {data === null ? (
        <p role="alert" className={`${ui.alertDanger} mt-6`}>
          <strong>Error:</strong> no se pudieron cargar tus check-ins.
        </p>
      ) : (
        <>
          <section className={`${ui.card} mt-6 flex flex-wrap items-center justify-between gap-3`}>
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.08em] text-neutral-500">Esta semana</p>
              <p className={ui.cardTitle}>{weekLabel(data.currentWeek)}</p>
            </div>
            {thisWeek ? (
              <CheckInStatusPill status={thisWeek.status} />
            ) : (
              <Link href="/app/client/check-ins/nuevo" className={ui.btnAccent}>
                Enviar check-in
              </Link>
            )}
          </section>

          <h2 className={`${ui.h3} mt-8`}>Historial</h2>
          {data.checkIns.length === 0 ? (
            <p className="mt-2 text-neutral-600">Todavía no envías check-ins.</p>
          ) : (
            <ol className="mt-4 grid gap-4">
              {data.checkIns.map((checkIn) => (
                <CheckInCard key={checkIn.id} checkIn={checkIn} editable />
              ))}
            </ol>
          )}
        </>
      )}
    </>
  );
}
