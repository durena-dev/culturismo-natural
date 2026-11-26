import { redirect } from "next/navigation";
import { ui } from "@/components/ui";
import { getClientProfile, profileFormValues } from "@/lib/client-profile";
import { ProfileForm } from "../perfil/profile-form";
import { PrivacyNotice } from "../perfil/privacy-notice";

// RF-11: flujo de incorporación (/onboarding del caso de uso; las páginas privadas cuelgan de /app).
// Si ya lo completó, se edita en "Mi perfil".
export default async function OnboardingPage() {
  const data = await getClientProfile();
  if (!data) {
    return (
      <p role="alert" className={ui.alertDanger}>
        <strong>Error:</strong> no se pudo cargar tu perfil.
      </p>
    );
  }
  if (data.profile?.onboardingCompleted) {
    redirect("/app/client/perfil");
  }

  return (
    <>
      <p className="text-sm font-bold uppercase tracking-[0.08em] text-accent-600">Primer paso</p>
      <h1 className={`${ui.h1} mt-1`}>Completa tu perfil</h1>
      <p className={ui.lead}>
        Con estos datos tu coach y tu nutricionista preparan tus planes.
        {data.suggested && " Ya llenamos algunos campos con lo que escribiste en tu solicitud."}
      </p>

      <div className="mt-6 grid max-w-2xl gap-4">
        <PrivacyNotice />
        <section className={ui.card}>
          <ProfileForm mode="onboarding" initialValues={profileFormValues(data)} />
        </section>
      </div>
    </>
  );
}
