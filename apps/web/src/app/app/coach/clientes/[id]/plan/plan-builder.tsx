"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { ui } from "@/components/ui";
import {
  PLAN_LIMITS,
  type DayDraft,
  type Exercise,
  type ExerciseDraft,
  type PlanDraft,
} from "@/lib/training-plan";
import { saveTrainingPlan } from "./actions";

// Formulario dinámico del plan de entrenamiento (RF-13): días y ejercicios que se agregan,
// quitan y ordenan. Todo vive en el estado de React hasta que se guarda; la Server Action
// manda el plan completo a la API, que valida y devuelve errores con la ruta de cada campo
// ("days.0.exercises.1.reps"). Las posiciones las calcula la API según este orden.

const smallButton =
  "inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-primary-600 " +
  "hover:bg-primary-50 disabled:cursor-not-allowed disabled:text-neutral-400 disabled:hover:bg-transparent " +
  "focus-visible:outline-2 focus-visible:outline-primary-500";

const emptyExercise = (key: string): ExerciseDraft => ({
  key,
  exerciseId: "",
  sets: "",
  reps: "",
  rir: "",
  restSeconds: "",
  tempo: "",
  notes: "",
});

// Mueve un elemento una posición arriba (-1) o abajo (+1).
function move<T>(list: T[], index: number, step: -1 | 1): T[] {
  const target = index + step;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}

// Ejercicios agrupados por músculo para el <select> (<optgroup>).
function groupByMuscle(exercises: Exercise[]) {
  const groups = new Map<string, Exercise[]>();
  for (const exercise of exercises) {
    const group = exercise.muscleGroup ?? "Otros";
    groups.set(group, [...(groups.get(group) ?? []), exercise]);
  }
  return [...groups.entries()];
}

export function PlanBuilder({
  clientId,
  cancelHref,
  exercises,
  initialDraft,
}: {
  clientId: string;
  cancelHref: string;
  exercises: Exercise[];
  initialDraft: PlanDraft;
}) {
  const [draft, setDraft] = useState(initialDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const alertRef = useRef<HTMLParagraphElement>(null);
  const keyCounter = useRef(0);
  const nextKey = () => `new-${++keyCounter.current}`;
  const groups = groupByMuscle(exercises);

  // Al editar un campo se borra su error. Si cambia la estructura (agregar, quitar, mover),
  // las rutas de los errores ya no coinciden: se borran todos.
  const clearError = (path: string) =>
    setErrors((current) => {
      if (!(path in current)) return current;
      const rest = { ...current };
      delete rest[path];
      return rest;
    });
  const changeStructure = (update: (days: DayDraft[]) => DayDraft[]) => {
    setErrors({});
    setDraft((current) => ({ ...current, days: update(current.days) }));
  };

  const setPlanField = (field: "title" | "notes", value: string) => {
    clearError(field);
    setDraft((current) => ({ ...current, [field]: value }));
  };
  const setDayField = (d: number, field: "name" | "notes", value: string) => {
    clearError(`days.${d}.${field}`);
    setDraft((current) => ({
      ...current,
      days: current.days.map((day, i) => (i === d ? { ...day, [field]: value } : day)),
    }));
  };
  const setExerciseField = (
    d: number,
    e: number,
    field: Exclude<keyof ExerciseDraft, "key">,
    value: string,
  ) => {
    clearError(`days.${d}.exercises.${e}.${field}`);
    setDraft((current) => ({
      ...current,
      days: current.days.map((day, i) =>
        i !== d
          ? day
          : {
              ...day,
              exercises: day.exercises.map((item, j) =>
                j === e ? { ...item, [field]: value } : item,
              ),
            },
      ),
    }));
  };
  const changeExercises = (d: number, update: (list: ExerciseDraft[]) => ExerciseDraft[]) =>
    changeStructure((days) =>
      days.map((day, i) => (i === d ? { ...day, exercises: update(day.exercises) } : day)),
    );

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    startTransition(async () => {
      // Si todo sale bien, la acción redirige al detalle del cliente y no vuelve aquí.
      const result = await saveTrainingPlan(clientId, draft);
      setErrors(result.fieldErrors);
      setMessage(result.message);
      requestAnimationFrame(() => alertRef.current?.focus());
    });
  };

  const error = (path: string) => errors[path];

  return (
    <form onSubmit={submit} noValidate className="mt-6 grid gap-6">
      {message && (
        <p ref={alertRef} tabIndex={-1} role="alert" className={ui.alertDanger}>
          <strong>Error:</strong> {message}
        </p>
      )}

      <section className={`${ui.card} grid gap-5`}>
        <TextInput
          id="title"
          label="Título del plan"
          value={draft.title}
          onChange={(value) => setPlanField("title", value)}
          max={PLAN_LIMITS.title}
          error={error("title")}
          hint="Por ejemplo: Fuerza 4 días"
          required
        />
        <TextInput
          id="notes"
          label="Notas del plan"
          value={draft.notes}
          onChange={(value) => setPlanField("notes", value)}
          max={PLAN_LIMITS.planNotes}
          error={error("notes")}
          multiline
        />
      </section>

      {error("days") && (
        <p role="alert" className={ui.alertDanger}>
          {error("days")}
        </p>
      )}

      {draft.days.map((day, d) => (
        <section key={day.key} className={`${ui.card} grid gap-5`} aria-labelledby={`${day.key}-heading`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id={`${day.key}-heading`} className={ui.cardTitle}>
              Día {d + 1}
            </h2>
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                className={smallButton}
                disabled={d === 0}
                onClick={() => changeStructure((days) => move(days, d, -1))}
                aria-label={`Subir el día ${d + 1}`}
              >
                ↑ Subir
              </button>
              <button
                type="button"
                className={smallButton}
                disabled={d === draft.days.length - 1}
                onClick={() => changeStructure((days) => move(days, d, 1))}
                aria-label={`Bajar el día ${d + 1}`}
              >
                ↓ Bajar
              </button>
              <button
                type="button"
                className={`${smallButton} text-danger`}
                disabled={draft.days.length === 1}
                onClick={() => changeStructure((days) => days.filter((_, i) => i !== d))}
                aria-label={`Quitar el día ${d + 1}`}
              >
                Quitar día
              </button>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <TextInput
              id={`${day.key}-name`}
              label="Nombre del día"
              value={day.name}
              onChange={(value) => setDayField(d, "name", value)}
              max={PLAN_LIMITS.dayName}
              error={error(`days.${d}.name`)}
              hint="Por ejemplo: Pecho y tríceps"
              required
            />
            <TextInput
              id={`${day.key}-notes`}
              label="Notas del día"
              value={day.notes}
              onChange={(value) => setDayField(d, "notes", value)}
              max={PLAN_LIMITS.dayNotes}
              error={error(`days.${d}.notes`)}
            />
          </div>

          {error(`days.${d}.exercises`) && (
            <p role="alert" className={ui.alertDanger}>
              {error(`days.${d}.exercises`)}
            </p>
          )}

          <ol className="grid gap-4">
            {day.exercises.map((item, e) => {
              const base = `days.${d}.exercises.${e}`;
              const id = (field: string) => `${item.key}-${field}`;
              return (
                <li key={item.key} className="grid gap-4 rounded-lg border border-neutral-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-neutral-800">Ejercicio {e + 1}</h3>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        className={smallButton}
                        disabled={e === 0}
                        onClick={() => changeExercises(d, (list) => move(list, e, -1))}
                        aria-label={`Subir el ejercicio ${e + 1} del día ${d + 1}`}
                      >
                        ↑ Subir
                      </button>
                      <button
                        type="button"
                        className={smallButton}
                        disabled={e === day.exercises.length - 1}
                        onClick={() => changeExercises(d, (list) => move(list, e, 1))}
                        aria-label={`Bajar el ejercicio ${e + 1} del día ${d + 1}`}
                      >
                        ↓ Bajar
                      </button>
                      <button
                        type="button"
                        className={`${smallButton} text-danger`}
                        disabled={day.exercises.length === 1}
                        onClick={() => changeExercises(d, (list) => list.filter((_, j) => j !== e))}
                        aria-label={`Quitar el ejercicio ${e + 1} del día ${d + 1}`}
                      >
                        Quitar
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor={id("exercise")} className={ui.label}>
                      Ejercicio *:
                    </label>
                    <select
                      id={id("exercise")}
                      value={item.exerciseId}
                      onChange={(event) => setExerciseField(d, e, "exerciseId", event.target.value)}
                      aria-invalid={error(`${base}.exerciseId`) ? true : undefined}
                      aria-describedby={error(`${base}.exerciseId`) ? `${id("exercise")}-error` : undefined}
                      className={`${ui.input} ${error(`${base}.exerciseId`) ? ui.inputError : ""}`}
                    >
                      <option value="">Elige un ejercicio</option>
                      {groups.map(([group, list]) => (
                        <optgroup key={group} label={group}>
                          {list.map((exercise) => (
                            <option key={exercise.id} value={exercise.id}>
                              {exercise.name}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    {error(`${base}.exerciseId`) && (
                      <p id={`${id("exercise")}-error`} className="mt-1 text-sm text-danger">
                        {error(`${base}.exerciseId`)}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    <TextInput
                      id={id("sets")}
                      label="Series"
                      value={item.sets}
                      onChange={(value) => setExerciseField(d, e, "sets", value)}
                      max={2}
                      inputMode="numeric"
                      error={error(`${base}.sets`)}
                      hint="De 1 a 20"
                      required
                    />
                    <TextInput
                      id={id("reps")}
                      label="Repeticiones"
                      value={item.reps}
                      onChange={(value) => setExerciseField(d, e, "reps", value)}
                      max={20}
                      error={error(`${base}.reps`)}
                      hint="10, 8-10, 12-10-8 o fallo"
                      required
                    />
                    <TextInput
                      id={id("rir")}
                      label="RIR"
                      value={item.rir}
                      onChange={(value) => setExerciseField(d, e, "rir", value)}
                      max={2}
                      inputMode="numeric"
                      error={error(`${base}.rir`)}
                      hint="Opcional. De 0 a 10"
                      compact
                    />
                    <TextInput
                      id={id("rest")}
                      label="Descanso"
                      value={item.restSeconds}
                      onChange={(value) => setExerciseField(d, e, "restSeconds", value)}
                      max={3}
                      inputMode="numeric"
                      error={error(`${base}.restSeconds`)}
                      hint="Opcional. En segundos: 90"
                      compact
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-[12rem_1fr]">
                    <TextInput
                      id={id("tempo")}
                      label="Tempo"
                      value={item.tempo}
                      onChange={(value) => setExerciseField(d, e, "tempo", value)}
                      max={PLAN_LIMITS.tempo}
                      error={error(`${base}.tempo`)}
                      hint="Por ejemplo 3-1-1"
                    />
                    <TextInput
                      id={id("notes")}
                      label="Notas del ejercicio"
                      value={item.notes}
                      onChange={(value) => setExerciseField(d, e, "notes", value)}
                      max={PLAN_LIMITS.exerciseNotes}
                      error={error(`${base}.notes`)}
                    />
                  </div>
                </li>
              );
            })}
          </ol>

          <button
            type="button"
            className={`${ui.btnSecondary} justify-self-start`}
            disabled={day.exercises.length >= PLAN_LIMITS.exercisesPerDay}
            onClick={() => changeExercises(d, (list) => [...list, emptyExercise(nextKey())])}
          >
            + Agregar ejercicio
          </button>
        </section>
      ))}

      <button
        type="button"
        className={`${ui.btnOutline} justify-self-start`}
        disabled={draft.days.length >= PLAN_LIMITS.days}
        onClick={() =>
          changeStructure((days) => [
            ...days,
            {
              key: nextKey(),
              name: `Día ${days.length + 1}`,
              notes: "",
              exercises: [emptyExercise(nextKey())],
            },
          ])
        }
      >
        + Agregar día
      </button>
      {draft.days.length >= PLAN_LIMITS.days && (
        <p className="-mt-4 text-sm text-neutral-500">Un plan puede tener como máximo 7 días.</p>
      )}

      <div className="flex flex-wrap gap-3 border-t border-neutral-200 pt-6">
        <button type="submit" disabled={pending} className={ui.btnPrimary}>
          {pending ? "Guardando..." : "Guardar plan"}
        </button>
        <Link href={cancelHref} className={ui.btnOutline}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}

// Campo controlado (el valor vive en el estado del formulario). Mismo aspecto que FormField:
// etiqueta arriba, error en texto debajo y contador en los textos largos.
// compact: para campos angostos en celular; la etiqueta no lleva "(opcional)" (lo dice la ayuda)
// para que quepa en una línea y las cajas queden alineadas.
function TextInput({
  id,
  label,
  value,
  onChange,
  max,
  error,
  hint,
  inputMode,
  multiline = false,
  required = false,
  compact = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  max: number;
  error?: string;
  hint?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  multiline?: boolean;
  required?: boolean;
  compact?: boolean;
}) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const common = {
    id,
    value,
    maxLength: max,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : hint ? hintId : undefined,
    className: `${ui.input} ${error ? ui.inputError : ""}`,
  };
  return (
    <div>
      <label htmlFor={id} className={ui.label}>
        {label}
        {required ? " *" : compact ? "" : " (opcional)"}:
      </label>
      {multiline ? (
        <textarea rows={2} {...common} />
      ) : (
        <input type="text" inputMode={inputMode} {...common} />
      )}
      <div className="mt-1 flex justify-between gap-2 text-sm">
        <span>
          {error ? (
            <span id={errorId} className="text-danger">
              {error}
            </span>
          ) : (
            hint && (
              <span id={hintId} className="text-neutral-500">
                {hint}
              </span>
            )
          )}
        </span>
        {multiline && (
          <span className="shrink-0 text-neutral-500">
            {value.length}/{max}
          </span>
        )}
      </div>
    </div>
  );
}
