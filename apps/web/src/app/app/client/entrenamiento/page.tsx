import Link from "next/link";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { DumbbellIcon } from "@/components/icons";
import { getClientTrainingPlan } from "@/lib/client-training-plan";
import { dateFormat } from "@/lib/subscription";
import {
  formatRest,
  formatSetsReps,
  type TrainingPlanExercise,
} from "@/lib/training-plan";

// RF-14: el cliente consulta su plan de entrenamiento activo, organizado por día y con los
// ejercicios en orden. Solo consulta: no exige suscripción activa (regla de P6).
export default async function ClientTrainingPage() {
  const plan = await getClientTrainingPlan();

  return (
    <>
      <Breadcrumbs items={[{ label: "Inicio", href: "/app/client" }, { label: "Mi entrenamiento" }]} />
      <h1 className={ui.h1}>Mi entrenamiento</h1>
      {/* RF-15 y RF-16: registrar lo entrenado (también fuera del plan) y ver el historial. */}
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href="/app/client/entrenamiento/registrar" className={ui.btnPrimary}>
          Registrar entrenamiento
        </Link>
        <Link href="/app/client/entrenamiento/historial" className={ui.btnOutline}>
          Ver historial
        </Link>
        {/* RF-22: el PDF solo si hay plan. Enlace normal: la ruta de Next devuelve el archivo. */}
        {plan && (
          <a href="/api/pdf/plan-entrenamiento" download className={ui.btnOutline}>
            Descargar PDF
          </a>
        )}
      </div>

      {plan === undefined ? (
        <p role="alert" className={`${ui.alertDanger} mt-6`}>
          <strong>Error:</strong> no se pudo cargar tu plan. Intenta de nuevo en un momento.
        </p>
      ) : plan === null ? (
        // RF-14, flujo 2a: sin plan activo se le informa.
        <section className={`${ui.card} mt-6 flex flex-col items-center gap-3 py-10 text-center`}>
          <DumbbellIcon className="size-10 text-primary-300" />
          <p className={ui.cardTitle}>Todavía no tienes un plan de entrenamiento</p>
          <p className="max-w-md text-neutral-600">
            Tu coach te asignará uno. Cuando lo haga, aparecerá aquí organizado por día.
          </p>
        </section>
      ) : (
        <>
          <p className={ui.lead}>
            <span className="font-semibold text-neutral-800">{plan.title}</span>
            {" · "}Preparado por {plan.coachName} el {dateFormat.format(new Date(plan.createdAt))}
          </p>
          {plan.notes && (
            <p className="mt-4 whitespace-pre-line rounded-lg bg-primary-50 p-4 text-primary-700">
              {plan.notes}
            </p>
          )}

          <div className="mt-6 grid gap-4">
            {plan.days.map((day, index) => (
              // <details>: se pliega sin JavaScript y funciona con teclado. El primer día abierto.
              // Mismo aspecto que ui.card, pero sin su relleno: lo ponen el resumen y el contenido.
              <details
                key={day.id}
                open={index === 0}
                className="group rounded-xl border border-neutral-200 bg-white shadow-sm"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 md:px-6 [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="block text-sm font-bold uppercase tracking-[0.08em] text-neutral-500">
                      Día {day.position}
                    </span>
                    <span className={ui.cardTitle}>{day.name}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-sm text-neutral-600">
                    {day.exercises.length === 1 ? "1 ejercicio" : `${day.exercises.length} ejercicios`}
                    <span aria-hidden="true" className="text-primary-600 transition-transform group-open:rotate-180">
                      ▾
                    </span>
                  </span>
                </summary>

                <div className="border-t border-neutral-100 px-5 pb-5 md:px-6 md:pb-6">
                  {day.notes && (
                    <p className="mt-4 whitespace-pre-line text-neutral-600">{day.notes}</p>
                  )}
                  <ol className="mt-4 grid gap-3">
                    {day.exercises.map((item) => (
                      <ExerciseRow key={item.id} item={item} />
                    ))}
                  </ol>
                  <Link
                    href={`/app/client/entrenamiento/registrar?dia=${day.id}`}
                    className={`${ui.btnSecondary} mt-4`}
                  >
                    Registrar este día
                  </Link>
                </div>
              </details>
            ))}
          </div>
        </>
      )}
    </>
  );
}

// Un ejercicio: nombre y músculo a la izquierda, series × repeticiones destacadas a la derecha,
// y debajo solo los datos que el coach llenó (RIR, descanso, tempo, notas).
function ExerciseRow({ item }: { item: TrainingPlanExercise }) {
  const details = [
    item.rir != null ? { label: "RIR", value: String(item.rir) } : null,
    item.restSeconds != null ? { label: "Descanso", value: formatRest(item.restSeconds) } : null,
    item.tempo ? { label: "Tempo", value: item.tempo } : null,
  ].filter((detail) => detail !== null);

  return (
    <li className="rounded-lg border border-neutral-200 p-4">
      {/* En celular, series × repeticiones va debajo del nombre para no apretarlo. */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-neutral-800">
            {item.position}. {item.exerciseName}
          </p>
          {item.muscleGroup && <p className="text-sm text-neutral-500">{item.muscleGroup}</p>}
        </div>
        <p className="shrink-0 font-display text-2xl font-extrabold leading-none text-primary-700 sm:text-right">
          {formatSetsReps(item.sets, item.reps)}
        </p>
      </div>
      {details.length > 0 && (
        <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {details.map((detail) => (
            <div key={detail.label} className="flex gap-1">
              <dt className="text-neutral-500">{detail.label}:</dt>
              <dd className="font-semibold text-neutral-700">{detail.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {item.notes && <p className="mt-2 whitespace-pre-line text-sm text-neutral-600">{item.notes}</p>}
    </li>
  );
}
