import Link from "next/link";
import { ui } from "@/components/ui";
import { getMe } from "@/lib/api";
import { getSubscriptionInfo } from "@/lib/subscription";
import { SubscriptionStatusPill } from "@/components/status-pill";
import { CalendarIcon, CardIcon, CheckIcon, DumbbellIcon, NutritionIcon, UserIcon } from "@/components/icons";
import { appointmentTypeLabels, formatAppointment, nextAppointment as findNext, type Appointment } from "@/lib/appointment";
import { MacroTargetFigures } from "@/components/macro-target-view";
import { apiFetch } from "@/lib/api";
import type { MacroTarget } from "@/lib/macro-target";
import { getClientProfile } from "@/lib/client-profile";
import { formatNumber } from "@/lib/number";
import { experienceLabel } from "@/lib/experience";
import { getClientTrainingPlan } from "@/lib/client-training-plan";

const today = new Intl.DateTimeFormat("es-CR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Costa_Rica" });

export default async function ClientPage() {
  const [me, info, profileData, trainingPlan, macroTarget, appointments] = await Promise.all([
    getMe(),
    getSubscriptionInfo(),
    getClientProfile(),
    getClientTrainingPlan(),
    // RF-19: meta diaria vigente (null si no tiene; undefined si la API falló).
    apiFetch("/client/macro-target").then((res) => (res.ok ? (res.json() as Promise<MacroTarget | null>) : undefined)),
    // RF-28: la próxima cita que no esté cancelada.
    apiFetch("/appointments").then((res) => (res.ok ? (res.json() as Promise<Appointment[]>) : [])),
  ]);
  const nextAppointment = findNext(appointments);
  const profile = profileData?.profile;
  const profilePending = profileData !== null && !profile?.onboardingCompleted;
  const firstName = me?.fullName.split(" ")[0] ?? "";
  const date = today.format(new Date());

  return (
    <>
      {/* Saludo (diseño del lienzo: inicio del cliente) */}
      <section className="rounded-2xl bg-primary-900 px-5 py-6 text-white md:px-8 md:py-8">
        <p className="text-sm text-primary-200 first-letter:uppercase">{date}</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold uppercase leading-none md:text-5xl">
          Hola, {firstName}
        </h1>
        <p className="mt-2 text-primary-100">Este es tu panel de Culturismo Natural.</p>
      </section>

      {/* RF-11: mientras no complete el perfil, se le invita al onboarding (no es obligatorio). */}
      {profilePending && (
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-accent-200 bg-accent-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-bold text-neutral-800">Completa tu perfil</p>
            <p className="mt-1 text-neutral-600">
              Tu coach y tu nutricionista lo necesitan para preparar tus planes.
            </p>
          </div>
          <Link href="/app/client/onboarding" className={`${ui.btnAccent} shrink-0`}>
            Completar perfil
          </Link>
        </div>
      )}

      {/* Regla de P6: sin suscripción activa puede ver, pero no registrar nada. */}
      {info && !info.hasAccess && (
        <div role="status" className="mt-4 rounded-xl border border-warning/20 bg-warning-bg p-5 text-warning">
          <p className="font-bold">Tu suscripción no está activa.</p>
          <p className="mt-1">
            Puedes ver tu panel y completar tu perfil, pero para registrar
            entrenamientos, comidas o check-ins necesitas suscribirte.
          </p>
          <Link href="/app/client/billing" className={`${ui.btnAccent} mt-3`}>
            Suscribirme
          </Link>
        </div>
      )}
      {info?.subscription?.status === "PAST_DUE" && (
        <div role="status" className="mt-4 rounded-xl border border-warning/20 bg-warning-bg p-5 text-warning">
          <p className="font-bold">Tu último pago falló.</p>
          <p className="mt-1">Revisa tu tarjeta para no perder el acceso.</p>
        </div>
      )}

      {/* RF-19: la meta diaria a todo el ancho, arriba de las tarjetas. */}
      <section className={`${ui.card} mt-6`}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-bold uppercase tracking-[0.08em] text-neutral-500">Mi meta diaria</p>
          <NutritionIcon className="size-6 text-primary-600" />
        </div>
        {macroTarget ? (
          <>
            <MacroTargetFigures target={macroTarget} />
            <p className="mt-3 text-sm text-neutral-500">Definida por {macroTarget.nutritionistName}.</p>
          </>
        ) : (
          <p className="mt-3 text-neutral-600">
            {macroTarget === null
              ? "Tu nutricionista todavía no define tu meta."
              : "No se pudo cargar tu meta."}
          </p>
        )}
      </section>

      <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {/* RF-14: resumen del plan de entrenamiento activo. */}
        <li className={`${ui.card} flex flex-col`}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold uppercase tracking-[0.08em] text-neutral-500">Mi entrenamiento</p>
            <DumbbellIcon className="size-6 text-primary-600" />
          </div>
          {trainingPlan ? (
            <>
              <p className={`${ui.cardTitle} mt-3`}>{trainingPlan.title}</p>
              <p className="mt-1 text-neutral-600">
                {trainingPlan.days.length === 1 ? "1 día" : `${trainingPlan.days.length} días`} ·
                preparado por {trainingPlan.coachName}
              </p>
            </>
          ) : (
            <p className="mt-3 text-neutral-600">
              {trainingPlan === null
                ? "Todavía no tienes plan. Tu coach te asignará uno."
                : "No se pudo cargar tu plan."}
            </p>
          )}
          <Link href="/app/client/entrenamiento" className={`${ui.btnSecondary} mt-4 self-start`}>
            Ver mi plan
          </Link>
        </li>

        {/* RF-28: próxima cita. En el celular se llega a la agenda desde aquí. */}
        <li className={`${ui.card} flex flex-col`}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold uppercase tracking-[0.08em] text-neutral-500">Próxima cita</p>
            <CalendarIcon className="size-6 text-primary-600" />
          </div>
          {nextAppointment ? (
            <>
              <p className={`${ui.cardTitle} mt-3 first-letter:uppercase`}>{formatAppointment(nextAppointment.startsAt)}</p>
              <p className="mt-1 text-neutral-600">
                {appointmentTypeLabels[nextAppointment.type]} con {nextAppointment.other.fullName}
                {nextAppointment.status === "SCHEDULED" && " · por confirmar"}
              </p>
            </>
          ) : (
            <p className="mt-3 text-neutral-600">No tienes citas próximas.</p>
          )}
          <Link href="/app/citas" className={`${ui.btnSecondary} mt-4 self-start`}>
            Mis citas
          </Link>
        </li>

        {/* RF-23: check-in semanal. En el celular se llega desde aquí (la barra inferior no tiene lugar). */}
        <li className={`${ui.card} flex flex-col`}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold uppercase tracking-[0.08em] text-neutral-500">Check-in semanal</p>
            <CheckIcon className="size-6 text-primary-600" />
          </div>
          <p className="mt-3 text-neutral-600">Cuéntale cada semana a tu coach y a tu nutricionista cómo te fue.</p>
          <Link href="/app/client/check-ins" className={`${ui.btnSecondary} mt-4 self-start`}>
            Mis check-ins
          </Link>
        </li>

        <li className={`${ui.card} flex flex-col`}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold uppercase tracking-[0.08em] text-neutral-500">Mi suscripción</p>
            <CardIcon className="size-6 text-primary-600" />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className={ui.cardTitle}>{info?.hasAccess ? "Activa" : "Inactiva"}</p>
            {info?.subscription && <SubscriptionStatusPill status={info.subscription.status} />}
          </div>
          {info?.subscription?.planName && (
            <p className="mt-1 text-neutral-600">{info.subscription.planName}</p>
          )}
          <Link href="/app/client/billing" className={`${ui.btnSecondary} mt-4 self-start`}>
            Ver suscripción
          </Link>
        </li>

        <li className={`${ui.card} flex flex-col`}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold uppercase tracking-[0.08em] text-neutral-500">Mi perfil</p>
            <UserIcon className="size-6 text-primary-600" />
          </div>
          {profile?.onboardingCompleted ? (
            <dl className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <dt className="text-sm text-neutral-500">Peso</dt>
                <dd className={ui.cardTitle}>{formatNumber(profile.weightKg ?? 0)} kg</dd>
              </div>
              <div>
                <dt className="text-sm text-neutral-500">Altura</dt>
                <dd className={ui.cardTitle}>{formatNumber(profile.heightCm ?? 0)} cm</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-sm text-neutral-500">Experiencia</dt>
                <dd className="text-neutral-700">{experienceLabel(profile.experienceLevel)}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-3 text-neutral-600">Todavía no lo completas.</p>
          )}
          <Link href="/app/client/perfil" className={`${ui.btnSecondary} mt-4 self-start`}>
            {profile?.onboardingCompleted ? "Editar perfil" : "Ver perfil"}
          </Link>
        </li>
      </ul>
    </>
  );
}
