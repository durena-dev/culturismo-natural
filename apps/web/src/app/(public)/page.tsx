import Link from "next/link";
import { ui } from "@/components/ui";

// RF-01: página de inicio. TEXTO PROVISIONAL: el contenido comercial no está definido.
const steps = [
  {
    title: "1. Aplicas",
    text: "Nos cuentas tu objetivo, tu experiencia y tu disponibilidad.",
  },
  {
    title: "2. Te aprobamos",
    text: "El equipo revisa tu solicitud y te envía una invitación.",
  },
  {
    title: "3. Empiezas",
    text: "Recibes tu plan de entrenamiento y nutrición, y un seguimiento semanal.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="py-6 md:py-12">
        <h1 className={ui.h1}>Entrena y come con un plan hecho para ti</h1>
        <p className="mt-4 max-w-prose text-lg text-neutral-600">
          Asesoría personalizada en entrenamiento y nutrición, con un coach y un
          nutricionista que siguen tu progreso cada semana.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/aplicar" className={ui.btnAccent}>
            Quiero aplicar
          </Link>
          <Link href="/servicios" className={ui.btnOutline}>
            Ver servicios
          </Link>
        </div>
      </section>

      <section className="rounded-lg bg-neutral-50 p-6">
        <h2 className={ui.h2}>Cómo funciona</h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <li key={step.title} className={ui.card}>
              <h3 className="font-bold text-primary-700">{step.title}</h3>
              <p className="mt-2 text-neutral-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <p className="mt-6 text-sm text-neutral-500">Texto provisional.</p>
    </>
  );
}
