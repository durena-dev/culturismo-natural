import Link from "next/link";
import { ui } from "@/components/ui";
import { Gallery } from "@/components/gallery";
import { ServicesBanner } from "@/components/illustrations";

// RF-01: servicios y planes. TEXTO PROVISIONAL: precios y descripciones no están definidos.
// P19: banner y galería con ilustraciones originales (components/illustrations.tsx).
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
      <div className="relative overflow-hidden rounded-2xl">
        <ServicesBanner className="h-44 w-full md:h-64" />
        <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-r from-primary-900/90 via-primary-900/50 to-transparent p-5 md:p-8">
          <h1 className="font-display text-4xl font-extrabold uppercase leading-none text-white md:text-6xl">Servicios</h1>
          <p className="mt-2 max-w-md text-primary-100 md:text-lg">Entrenamiento, nutrición y seguimiento, con un plan hecho para ti.</p>
        </div>
      </div>

      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {services.map((service) => (
          <li key={service.title} className={ui.card}>
            <h2 className={ui.cardTitle}>{service.title}</h2>
            <p className="mt-2 text-neutral-600">{service.description}</p>
          </li>
        ))}
      </ul>

      <section className="mt-12" aria-labelledby="galeria">
        <h2 id="galeria" className={ui.h2}>Galería</h2>
        <p className={`${ui.lead} mb-6`}>Así funciona la plataforma por dentro. Toca una imagen para verla en grande.</p>
        <Gallery />
      </section>

      <section className="mt-12 rounded-lg bg-neutral-50 p-6">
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
