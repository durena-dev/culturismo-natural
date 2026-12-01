import Link from "next/link";
import { ui } from "@/components/ui";
import { CheckInStatusPill } from "@/components/status-pill";
import { CheckInPhotos } from "@/components/check-in-photos";
import { formatNumber } from "@/lib/number";
import { moodLabels, roleLabels, weekLabel, type CheckIn } from "@/lib/check-in";

// Un check-in con sus valores y los comentarios de los profesionales (RF-24, RF-25).
// La usan el cliente y los profesionales. href: enlace al detalle (para el profesional).

const dateTime = new Intl.DateTimeFormat("es-CR", { dateStyle: "long", timeStyle: "short", timeZone: "America/Costa_Rica" });
const thousands = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export function CheckInValues({ checkIn }: { checkIn: CheckIn }) {
  const items = [
    { label: "Peso", value: checkIn.weightKg === null ? null : `${formatNumber(checkIn.weightKg)} kg` },
    { label: "Cintura", value: checkIn.waistCm === null ? null : `${formatNumber(checkIn.waistCm)} cm` },
    { label: "Sueño", value: checkIn.sleepHours === null ? null : `${formatNumber(checkIn.sleepHours)} h por noche` },
    { label: "Pasos por día", value: checkIn.avgDailySteps === null ? null : thousands(checkIn.avgDailySteps) },
    { label: "Adherencia al plan", value: checkIn.adherence === null ? null : `${checkIn.adherence} %` },
    { label: "Ánimo", value: checkIn.mood === null ? null : `${checkIn.mood} de 5 (${moodLabels[checkIn.mood]})` },
  ].filter((item) => item.value !== null);
  return (
    <>
      {items.length > 0 ? (
        <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((item) => (
            <div key={item.label}>
              <dt className="text-sm text-neutral-500">{item.label}</dt>
              <dd className="font-semibold text-neutral-800">{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-3 text-neutral-600">Sin medidas registradas.</p>
      )}
      {checkIn.notes && <p className="mt-3 whitespace-pre-line text-neutral-700">{checkIn.notes}</p>}
    </>
  );
}

export function CheckInComments({ checkIn }: { checkIn: CheckIn }) {
  if (checkIn.comments.length === 0) return null;
  return (
    <ul className="mt-4 grid gap-2">
      {checkIn.comments.map((comment) => (
        <li key={comment.id} className="rounded-lg bg-primary-50 p-3">
          <p className="text-sm font-semibold text-primary-700">
            {comment.authorName} ({roleLabels[comment.authorRole] ?? comment.authorRole}) · {dateTime.format(new Date(comment.createdAt))}
          </p>
          <p className="mt-1 whitespace-pre-line text-neutral-800">{comment.body}</p>
        </li>
      ))}
    </ul>
  );
}

// editable: el cliente dueño puede subir y borrar fotos (P16-3).
export function CheckInCard({ checkIn, href, editable = false }: { checkIn: CheckIn; href?: string; editable?: boolean }) {
  return (
    <li className={ui.card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className={ui.cardTitle}>{weekLabel(checkIn.weekStart)}</h3>
        <CheckInStatusPill status={checkIn.status} />
      </div>
      <CheckInValues checkIn={checkIn} />
      <CheckInPhotos checkInId={checkIn.id} photos={checkIn.photos} editable={editable} />
      <CheckInComments checkIn={checkIn} />
      {href && (
        <Link href={href} className={`${ui.btnSecondary} mt-4`}>
          {checkIn.status === "SUBMITTED" ? "Revisar y comentar" : "Ver o comentar"}
        </Link>
      )}
    </li>
  );
}
