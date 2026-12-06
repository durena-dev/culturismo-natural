"use client";

// Galería de /servicios (P19). Cada tarjeta abre la ilustración en grande en un <dialog> nativo,
// con "Anterior" y "Siguiente" (también con las flechas del teclado) y Esc para cerrar.
import { useEffect, useRef, useState } from "react";
import {
  CalendarScene,
  CheckInScene,
  MessagesScene,
  PlateScene,
  ProgressScene,
  RestScene,
  StrengthScene,
} from "@/components/illustrations";

const items = [
  { Scene: StrengthScene, title: "Entrenamiento de fuerza", text: "Tu coach arma la rutina por días; tú registras cada serie." },
  { Scene: PlateScene, title: "Plan alimenticio", text: "Metas de calorías y macros, y un plan por comidas." },
  { Scene: CheckInScene, title: "Check-in semanal", text: "Peso, cintura, sueño, pasos y fotos, una vez por semana." },
  { Scene: ProgressScene, title: "Tu progreso", text: "Historial de entrenamientos y cumplimiento de tus comidas." },
  { Scene: MessagesScene, title: "Mensajes", text: "Escríbele a tu coach y a tu nutricionista sin salir de la plataforma." },
  { Scene: CalendarScene, title: "Citas", text: "Tus profesionales agendan y tú confirmas." },
  { Scene: RestScene, title: "Descanso", text: "El sueño también cuenta: lo reportas en tu check-in." },
];

export function Gallery() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(0);

  const open = (index: number) => {
    setCurrent(index);
    dialogRef.current?.showModal();
  };
  const move = (step: number) => setCurrent((i) => (i + step + items.length) % items.length);

  // Flechas del teclado mientras la vista ampliada está abierta (Esc ya lo maneja <dialog>).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") setCurrent((i) => (i + 1) % items.length);
      if (event.key === "ArrowLeft") setCurrent((i) => (i - 1 + items.length) % items.length);
    };
    dialog.addEventListener("keydown", onKey);
    return () => dialog.removeEventListener("keydown", onKey);
  }, []);

  const { Scene, title, text } = items[current];

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <li key={item.title}>
            <button
              type="button"
              onClick={() => open(index)}
              className="group block w-full overflow-hidden rounded-xl border border-neutral-200 bg-white text-left shadow-sm hover:border-primary-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
            >
              <item.Scene className="aspect-[8/5] w-full transition-transform group-hover:scale-[1.03]" />
              <span className="block p-4">
                <span className="block font-bold text-primary-700">{item.title}</span>
                <span className="mt-1 block text-sm text-neutral-600">{item.text}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={title}
        onClick={(event) => {
          // Clic fuera de la tarjeta (en el fondo oscuro): cierra.
          if (event.target === dialogRef.current) dialogRef.current.close();
        }}
        className="m-auto w-[min(92vw,56rem)] rounded-2xl bg-white p-0 backdrop:bg-neutral-900/70"
      >
        <figure>
          <Scene className="aspect-[8/5] max-h-[55vh] w-full bg-neutral-50" />
          <figcaption className="flex flex-col gap-1 p-4 md:p-6">
            <span className="text-sm text-neutral-500">
              {current + 1} de {items.length}
            </span>
            <span className="text-xl font-bold text-primary-700">{title}</span>
            <span className="text-neutral-600">{text}</span>
          </figcaption>
        </figure>
        <div className="flex flex-wrap justify-between gap-2 border-t border-neutral-200 p-4">
          <div className="flex gap-2">
            <button type="button" onClick={() => move(-1)} className="inline-flex min-h-10 items-center rounded-lg bg-primary-50 px-4 font-semibold text-primary-700 hover:bg-primary-100">
              ← Anterior
            </button>
            <button type="button" onClick={() => move(1)} className="inline-flex min-h-10 items-center rounded-lg bg-primary-50 px-4 font-semibold text-primary-700 hover:bg-primary-100">
              Siguiente →
            </button>
          </div>
          <button type="button" onClick={() => dialogRef.current?.close()} className="inline-flex min-h-10 items-center rounded-lg border border-primary-600 px-4 font-semibold text-primary-600 hover:bg-primary-50">
            Cerrar
          </button>
        </div>
      </dialog>
    </>
  );
}
