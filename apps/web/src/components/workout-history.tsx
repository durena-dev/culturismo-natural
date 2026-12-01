import { ui } from "@/components/ui";
import { formatNumber } from "@/lib/number";
import { formatDay, groupSetsByExercise, type Workout } from "@/lib/workout";

// Lista de entrenamientos realizados (RF-16). La usan el cliente y el coach.
// Solo muestra datos; quien la usa ya los trajo de la API con sus permisos.
export function WorkoutList({ workouts, emptyText }: { workouts: Workout[]; emptyText: string }) {
  if (workouts.length === 0) {
    return <p className="mt-4 text-neutral-600">{emptyText}</p>;
  }
  return (
    <ol className="mt-4 grid gap-4">
      {workouts.map((workout) => (
        <li key={workout.id} className={ui.card}>
          <p className="text-sm font-bold uppercase tracking-[0.08em] text-neutral-500 first-letter:uppercase">
            {formatDay(workout.performedOn)}
          </p>
          <h3 className={ui.cardTitle}>{workout.trainingDay?.name ?? "Fuera del plan"}</h3>
          {workout.notes && <p className="mt-1 whitespace-pre-line text-neutral-600">{workout.notes}</p>}

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {groupSetsByExercise(workout.sets).map((group) => (
              <div key={group.exerciseName} className="rounded-lg border border-neutral-200 p-3">
                <p className="font-semibold text-neutral-800">{group.exerciseName}</p>
                <ol className="mt-1 grid gap-0.5 text-sm text-neutral-700">
                  {group.sets.map((set) => (
                    <li key={set.id} className="flex justify-between gap-3">
                      <span className="text-neutral-500">Serie {set.setNumber}</span>
                      <span className="font-semibold">
                        {set.reps} reps × {set.weightKg === 0 ? "peso corporal" : `${formatNumber(set.weightKg)} kg`}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}

// Filtro de fechas del historial: un formulario GET que cambia ?desde y ?hasta en la URL,
// así funciona sin JavaScript y el rango queda en el enlace.
export function DateRangeFilter({ desde, hasta, max }: { desde: string; hasta: string; max: string }) {
  return (
    <form method="get" className={`${ui.card} mt-6 flex flex-wrap items-end gap-4`}>
      <div>
        <label htmlFor="desde" className={ui.label}>
          Desde:
        </label>
        <input id="desde" name="desde" type="date" defaultValue={desde} max={max} className={ui.input} />
      </div>
      <div>
        <label htmlFor="hasta" className={ui.label}>
          Hasta:
        </label>
        <input id="hasta" name="hasta" type="date" defaultValue={hasta} max={max} className={ui.input} />
      </div>
      <button type="submit" className={ui.btnSecondary}>
        Filtrar
      </button>
    </form>
  );
}
