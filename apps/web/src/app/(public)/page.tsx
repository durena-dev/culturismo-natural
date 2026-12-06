import Link from "next/link";
import { ui } from "@/components/ui";
import {
  CheckIcon,
  DumbbellIcon,
  MessageIcon,
  NutritionIcon,
  ProgressIcon,
} from "@/components/icons";
import { CheckInScene, PlateScene, RestScene } from "@/components/illustrations";

// RF-01: página de inicio, con el diseño del lienzo (Main y LandingMovil).
// TEXTO PROVISIONAL: el contenido comercial no está definido. El precio es el del plan provisional
// cargado en Stripe (CLAUDE.md, pregunta abierta 10).

const eyebrow = "text-sm font-bold uppercase tracking-[0.08em] text-accent-600";
const sectionTitle =
  "font-display text-[38px] font-extrabold uppercase leading-none text-primary-700 md:text-[52px]";

const steps = [
  { n: "01", title: "Aplicas", text: "Nos cuentas tu objetivo, tu experiencia y tu disponibilidad en un formulario corto." },
  { n: "02", title: "Te aprobamos", text: "Revisamos tu solicitud y te enviamos una invitación personal para crear tu cuenta." },
  { n: "03", title: "Recibes tu plan", text: "Tu coach y tu nutricionista arman tu rutina, tus metas de macros y tu plan alimenticio." },
  { n: "04", title: "Reportas y ajustamos", text: "Registras entrenos y comidas, envías tu check-in semanal y recibes comentarios." },
];

const services = [
  { Icon: DumbbellIcon, title: "Plan de entrenamiento", text: "Rutina por días con series, repeticiones, RIR, descanso y tempo. Registras cada serie y ves tu historial." },
  { Icon: NutritionIcon, title: "Plan nutricional", text: "Metas de calorías y macronutrientes, plan alimenticio por comidas y registro diario con tu porcentaje de cumplimiento." },
  { Icon: ProgressIcon, title: "Seguimiento semanal", text: "Check-in con peso, cintura, sueño y fotos; tus profesionales lo revisan y te dejan comentarios." },
];

const includes = [
  "Coach y nutricionista asignados",
  "Plan de entrenamiento y plan nutricional",
  "Check-in semanal con comentarios",
  "Mensajes, citas y planes en PDF",
];

const weekPreview = [
  { Icon: DumbbellIcon, text: "Tu rutina del día, serie por serie" },
  { Icon: NutritionIcon, text: "Tus metas de calorías y macros" },
  { Icon: ProgressIcon, text: "Tu check-in semanal y tu progreso" },
  { Icon: MessageIcon, text: "Mensajes con tu coach y tu nutricionista" },
];

// Novedades y consejos (P19). TEXTO PROVISIONAL: contenido general, sin base de datos; lo
// cambia el equipo editando esta lista.
const news = [
  {
    Scene: PlateScene,
    tag: "Nutrición",
    title: "Arma tu plato en tres partes",
    summary: "Una forma simple de acercarte a tu meta sin pesar todo.",
    body: "Llena la mitad del plato con verduras, una cuarta parte con una fuente de proteína y la otra cuarta parte con carbohidratos. Tu nutricionista ajusta las cantidades exactas en tu plan.",
  },
  {
    Scene: RestScene,
    tag: "Recuperación",
    title: "Dormir también es entrenar",
    summary: "El músculo se recupera mientras descansas.",
    body: "Dormir poco afecta tu fuerza, tu apetito y tu ánimo. Por eso el check-in semanal te pregunta cuántas horas duermes: si baja tu descanso, tu coach puede ajustar el volumen de la semana.",
  },
  {
    Scene: CheckInScene,
    tag: "Novedad",
    title: "Ahora tu check-in acepta fotos",
    summary: "Sube hasta tres fotos por semana: frente, lado y espalda.",
    body: "Las fotos muestran cambios que la báscula no ve. Solo las ven tu coach y tu nutricionista, y puedes borrarlas cuando quieras.",
  },
];

const faqs = [
  { q: "¿Por qué tengo que aplicar?", a: "Para asignarte el coach y el nutricionista adecuados y no tomar más clientes de los que podemos atender bien." },
  { q: "¿Necesito descargar una app?", a: "No. La plataforma funciona en el navegador de tu celular o de tu computadora." },
  { q: "¿Cómo se paga?", a: "Con tarjeta, cada mes, en la página segura de Stripe. No guardamos los datos de tu tarjeta." },
];

export default function HomePage() {
  return (
    <>
      {/* Portada */}
      <section className="bg-primary-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 pb-14 pt-8 md:pb-20 md:pt-14 lg:flex-row lg:items-center lg:gap-12 lg:pb-24 lg:pt-16">
          <div className="flex flex-col gap-5 md:gap-6 lg:flex-[1.15]">
            <span className="self-start rounded-full bg-primary-800 px-3 py-1.5 text-sm font-semibold text-accent-300">
              Coaching online · Entrenamiento + nutrición
            </span>
            <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.95] sm:text-6xl xl:text-7xl">
              Entrena natural.
              <br />
              Progresa con un plan hecho para ti.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-primary-100 md:text-lg">
              Un coach y un nutricionista diseñan tu rutina y tu alimentación, y revisan tu progreso cada
              semana. Todo en una sola plataforma, desde tu celular o tu computadora.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/aplicar" className={`${ui.btnAccent} min-h-12 px-7 text-[17px]`}>
                Quiero aplicar
              </Link>
              <Link
                href="#como-funciona"
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-primary-400 px-6 text-[17px] font-semibold hover:bg-primary-800"
              >
                Ver cómo funciona
              </Link>
            </div>
            <p className="text-sm text-primary-200">Cupos limitados: cada solicitud se revisa a mano.</p>
          </div>

          <div className="rounded-2xl border border-primary-600 bg-primary-800 p-6 md:p-8 lg:flex-1">
            <p className="font-display text-2xl font-bold uppercase text-primary-100">Tu semana en la plataforma</p>
            <ul className="mt-5 flex flex-col gap-4">
              {weekPreview.map(({ Icon, text }) => (
                <li key={text} className="flex items-center gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-600">
                    <Icon className="size-5 text-white" />
                  </span>
                  <span className="text-primary-100">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-4 px-4 py-14 md:py-20">
        <p className={eyebrow}>Cómo funciona</p>
        <h2 className={`${sectionTitle} mb-8 mt-2 md:mb-10`}>De la solicitud a tu primer plan</h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {steps.map((step) => (
            <li
              key={step.n}
              className="flex gap-4 rounded-xl border border-neutral-200 p-4 sm:flex-col sm:gap-2.5 sm:p-6"
            >
              <span className="font-display text-[32px] font-extrabold leading-none text-primary-600 sm:text-[44px]">
                {step.n}
              </span>
              <div>
                <h3 className="text-[17px] font-bold text-primary-700 sm:text-xl">{step.title}</h3>
                <p className="mt-1 leading-relaxed text-neutral-600 sm:mt-2">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Qué incluye */}
      <section className="bg-neutral-50">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <p className={eyebrow}>Qué incluye</p>
          <h2 className={`${sectionTitle} mb-8 mt-2 md:mb-10`}>Entrenamiento y nutrición, juntos</h2>
          <div className="grid gap-4 md:grid-cols-3 md:gap-5">
            {services.map(({ Icon, title, text }) => (
              <article key={title} className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-5 md:p-7">
                <Icon className="size-8 text-primary-600 md:size-9" />
                <h3 className="text-lg font-bold text-primary-700 md:text-[22px]">{title}</h3>
                <p className="leading-relaxed text-neutral-600">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Plan */}
      <section id="plan" className="mx-auto flex max-w-6xl scroll-mt-4 flex-col gap-8 px-4 py-14 md:flex-row md:items-center md:gap-12 md:py-20">
        <div className="flex flex-col gap-4 md:flex-1">
          <p className={eyebrow}>Plan</p>
          <h2 className={sectionTitle}>Un solo plan, todo incluido</h2>
          <p className="text-lg leading-relaxed text-neutral-600">
            Pagas mes a mes con tarjeta en una página segura. Puedes cancelar cuando quieras; conservas el
            acceso hasta el final del mes pagado.
          </p>
        </div>
        <div className="flex flex-col gap-4 rounded-2xl border-2 border-primary-600 p-6 md:flex-1 md:p-8">
          <h3 className="text-xl font-bold text-primary-700 md:text-[22px]">Plan mensual</h3>
          <p className="flex flex-wrap items-baseline gap-2">
            <span className="font-display text-6xl font-extrabold text-neutral-800">$25</span>
            <span className="text-lg text-neutral-500">/ mes</span>
          </p>
          <ul className="flex flex-col gap-2.5 text-neutral-700">
            {includes.map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckIcon className="size-5 shrink-0 text-success" />
                {item}
              </li>
            ))}
          </ul>
          <Link href="/aplicar" className={`${ui.btnAccent} min-h-12 text-[17px]`}>
            Quiero aplicar
          </Link>
        </div>
      </section>

      {/* Novedades y consejos */}
      <section id="novedades" className="mx-auto max-w-6xl scroll-mt-4 px-4 py-14 md:py-20">
        <p className={eyebrow}>Novedades y consejos</p>
        <h2 className={`${sectionTitle} mb-8 mt-2 md:mb-10`}>Para entrenar mejor</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {news.map(({ Scene, tag, title, summary, body }) => (
            <article key={title} className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white">
              <Scene className="aspect-[8/5] w-full" />
              <div className="flex flex-1 flex-col gap-2 p-5">
                <span className="self-start rounded-full bg-primary-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary-700">
                  {tag}
                </span>
                <h3 className="text-lg font-bold text-primary-700 md:text-xl">{title}</h3>
                <p className="text-neutral-600">{summary}</p>
                <details className="mt-auto pt-2">
                  <summary className="cursor-pointer font-semibold text-primary-600 hover:text-primary-700">Leer más</summary>
                  <p className="mt-2 leading-relaxed text-neutral-600">{body}</p>
                </details>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Preguntas frecuentes */}
      <section id="preguntas" className="scroll-mt-4 bg-neutral-50">
        <div className="mx-auto max-w-3xl px-4 py-14 md:py-20">
          <h2 className={`${sectionTitle} mb-8`}>Preguntas frecuentes</h2>
          <div className="flex flex-col gap-3">
            {faqs.map((faq) => (
              <details key={faq.q} className="rounded-xl border border-neutral-200 bg-white px-5 py-4">
                <summary className="min-h-6 cursor-pointer text-lg font-semibold text-neutral-800">{faq.q}</summary>
                <p className="mt-3 leading-relaxed text-neutral-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Llamado final */}
      <section className="bg-primary-600 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-12 md:flex-row md:items-center md:justify-between md:py-16">
          <h2 className="font-display text-[38px] font-extrabold uppercase leading-none md:text-5xl">
            ¿Listo para entrenar con un plan?
          </h2>
          <Link href="/aplicar" className={`${ui.btnAccent} min-h-12 px-7 text-[17px]`}>
            Quiero aplicar
          </Link>
        </div>
      </section>
    </>
  );
}
