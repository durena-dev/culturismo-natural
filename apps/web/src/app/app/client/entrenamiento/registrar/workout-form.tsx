"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { ui } from "@/components/ui";
import { formatNumberInput } from "@/lib/number";
import type { Exercise, TrainingPlanDay } from "@/lib/training-plan";
import { WORKOUT_LIMITS, type ExerciseBlockDraft, type SetDraft } from "@/lib/workout";
import { saveWorkout } from "./actions";

// Formulario de registro de entrenamiento (RF-15). Se anota por ejercicio: cada bloque es un
// ejercicio con sus series (repeticiones y peso). Si se elige un día del plan, los bloques
// salen de ese día con tantas series como pide el plan. La API recibe las series en una sola
// lista ("sets.0", "sets.1"...); aquí se guarda a qué bloque y serie corresponde cada índice
// para mostrar cada error junto a su campo.

const smallButton =
  "inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-primary-600 " +
  "hover:bg-primary-50 disabled:cursor-not-allowed disabled:text-neutral-400 disabled:hover:bg-transparent " +
  "focus-visible:outline-2 focus-visible:outline-primary-500";

// Claves para las listas de React. Las del formulario inicial salen de los ids del plan para que
// el servidor y el navegador dibujen lo mismo (si no, los id de las cajas no coinciden al
// hidratar). El contador solo se usa en lo que se agrega después, que ya pasa en el navegador.
let keySequence = 0;
const nextKey = () => `k${++keySequence}`;
const emptySet = (): SetDraft => ({ key: nextKey(), reps: "", weightKg: "" });

function groupByMuscle(exercises: Exercise[]) {
  const groups = new Map<string, Exercise[]>();
  for (const exercise of exercises) {
    const group = exercise.muscleGroup ?? "Otros";
    groups.set(group, [...(groups.get(group) ?? []), exercise]);
  }
  return [...groups.entries()];
}

export function WorkoutForm({
  exercises,
  days,
  initialDayId,
  today,
  minDate,
}: {
  exercises: Exercise[];
  days: TrainingPlanDay[];
  initialDayId: string;
  today: string;
  minDate: string;
}) {
  // Bloques a partir de un día del plan (o uno vacío si entrenó fuera del plan), con claves fijas.
  const blocksFor = (dayId: string): ExerciseBlockDraft[] => {
    const day = days.find((d) => d.id === dayId);
    if (!day) {
      return [{ key: "libre", exerciseId: "", target: null, sets: [{ key: "libre-0", reps: "", weightKg: "" }] }];
    }
    return day.exercises.map((item) => ({
      key: item.id,
      exerciseId: item.exerciseId,
      target: `${item.sets} × ${item.reps}`,
      sets: Array.from({ length: item.sets }, (_, i) => ({ key: `${item.id}-${i}`, reps: "", weightKg: "" })),
    }));
  };

  const [performedOn, setPerformedOn] = useState(today);
  const [dayId, setDayId] = useState(initialDayId);
  const [notes, setNotes] = useState("");
  const [blocks, setBlocks] = useState<ExerciseBlockDraft[]>(() => blocksFor(initialDayId));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const alertRef = useRef<HTMLParagraphElement>(null);
  const groups = groupByMuscle(exercises);
  const exerciseName = (id: string) => exercises.find((e) => e.id === id)?.name;

  // Índice de cada serie en la lista que recibe la API.
  const setIndex = new Map<string, number>();
  let counter = 0;
  for (const block of blocks) for (const set of block.sets) setIndex.set(set.key, counter++);
  const setError = (setKey: string, field: string) => errors[`sets.${setIndex.get(setKey)}.${field}`];
  const blockError = (block: ExerciseBlockDraft) =>
    block.sets.map((set) => setError(set.key, "exerciseId")).find(Boolean);

  const hasData = blocks.some((block) => block.sets.some((set) => set.reps || set.weightKg));
  const changeDay = (value: string) => {
    if (hasData && !window.confirm("Se reemplazarán los ejercicios que ya anotaste. ¿Continuar?")) return;
    setDayId(value);
    setErrors({});
    setBlocks(blocksFor(value));
  };

  const updateBlocks = (update: (list: ExerciseBlockDraft[]) => ExerciseBlockDraft[]) => {
    setErrors({}); // cambia la estructura: los índices de los errores ya no coinciden
    setBlocks(update);
  };
  const updateSet = (blockKey: string, setKey: string, field: "reps" | "weightKg", value: string) =>
    setBlocks((list) =>
      list.map((block) =>
        block.key !== blockKey
          ? block
          : { ...block, sets: block.sets.map((set) => (set.key === setKey ? { ...set, [field]: value } : set)) },
      ),
    );

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    startTransition(async () => {
      // Si todo sale bien, la acción redirige al historial y no vuelve aquí.
      const result = await saveWorkout({
        performedOn,
        trainingDayId: dayId,
        notes,
        sets: blocks.flatMap((block) =>
          block.sets.map((set) => ({ exerciseId: block.exerciseId, reps: set.reps, weightKg: set.weightKg })),
        ),
      });
      setErrors(result.fieldErrors);
      setMessage(result.message);
      requestAnimationFrame(() => alertRef.current?.focus());
    });
  };

  return (
    <form onSubmit={submit} noValidate className="mt-6 grid gap-6">
      {message && (
        <p ref={alertRef} tabIndex={-1} role="alert" className={ui.alertDanger}>
          <strong>Error:</strong> {message}
        </p>
      )}

      <section className={`${ui.card} grid gap-5 md:grid-cols-2`}>
        <div>
          <label htmlFor="performedOn" className={ui.label}>
            Fecha *:
          </label>
          <input
            id="performedOn"
            type="date"
            value={performedOn}
            min={minDate}
            max={today}
            onChange={(event) => setPerformedOn(event.target.value)}
            aria-invalid={errors.performedOn ? true : undefined}
            aria-describedby="performedOn-help"
            className={`${ui.input} ${errors.performedOn ? ui.inputError : ""}`}
          />
          <p id="performedOn-help" className={`mt-1 text-sm ${errors.performedOn ? "text-danger" : "text-neutral-500"}`}>
            {errors.performedOn ?? `Hoy o hasta ${WORKOUT_LIMITS.daysBack} días atrás`}
          </p>
        </div>
        <div>
          <label htmlFor="trainingDayId" className={ui.label}>
            Día de tu plan (opcional):
          </label>
          <select
            id="trainingDayId"
            value={dayId}
            onChange={(event) => changeDay(event.target.value)}
            aria-describedby="trainingDayId-help"
            className={`${ui.input} ${errors.trainingDayId ? ui.inputError : ""}`}
          >
            <option value="">Fuera del plan</option>
            {days.map((day) => (
              <option key={day.id} value={day.id}>
                Día {day.position}: {day.name}
              </option>
            ))}
          </select>
          <p id="trainingDayId-help" className={`mt-1 text-sm ${errors.trainingDayId ? "text-danger" : "text-neutral-500"}`}>
            {errors.trainingDayId ?? "Al elegir un día aparecen sus ejercicios"}
          </p>
        </div>
      </section>

      {errors.sets && (
        <p role="alert" className={ui.alertDanger}>
          {errors.sets}
        </p>
      )}

      {blocks.map((block, b) => {
        const name = exerciseName(block.exerciseId);
        const exerciseError = blockError(block);
        return (
          <section key={block.key} className={`${ui.card} grid gap-4`} aria-label={name ?? `Ejercicio ${b + 1}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              {block.target ? (
                <div>
                  <h2 className={ui.cardTitle}>{name}</h2>
                  <p className="text-sm text-neutral-500">Tu plan: {block.target}</p>
                </div>
              ) : (
                <div className="min-w-0 flex-1">
                  <label htmlFor={`${block.key}-exercise`} className={ui.label}>
                    Ejercicio *:
                  </label>
                  <select
                    id={`${block.key}-exercise`}
                    value={block.exerciseId}
                    onChange={(event) => {
                      const value = event.target.value;
                      updateBlocks((list) => list.map((item) => (item.key === block.key ? { ...item, exerciseId: value } : item)));
                    }}
                    aria-invalid={exerciseError ? true : undefined}
                    className={`${ui.input} ${exerciseError ? ui.inputError : ""}`}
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
                  {exerciseError && <p className="mt-1 text-sm text-danger">{exerciseError}</p>}
                </div>
              )}
              <button
                type="button"
                className={`${smallButton} text-danger`}
                disabled={blocks.length === 1}
                onClick={() => updateBlocks((list) => list.filter((item) => item.key !== block.key))}
                aria-label={`Quitar ${name ?? `el ejercicio ${b + 1}`}`}
              >
                Quitar ejercicio
              </button>
            </div>

            <ol className="grid gap-3">
              {block.sets.map((set, s) => {
                const repsError = setError(set.key, "reps");
                const weightError = setError(set.key, "weightKg");
                return (
                  <li key={set.key} className="grid grid-cols-[3.5rem_1fr_1fr_auto] items-start gap-2 sm:gap-3">
                    <span className="pt-2 text-sm font-semibold text-neutral-600">Serie {s + 1}</span>
                    <div>
                      <label htmlFor={`${set.key}-reps`} className="sr-only">
                        Repeticiones de la serie {s + 1}
                      </label>
                      <input
                        id={`${set.key}-reps`}
                        inputMode="numeric"
                        placeholder="Reps"
                        maxLength={3}
                        value={set.reps}
                        onChange={(event) => updateSet(block.key, set.key, "reps", event.target.value.replace(/\D/g, ""))}
                        aria-invalid={repsError ? true : undefined}
                        className={`${ui.input} ${repsError ? ui.inputError : ""}`}
                      />
                      {repsError && <p className="mt-1 text-sm text-danger">{repsError}</p>}
                    </div>
                    <div>
                      <label htmlFor={`${set.key}-weight`} className="sr-only">
                        Peso en kg de la serie {s + 1}
                      </label>
                      <div className="flex items-center gap-1">
                        <input
                          id={`${set.key}-weight`}
                          inputMode="decimal"
                          placeholder="Peso"
                          maxLength={8}
                          value={set.weightKg}
                          onChange={(event) => {
                            const input = event.target;
                            const result = formatNumberInput(
                              input.value,
                              input.selectionStart ?? input.value.length,
                              (event.nativeEvent as InputEvent).data ?? null,
                            );
                            // Se corrige la caja en el acto (como FormField): si se espera al
                            // siguiente dibujo, al teclear rápido "42.5" el punto se pierde.
                            if (result.value !== input.value) {
                              input.value = result.value;
                              input.setSelectionRange(result.caret, result.caret);
                            }
                            updateSet(block.key, set.key, "weightKg", result.value);
                          }}
                          aria-invalid={weightError ? true : undefined}
                          className={`${ui.input} ${weightError ? ui.inputError : ""}`}
                        />
                        <span className="text-sm text-neutral-500">kg</span>
                      </div>
                      {weightError && <p className="mt-1 text-sm text-danger">{weightError}</p>}
                    </div>
                    <button
                      type="button"
                      className={`${smallButton} text-danger`}
                      disabled={block.sets.length === 1}
                      onClick={() =>
                        updateBlocks((list) =>
                          list.map((item) =>
                            item.key === block.key ? { ...item, sets: item.sets.filter((x) => x.key !== set.key) } : item,
                          ),
                        )
                      }
                      aria-label={`Quitar la serie ${s + 1}`}
                    >
                      ✕
                    </button>
                  </li>
                );
              })}
            </ol>

            <button
              type="button"
              className={`${ui.btnSecondary} justify-self-start`}
              onClick={() =>
                updateBlocks((list) =>
                  list.map((item) => (item.key === block.key ? { ...item, sets: [...item.sets, emptySet()] } : item)),
                )
              }
            >
              + Agregar serie
            </button>
          </section>
        );
      })}

      <button
        type="button"
        className={`${ui.btnOutline} justify-self-start`}
        onClick={() =>
          updateBlocks((list) => [...list, { key: nextKey(), exerciseId: "", target: null, sets: [emptySet()] }])
        }
      >
        + Agregar otro ejercicio
      </button>

      <section className={ui.card}>
        <label htmlFor="notes" className={ui.label}>
          Notas (opcional):
        </label>
        <textarea
          id="notes"
          rows={2}
          maxLength={WORKOUT_LIMITS.notes}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className={`${ui.input} ${errors.notes ? ui.inputError : ""}`}
        />
        <p className={`mt-1 text-sm ${errors.notes ? "text-danger" : "text-neutral-500"}`}>
          {errors.notes ?? `Cómo te sentiste, molestias, etc. ${notes.length}/${WORKOUT_LIMITS.notes}`}
        </p>
      </section>

      <div className="flex flex-wrap gap-3 border-t border-neutral-200 pt-6">
        <button type="submit" disabled={pending} className={ui.btnPrimary}>
          {pending ? "Guardando..." : "Guardar entrenamiento"}
        </button>
        <Link href="/app/client/entrenamiento" className={ui.btnOutline}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
