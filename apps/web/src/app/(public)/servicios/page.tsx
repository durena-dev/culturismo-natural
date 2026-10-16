import Link from "next/link";
import { ui } from "@/components/ui";

// RF-01: servicios y planes. TEXTO PROVISIONAL: precios y descripciones no están definidos.
const services = [
  {
    title: "Plan de entrenamiento",
    description: "Rutina diseñada por tu coach según tu objetivo y experiencia.",
  },
  {
    title: "Plan de nutrición",
    description: "Metas de macronutrientes y plan alimenticio de tu nutricionista.",
  },
  {
    title: "Seguimiento semanal",
    description: "Check-ins con peso, medidas y fotos, y mensajes con tu equipo.",
  },
];

export default function ServicesPage() {
  return (
    <>
      <h1 className={ui.h1}>Servicios</h1>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {services.map((service) => (
          <li key={service.title} className={ui.card}>
            <h2 className="font-bold text-primary-700">{service.title}</h2>
            <p className="mt-2 text-neutral-600">{service.description}</p>
          </li>
        ))}
      </ul>

      <section className="mt-8 rounded-lg bg-neutral-50 p-6">
        <h2 className={ui.h2}>Plan mensual</h2>
        <p className="mt-2 text-neutral-600">Precio por definir.</p>
        <Link href="/aplicar" className={`${ui.btnAccent} mt-4`}>
          Quiero aplicar
        </Link>
      </section>

      <p className="mt-6 text-sm text-neutral-500">Texto provisional.</p>
    </>
  );
}
