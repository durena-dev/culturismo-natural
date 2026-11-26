import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { getClientProfile, profileFormValues } from "@/lib/client-profile";
import { ProfileForm } from "./profile-form";
import { PrivacyNotice } from "./privacy-notice";

// RF-11: el cliente consulta y edita su perfil. Al reingresar ve lo que guardó.
export default async function ProfilePage() {
  const data = await getClientProfile();
  if (!data) {
    return (
      <p role="alert" className={ui.alertDanger}>
        <strong>Error:</strong> no se pudo cargar tu perfil.
      </p>
    );
  }

  return (
    <>
      <Breadcrumbs items={[{ label: "Inicio", href: "/app/client" }, { label: "Mi perfil" }]} />
      <h1 className={ui.h1}>Mi perfil</h1>
      <p className={ui.lead}>
        Mantén tus datos al día: tu coach y tu nutricionista los usan para ajustar tus planes.
      </p>

      <div className="mt-6 grid max-w-2xl gap-4">
        <PrivacyNotice />
        <section className={ui.card}>
          <ProfileForm mode="edit" initialValues={profileFormValues(data)} />
        </section>
      </div>
    </>
  );
}
